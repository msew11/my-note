---
domain: Java并发
module: 锁机制与 AQS 同步框架
status: 已整理
interview: true
---

# 204-JUC 线程协作工具全景（CountDownLatch、CyclicBarrier、Semaphore、Phaser）

锁解决的是多线程对共享资源的**互斥保护**，但在实际工程里还有另一大类高频诉求是**多线程之间的进度编排与并发度控制**：比如“并发调 5 个下游 RPC，等全部返回再汇总”、“100 个压测线程同时起跑”、“限制同一时刻最多 20 个线程查数据库”。JUC 基于 [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#独占模式与共享模式的传播差异|AQS 共享模式]] 与 `ReentrantLock + Condition` 提供了一套开箱即用的线程协作工具。

![[204-CountDownLatch、CyclicBarrier与Semaphore协作模型对比图.excalidraw.md]]

---

## CountDownLatch：基于 AQS 共享模式的一次性倒计时

- **核心语义**：设定一个初始计数 $N$，**一个或多个汇总线程**调用 `await()` 阻塞等待，其余工作线程各自完成任务后调用 `countDown()`（**不阻塞工作线程自己**）；当计数减到 `0` 时，所有等待线程一次性被唤醒放行。
- **底层实现**：内部类 `Sync extends AbstractQueuedSynchronizer`，以**共享模式**工作：
  - 构造器把 `state` 设为 $N$；
  - `await()` 调用 `acquireSharedInterruptibly(1)`：只要 `state != 0` 就入队挂起；
  - `countDown()` 调用 `releaseShared(1)`：CAS 将 `state` 减 1，**仅当减到 `0` 的那一次**返回 `true`，触发 AQS 共享模式链式传播，把队列中所有等待的汇总线程全部唤醒。
- **工程铁律**：
  1. `countDown()` **必须写在 `finally` 块里**！否则某条子线程抛异常直接退出，计数永远减不到 `0`，主线程就会永久死等；
  2. 主线程尽量使用带超时的 **`await(timeout, TimeUnit)`**，避免某个下游服务卡死拖垮整个请求链路；
  3. **不可重置复用**：计数归零后无法清零重来（需要多轮复用请用 `CyclicBarrier`）。

---

## CyclicBarrier：基于 ReentrantLock + Condition 的可循环栅栏

- **核心语义**：让 $N$ 条**对等的参与线程**各自跑完当前阶段后，都在栅栏前调用 `await()` **互相等待**；等第 $N$ 条线程也到达栅栏时，大家同时冲过栅栏进入下一阶段，并且栅栏自动重置，可循环执行多轮。
- **底层实现（注意：它并非直接继承 AQS！）**：
  - 内部持有一把 **`ReentrantLock`** 和一个 `Condition trip = lock.newCondition()`，并引入 **`Generation`（代）** 对象区分每一轮屏障；
  - 每条线程调用 `await()` 先抢锁把 `count--`：
    - 若 `count > 0`：挂起在 `trip.await()` 等待；
    - 若 `count == 0`（**最后到达的那条线程**）：可选执行构造器传入的回调任务 **`barrierAction`**（例如合并本轮各分片计算结果），随后调用 `nextGeneration()` —— 执行 **`trip.signalAll()` 唤醒全员**、将 `count` 重置为 `parties`、并 `new Generation()` 开启下一代！
- **破损机制（Broken Barrier）**：如果本轮等待中有任意一条线程被中断、超时或 `barrierAction` 抛出异常，当前 `Generation.broken` 会被标记为 `true` 并唤醒所有同行者抛出 `BrokenBarrierException`，防止大家在残缺状态下无限期死等。

### `CountDownLatch` vs `CyclicBarrier` 核心对比

| 维度 | `CountDownLatch` | `CyclicBarrier` |
| :--- | :--- | :--- |
| **底层实现** | 直接继承 **AQS（共享模式）** | 组合 **`ReentrantLock` + `Condition`** |
| **协作角色** | **主从/汇总模式**：1 个（或多个）线程等 N 个线程完成 | **对等齐步模式**：N 个线程彼此互相等待，全员到齐才继续 |
| **调用方是否阻塞** | `countDown()` **不阻塞**工作线程，仅 `await()` 阻塞 | 每个参与线程调用 `await()` **都会阻塞**直到最后一人到达 |
| **能否循环复用** | 一次性，归零即作废 | **可循环复用**（支持自动进入下一 `Generation` 或手动 `reset()`） |
| **阶段回调** | 无 | 支持构造时传入 `Runnable barrierAction`（由最后到达者执行） |

---

## Semaphore：基于 AQS 许可证的并发度限流器

- **核心语义**：维护固定数量的**许可证（Permits）**，控制**同时访问某类稀缺资源的最大并发线程数**（相当于广义的“可允许 $N$ 人同时进入的共享锁”；当 `permits = 1` 时退化为不可重入互斥锁）。
- **底层实现**：同样基于 **AQS 共享模式**，支持公平与非公平（默认非公平）：
  - `state` 即当前剩余许可证数量；
  - `acquire()` 通过 CAS 扣减 `state`，只要剩余 `>= 0` 立即放行，不足则入同步队列阻塞；
  - `release()` 通过 CAS 增加 `state` 并唤醒队列中等待许可的线程。
- **典型场景与关键坑点**：
  - **经典用途**：数据库连接池/第三方限流 API 并发度保护、批量异步任务背压控制（如限制同时在途的 HTTP 请求不超过 50 个）。
  - **高危坑点**：`release()` **不做“是否曾调用 `acquire()`”的校验**！如果业务代码在未成功 `acquire()`（例如 `tryAcquire()` 返回 `false` 或抛出 `InterruptedException`）的情况下误执行了 `finally` 中的 `release()`，会导致 **许可证总数凭空膨胀突破上限**！正确写法是把 `acquire()` 放在 `try` 之前，或用布尔标记位确认拿到了许可再释放。

---

## Exchanger 与 Phaser：动态多阶段协作

除上述“老三样”外，JUC 还提供了两个针对特定拓扑的补充工具：
1. **`Exchanger<V>`（双线程数据交换器）**：提供一个同步点，供**两条线程成对交换各自的数据对象**（先到的线程调用 `exchange(data)` 阻塞等待，第二条线程到达后瞬间交换引用并双双返回）。经典用途如生产/消费双缓冲区切换、两条对账线程核对数据。
2. **`Phaser`（JDK 7 引入的可动态扩缩容分阶段器）**：可以看作 `CountDownLatch` + `CyclicBarrier` 的**超集升级版**：
   - **动态增减参与者**：不用在构造时把线程数写死，运行期随时可以 `register()` 新加入线程或 `arriveAndDeregister()` 提前退场；
   - **支持多阶段（Phase 0 → 1 → 2…）与树状层级结构**：当参与线程数高达数千时，支持将多个子 `Phaser` 挂载到父 `Phaser` 组成层级树，分摊单点 `state` 的 CAS 竞争热点。

---

## 常见面试追问与坑点

1. **既然有 `CountDownLatch`，为什么现代异步接口聚合更推荐用 `CompletableFuture.allOf()`？**
   - `CountDownLatch` 需要手动维护计数、`try-finally` 防泄漏、且拿到结果还要借助额外的线程安全容器或 `Future` 列表，**无法优雅组合链式依赖和统一异常降级**；而 [[402-ForkJoinPool 工作窃取、CompletableFuture 异步编排与定时调度#CompletableFuture 异步编排与回调线程陷阱|`CompletableFuture`]] 把“等待完成 + 结果提取 + 异常兜底 + 后续编排”收拢为声明式 DAG，可读性与安全性都高出一截。
2. **`CyclicBarrier` 的 `barrierAction` 是在哪条线程里执行的？**
   - 在**最后一个到达栅栏（把 `count` 减到 `0`）的那条参与线程**中同步执行，且执行期间其余所有已到达的线程仍在 `trip.await()` 上等待，直到 `barrierAction` 成功跑完才会 `signalAll()` 放行全体。
