---
domain: Java并发
module: 线程池、异步编排与虚拟线程
status: 已整理
interview: true
---

# 401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战

因为 Java 平台线程与 OS 内核线程 [[101-Java 线程生命周期、OS 映射与中断协作机制#Java 线程的本质：OS 1:1 内核映射|1:1 映射]]，每次来请求都临时 `new Thread()` 既消耗约 1 MB 栈内存与内核态创建开销，又会因流量洪峰瞬间拖垮系统。**`ThreadPoolExecutor`** 通过“线程复用 + 任务队列削峰 + 硬上限保护”成为所有 Java 后端服务最核心的调度底座。

---

## ctl 32 位打包与线程池五态演进

`ThreadPoolExecutor` 的状态机与工作线程数必须保持强一致（例如线程池刚切到 `SHUTDOWN` 时绝不能再并发创建出新线程）。如果用两个独立变量维护，就不得不上重锁；Doug Lea 再次用位运算把两者打包进**同一个 `AtomicInteger ctl`**：
- **高 3 位：`runState`（线程池生命周期状态）**；
- **低 29 位：`workerCount`（当前有效工作线程数，上限 $2^{29}-1 \approx 5.36\text{ 亿}$）**。
- 一次 [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#悲观锁 vs 乐观锁：CAS 的硬件原子指令|CAS]] 就能原子同步校验“状态 + 线程数”！

| 线程池状态（高 3 位数值递增） | 接收新任务？ | 处理队列中存量任务？ | 触发入口 |
| :--- | :---: | :---: | :--- |
| **`RUNNING`（-1）** | 是 | 是 | 构造初始化 |
| **`SHUTDOWN`（0）** | **否** | **是** | 调用 `shutdown()`（优雅停机） |
| **`STOP`（1）** | **否** | **否**（且中断正在执行任务的线程） | 调用 `shutdownNow()`（立即强停） |
| **`TIDYING`（2）** | — | — | 所有任务终止且 `workerCount == 0`，准备回调 `terminated()` |
| **`TERMINATED`（3）** | — | — | `terminated()` 执行完毕 |

---

## 七大核心参数与 execute() 四级任务流转

![[401-ThreadPoolExecutor任务流转链路与ctl状态位结构图.excalidraw.md]]

`ThreadPoolExecutor` 构造函数共有 **7 个参数**，共同决定了并发弹性与背压边界：
1. **`corePoolSize`**：常驻核心线程数（默认空闲永不销毁，除非开启 `allowCoreThreadTimeOut(true)`）；
2. **`maximumPoolSize`**：线程池允许创建的最大线程数（核心 + 临时应急线程）；
3. **`keepAliveTime` & `unit`**：非核心临时线程空闲多久后被回收；
4. **`workQueue`**：存放待执行任务的 [[302-阻塞队列、CopyOnWrite 与无锁队列（BlockingQueue 与 ConcurrentLinkedQueue）#BlockingQueue 家族对比：双锁分离与背压语义|`BlockingQueue`]]；
5. **`threadFactory`**：创建线程的工厂——**生产务必自定义线程名前缀**（如 `order-rpc-pool-%d`），否则线上 `jstack` 满屏 `pool-1-thread-3` 根本无从定位；
6. **`handler`**：队列满且线程数达到 `maximumPoolSize` 后的拒绝策略。

### `execute()` 极易记反的四级路由顺序
记住核心口诀：**先核心 → 再入队 → 再扩临时线程 → 最后触发拒绝策略！**
- **为什么不是先扩到 `maximumPoolSize` 再入队？** 因为创建 OS 线程和全局锁 `mainLock` 操作都很重；线程池默认尽量把并发稳定在 `corePoolSize` 内，只有突发流量把队列也塞满了，才不得已借调临时应急线程（部分 Web 容器如 Tomcat 的自定义队列会反过来重写 `offer()`，优先拉起最大线程数再排队以降低请求延迟）。

---

## Worker 线程复用、非重入锁与拒绝策略取舍

### 1. 线程是如何做到“永不退出、持续复用”的？
线程池把每条线程封装成一个内部类 **`Worker extends AbstractQueuedSynchronizer implements Runnable`**：
- `Worker` 启动后执行 `runWorker(this)`，里面是一个 **`while (task != null || (task = getTask()) != null)`** 死循环；
- 干完手头的首个任务后，不断调用 `getTask()` 从 `workQueue` 拉取下一个任务：
  - 若当前线程数 `> corePoolSize`（或允许核心超时），调用 **`workQueue.poll(keepAliveTime, unit)`**——超时拿不到任务就返回 `null`，自然退出循环销毁线程；
  - 否则调用 **`workQueue.take()`** 一直阻塞等待新任务到来。
- **如果某个任务抛出未捕获的 `RuntimeException` 会怎样？**
  当前 `Worker` 会退出 `runWorker()` 循环并在 `finally` 中调用 `processWorkerExit()`——**先销毁这条故障线程，再补建一条全新 `Worker` 顶上**（避免脏状态或残留 `ThreadLocal` 污染，同时保持 `corePoolSize` 数量不萎缩）。

### 2. 为什么 `Worker` 要继承 AQS 实现一把“不可重入锁”？
并不是为了保护任务内部的数据，而是为了**区分“线程正在执行业务任务”还是“正空闲阻塞在 `getTask()` 等任务”**！
- 执行任务前 `w.lock()`，执行完 `w.unlock()`；
- 当外部调用 `shutdown()` 或 `setCorePoolSize()` 需要中断空闲线程时，会遍历所有 `Worker` 尝试 **`w.tryLock()`**：如果能成功拿到锁，说明该线程此刻肯定处于空闲状态（没在跑任务），可以安全中断；如果拿不到锁，说明正在跑业务，绝不粗暴打断！设计成**不可重入**正是为了防止任务内部误调 `setCorePoolSize()` 时通过重入把自己给中断了。

### 3. 四种内置拒绝策略与 `Executors` OOM 雷区

| 拒绝策略 | 行为语义 | 适用场景 |
| :--- | :--- | :--- |
| **`AbortPolicy`（默认）** | 直接抛出 `RejectedExecutionException` | 核心交易链路，宁可快速失败触发上游熔断/重试，绝不悄悄丢数据 |
| **`CallerRunsPolicy`** | 退回给**调用者线程自己同步执行** | 允许降速背压的批处理/异步消费（**注意**：严禁直接用在主网络 IO 线程，否则会卡死整个网关） |
| **`DiscardPolicy`** | 静默丢弃当前新任务，不抛异常 | 非核心监控打点、日志采集 |
| **`DiscardOldestPolicy`** | 丢弃队列头部最老的未执行任务，重试提交新任务 | 实时行情/状态覆盖类场景（只关心最新一帧） |

> [!CAUTION] 为什么阿里规范明令禁止 `Executors` 快捷工厂？
> - `newFixedThreadPool` / `newSingleThreadExecutor`：底层使用**无界 `LinkedBlockingQueue`（容量 `Integer.MAX_VALUE`）**，突发流量下队列无限积压直接堆内存 OOM；
> - `newCachedThreadPool` / `newScheduledThreadPool`：允许的 **`maximumPoolSize = Integer.MAX_VALUE`**，并发激增时疯狂创建上万条 OS 线程直接打爆系统句柄触发 `unable to create native thread` OOM。
> **结论：生产环境一律通过 `new ThreadPoolExecutor(...)` 显式指定有界队列与有界线程上限！**

---

## 参数估算、动态调优与优雅停机

1. **初始参数经验公式（$N = \text{CPU 核数}$）**：
   - **CPU 密集型**（加密、计算、序列化）：$N + 1$（多出 1 条防止偶尔缺页中断空转，过多只会加剧上下文切换）；
   - **IO 密集型**（RPC、DB 查询）：经验值 $2N$，更精确可按公式估算：$N \times (1 + \frac{\text{IO 等待耗时}}{\text{CPU 计算耗时}})$。
2. **线上动态调参（为什么公式只是起点？）**：
   - 真实流量下下游 RT 波动剧烈，单靠静态拍脑袋估算极难一步到位。`ThreadPoolExecutor` 原生暴露了 **`setCorePoolSize()`、`setMaximumPoolSize()`、`setKeepAliveTime()`**，配合**自定义可动态修改 `capacity` 的阻塞队列**（如 DynamicTp / Hippo4j 原理），以及 Prometheus 监控队列堆积率与活跃线程比，就能实现不重启服务的秒级弹性扩缩容。
   - **动态调参坑点**：在 JDK 8 中调用 `setCorePoolSize(newCore)` 调大核心线程数时，如果忘了同时把 `maximumPoolSize` 调到 `>= newCore`，会破坏约束或无法生效（建议调大时先改 `max` 再改 `core`，调小时先改 `core` 再改 `max`）。
3. **优雅停机标准模板**：
   ```java
   pool.shutdown(); // 拒收新任务，继续消费存量队列
   try {
       if (!pool.awaitTermination(30, TimeUnit.SECONDS)) {
           pool.shutdownNow(); // 超时仍未结束，强制中断残留线程
       }
   } catch (InterruptedException e) {
       pool.shutdownNow();
       Thread.currentThread().interrupt();
   }
   ```

---

## 常见面试追问与坑点

1. **`execute()` 和 `submit()` 除了有无返回值，在异常处理上有什么致命区别？**
   - `execute(Runnable)` 遇到未捕获异常会直接打到控制台或交给 `UncaughtExceptionHandler`；而 `submit(Runnable/Callable)` 会把任务包成 `FutureTask`，**异常会被默默捕获并塞进 `FutureTask.outcome` 字段里**！如果调用方只 `submit()` 却从不调用 `future.get()`，线上异常就会完全人间蒸发（详见 [[501-并发常见故障排查实战（死锁、活锁、CPU 飙高、线程饥饿与泄漏）#线程池饥饿死锁、线程泄漏与异常静默吞没|异常静默吞没排查]]）。
2. **核心线程在线程池刚创建时就马上全部启动好了吗？**
   - 默认是**懒加载**的（每来一个任务建一条直到 `corePoolSize`）。如果在高并发服务冷启动瞬间想消除建线程毛刺，可以主动调用 **`pool.prestartAllCoreThreads()`** 提前预热所有核心线程。
