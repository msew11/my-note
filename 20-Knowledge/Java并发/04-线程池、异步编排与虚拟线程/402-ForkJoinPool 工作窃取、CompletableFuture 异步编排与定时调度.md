---
domain: Java并发
module: 线程池、异步编排与虚拟线程
status: 已整理
interview: true
---

# 402-ForkJoinPool 工作窃取、CompletableFuture 异步编排与定时调度

[[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#七大核心参数与 execute() 四级任务流转|ThreadPoolExecutor]] 所有工作线程共享**同一把队列锁**（单阻塞队列），面对独立任务绰绰有余，但在两类现代并发需求面前会显得力不从心：一是**递归分治计算**（父任务拆分出成千上万个子任务，全部挤单队列会锁死且易引发线程饥饿）；二是**多路异步 IO 依赖编排**（A 和 B 并行查完后合并触发 C，传统 `Future.get()` 只能阻塞死等）。JUC 为此给出了 **`ForkJoinPool` + `CompletableFuture`** 与定时调度器体系。

![[402-ForkJoinPool工作窃取双端队列与CompletableFuture异步编排图.excalidraw.md]]

---

## ForkJoinPool 分治与 Work-Stealing 双端队列

`ForkJoinPool` 是 Java 7 引入、并在 Java 8 `parallelStream` / `CompletableFuture` 以及 JDK 21 [[403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑#M:N 调度核心：Continuation 栈帧卸载与 Carrier Thread|虚拟线程载体调度]] 中广泛担当幕后引擎的调度框架。它的核心突破是 **去中心化双端队列 + 工作窃取（Work-Stealing）**：

1. **一线程一双端队列（`WorkQueue`）**：不再让所有线程去抢同一个全局 `BlockingQueue`，每个工作线程独占一个基于数组的双端队列（Deque），彻底消灭单队列入队出队锁热点。
2. **Owner 走 Top（LIFO），Thief 走 Base（FIFO）**：
   - **自己处理（Top 端，后进先出 LIFO）**：线程把拆分出的子任务 `fork()` 压入自己队列的 `top` 端，并优先从 `top` 端弹出最新、粒度最小的子任务执行——刚拆出来的数据还热乎地躺在当前核的 **L1/L2 Cache** 里，局部性极佳！
   - **空闲窃取（Base 端，先进先出 FIFO）**：当某条线程干完自己队列里的所有活变成空闲时，它会随机扫描其他繁忙线程的队列，通过 CAS 从对方队列的 **`base` 端** 偷走一个最老、粒度最大的任务回去自己拆分执行。
   - **一举两得的精妙设计**：
     - 拥有者只操作 `top`，窃取者只操作 `base`，**只要队列里元素超过 1 个，两者完全无冲突**；
     - 从 `base` 偷走的是最顶层的大任务，偷一次就能够窃取者忙活很久，大幅降低后续窃取频次！
3. **`join()` 不傻等阻塞**：在普通线程池里，如果父任务调用子任务的 `future.get()` 就会占着茅坑不拉屎引发 [[501-并发常见故障排查实战（死锁、活锁、CPU 飙高、线程饥饿与泄漏）#线程池饥饿死锁、线程泄漏与异常静默吞没|线程池饥饿死锁]]；而 `ForkJoinTask.join()` 发现子任务还没完时，当前工作线程**不会挂起空等**，而是主动去帮着执行子任务或继续窃取其他任务，干完再回来汇合！

---

## CompletableFuture 异步编排与回调线程陷阱

`Future` 接口最大的缺陷是**无法把回调注册到完成事件上**，只能阻塞调用 `get()` 或死循环轮询 `isDone()`。JDK 8 推出的 **`CompletableFuture`** 实现了 `Future` 与 `CompletionStage` 双接口，内部通过无锁 CAS 维护一个**回调观察者栈（Treiber Stack：`Completion stack`）**，一旦上游任务完成就沿 DAG 自动驱动下游节点执行。

### 1. 高频编排算子速查

| 编排场景 | 核心算子 | 说明 |
| :--- | :--- | :--- |
| **发起异步任务** | `supplyAsync(fn, pool)` / `runAsync(r, pool)` | 有返回值 / 无返回值 |
| **串行转换 / 消费** | `thenApply` / `thenAccept` / `thenRun` | 接收上一步结果加工或消费 |
| **异步扁平化串联** | `thenCompose` | 下一步本身返回新的 `CompletableFuture`（类似 `flatMap`，避免嵌套 `CF<CF<T>>`） |
| **双路聚合 / 竞速** | `thenCombine` / `applyToEither` | 两路都完成合并结果 / 谁先返回用谁 |
| **多路全等 / 任一** | `allOf(f1, f2, ...)` / `anyOf(f1, f2, ...)` | 聚合多个并行 RPC（注意 `allOf` 返回 `CF<Void>`，需在完成后逐个 `join()` 取值） |
| **异常兜底与超时** | `exceptionally` / `handle` / `orTimeout` (JDK 9+) | 统一兜底降级，防止单路失败导致主链路裸抛异常 |

### 2. 生产必避的两大高危陷阱
- **陷阱一：不传自定义线程池，把 IO 阻塞任务扔进 `ForkJoinPool.commonPool()`！**
  - 不传 `Executor` 参数时，`supplyAsync` 默认使用全 JVM 共享的 `ForkJoinPool.commonPool()`，其默认并行度仅为 **`CPU 核数 - 1`**（专为纯 CPU 计算设计，且 `parallelStream` 也共用它）！
  - 一旦有业务往里面塞入慢 SQL 或慢 HTTP 调用，瞬间把 `commonPool` 全部占满，连带拖垮整个进程里所有使用并行流和异步编排的模块。**生产铁律：凡是涉及 IO 的 `CompletableFuture`，必须显式传入按业务隔离的自定义 `ThreadPoolExecutor`！**
- **陷阱二：`thenApply`（不带 `Async`）与 `thenApplyAsync` 到底在谁的线程里跑？**
  - **不带 `Async` 后缀**（如 `cf.thenApply(fn)`）：如果注册回调那一刻上游 `cf` **还没执行完**，回调由**完成上游 `cf` 的工作线程**顺手执行；如果上游 `cf` **早已执行完**，回调会直接在**当前调用线程（例如主线程）**里同步执行！
  - **带 `Async` 后缀**（如 `cf.thenApplyAsync(fn, pool)`）：无论上游是否完成，都会严格把回调作为新任务提交到指定线程池（未传则又掉进 `commonPool` 坑！）。

---

## ScheduledThreadPoolExecutor 延迟小顶堆 vs Timer

定时/延迟任务调度历史上经历了从 `java.util.Timer` 到 `ScheduledThreadPoolExecutor` 的必然替代：

| 维度 | `java.util.Timer`（已不推荐） | `ScheduledThreadPoolExecutor` |
| :--- | :--- | :--- |
| **线程数** | **单线程** | 多线程池化执行 |
| **异常容错** | **任意一个定时任务抛出未捕获异常，整条 Timer 线程直接死亡，后续所有任务永久停摆！** | 异常由单个 `ScheduledFutureTask` 隔离捕获，绝不影响其他定时任务 |
| **时间基准** | 依赖系统墙上时钟（`System.currentTimeMillis()`），系统调时间/NTP 跳变会错乱 | 依赖单调递增的 **`System.nanoTime()`**，不受系统时钟回调影响 |
| **底层队列** | 简单二叉堆 | 内置无界延迟小顶堆 **`DelayedWorkQueue`**（堆顶永远是最近到期的任务，采用 Leader-Follower 等待模型） |

### `scheduleAtFixedRate` vs `scheduleWithFixedDelay`
- **`scheduleAtFixedRate`（固定频率）**：以**上一次任务开始时刻 + period** 计算下一次触发时间；如果某次任务执行超时超过了 `period`，下一次任务会在本次结束后**立刻补跑**（不会并发重叠跑同一个任务）。
- **`scheduleWithFixedDelay`（固定间隔）**：以**上一次任务执行结束时刻 + delay** 计算下一次触发时间，确保两次执行之间永远留出完整的冷却间隔。

> [!TIP] 海量百万级定时任务怎么选？
> `ScheduledThreadPoolExecutor` 基于二叉小顶堆，插入/删除复杂度为 $O(\log N)$ 且存在堆锁竞争。如果系统需要管理几十万条订单超时、连接心跳等海量短延迟定时任务，工业界通常升级为 **$O(1)$ 时间轮（HashedWheelTimer）** 方案以消除堆排序与锁瓶颈。

---

## 常见面试追问与坑点

1. **在 `CompletableFuture.allOf(f1, f2, f3)` 里，如果其中一个任务执行时间极长，怎么防止拖垮整个接口响应？**
   - JDK 9+ 可以给每个子 `CompletableFuture` 挂载 **`.orTimeout(500, TimeUnit.MILLISECONDS)`** 或 **`.completeOnTimeout(defaultVal, 500, TimeUnit.MILLISECONDS)`** 实现单路超时快速降级；同时外层汇总调用 `allOf(...).get(800, TimeUnit.MILLISECONDS)` 做好全局兜底超时。
2. **为什么说 `ForkJoinPool` 里的任务默认都是守护线程（Daemon），而 `ThreadPoolExecutor` 默认是非守护线程？**
   - `ForkJoinPool.commonPool()` 是 JVM 全局常驻基础设施，程序主逻辑结束时不可能要求业务方手动去 `shutdown()` 它，设为守护线程可保证主线程退出时 JVM 能正常关闭；因此如果在独立短生命周期程序里只往 `commonPool` 提交任务却没 `join()` 等待，主线程结束时后台任务会被直接强杀。
