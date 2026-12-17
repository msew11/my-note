---
domain: Akka
module: Actor 模型与核心机制
status: 已整理
interview: true
---

# 03-Dispatcher 调度器与线程模型（ForkJoinPool）

## 一句话讲清楚
**Dispatcher（调度器）是 Akka 的“线程池总管”**，它把原本“重量级、与线程绑定”的并发模型拆解开：成千上万个 [[01-Actor 模型核心思想（为什么能无锁高并发）#核心原理与底层机制|Actor]] 不再独占线程，而是**谁的 [[02-Akka Actor 生命周期、Mailbox 与消息传递#核心原理与底层机制|Mailbox]] 里有消息，Dispatcher 就临时给它派一个线程去跑几条**，跑完立刻释放线程去服务别人。

---

## 核心原理与底层机制

### 1. 解耦：Actor、Mailbox 与线程的协作流程
在传统多线程编程中，一个任务往往绑定一个线程；而在 Akka 中，**Actor 是被动对象，Mailbox 才是被调度的任务单元（实现了 `Runnable`）**：
1. **消息入队**：外部通过 `tell` 发送消息，消息进入目标 Actor 的 Mailbox。
2. **注册调度**：如果该 Mailbox 之前是空的（未在运行），Dispatcher 会把它提交到底层线程池的任务队列中。
3. **线程绑定与执行**：线程池中的某个空闲线程领到该 Mailbox，开始逐条取出消息并调用 Actor 的 `receive` 方法。
4. **批量让出（`throughput`）**：线程不会一直死磕同一个 Actor，而是受 `throughput`（默认 `5`）限制——最多连续处理 5 条消息（或处理完当前队列），就会把线程还给池子，如果 Mailbox 还有剩余消息，则重新排队等待下次调度。

### 2. 无锁并发的底层基石：Happens-Before 内存屏障
既然 Actor 每次被调度可能落在**不同的物理线程**上，为什么 Actor 内部的状态变量不需要加 `volatile` 或 `synchronized`？
- **互斥执行**：Dispatcher 与 Mailbox 内部通过状态机（如 `Scheduled` / `Idle` 标记）保证**同一时刻绝对只有一个线程在执行同一个 Actor**。
- **内存可见性保证**：Dispatcher 在“线程开始执行 Mailbox 前”和“执行完一批消息释放 Mailbox 后”，会通过 `CAS` / 内部锁建立 **Happens-Before** 关系。这意味着线程 A 对 Actor 私有状态的修改，对下一次接手该 Actor 的线程 B **天然立即可见**。

### 3. 默认引擎：ForkJoinPool 与工作窃取（Work-Stealing）
Akka 默认的 `default-dispatcher` 底层采用 **ForkJoinPool**（而非普通的 `ThreadPoolExecutor`）：
- **双端队列（Deque）**：ForkJoinPool 中每个工作线程都有自己独立的任务队列，自己从**头部**取任务执行，大大减少了多线程抢同一把队列锁的竞争。
- **队列里存的是什么（关键）**：队列里存放的不是一条条散装的消息，而是**一个个 `Mailbox` 对象**（即“打包好的 Actor 任务”）。
- **工作窃取（Work-Stealing）**：当某个线程把自己的活干完了（队列空了），它不会傻等，而是主动去其他忙碌线程队列的**尾部**“偷”一个 `Mailbox` 来干。因为被偷的是整个 Actor 的邮箱（且同一时刻只有一个线程能执行该邮箱），所以**工作窃取既能压榨多核，又绝不会打乱单个 Actor 内部的消息处理顺序**。
- **趣味冷知识**：`ForkJoinPool` 最初是 Doug Lea 为分治计算（Fork/Join）设计的，但 Akka 发现它“低竞争、高吞吐”的特性，简直是为成千上万个短小非阻塞的 Actor 消息处理量身定制的。

---

## 关键设计取舍与对比

### 1. 为什么默认用 ForkJoinPool，而不是 ThreadPoolExecutor？

| 维度 | ForkJoinPool（Akka 默认） | ThreadPoolExecutor | 设计取舍原因 |
| :--- | :--- | :--- | :--- |
| **任务队列** | 每个线程独立双端队列（Deque） | 所有线程共享同一个全局阻塞队列 | Actor 消息通常极短且海量，全局队列的锁竞争会成为瓶颈，ForkJoinPool 把竞争分散到了本地队列。 |
| **负载均衡** | 空闲线程主动从忙碌线程尾部窃取 | 被动从全局队列抢任务 | 工作窃取能更充分地利用多核 CPU，避免“一核有难，七核围观”。 |
| **适用任务** | 短小、非阻塞、CPU 密集型计算 | 较重或包含阻塞 I/O 的任务 | Akka 假设绝大多数 Actor 是异步非阻塞的，因此优先压榨调度极限。 |

### 2. Dispatcher 的主要类型对比
- **`Dispatcher`（默认）**：基于事件的共享线程池，所有绑定它的 Actor 共享线程资源，适合 95% 的常规业务 Actor。
- **`PinnedDispatcher`（固定调度器）**：为**每个 Actor 分配一个专属的独立线程**（底层是线程数为 1 的线程池）。适用于必须独占线程的场景（例如某些绑定了 `ThreadLocal` 的遗留库、或必须长期阻塞的特殊组件），但数量多了会退化成传统线程模型，切忌滥用。
- **`CallingThreadDispatcher`**：不切换线程，直接在发送消息的当前线程上同步执行 `receive`。仅用于**单元测试**，方便确定性地复现和断言状态。

### 3. 为什么严禁在默认 Dispatcher 派发的线程上执行阻塞操作？
当 Actor 有消息要处理时，默认 Dispatcher 会从自己管辖的线程池（`ForkJoinPool`）里派发一条空闲线程去执行它的 `receive` 方法。如果直接在 `receive` 里写 `Thread.sleep()`、同步 JDBC 查询或同步 HTTP 调用，就会把**这条被派发出来的线程**卡住：
- **线程池饥饿（Starvation）**：ForkJoinPool 的线程数通常与 CPU 核数相当（如 8 核配 8~16 个线程）。一旦这几个线程全被 I/O 阻塞，其他完全健康的 Actor（包括 Akka 内部的心跳、集群 [[06-Akka Cluster 集群原理（Gossip 协议与分片 Sharding）|Gossip]] 通信）就再也分不到线程，导致整个 `ActorSystem` 假死甚至被集群踢出。
- **正确做法**：将阻塞操作隔离到专用的阻塞调度器（如内置的 `akka.actor.default-blocking-io-dispatcher`），或者用异步非阻塞客户端 + `pipeTo` 模式把结果传回 Actor。

---

## 常见面试追问与坑点

1. **追问：`throughput` 参数怎么调？越大越好吗？**
   - **不是**。`throughput` 设得太小（如 `1`），线程每次只处理 1 条消息就切换，上下文切换和调度开销大；设得太大（如 `1000`），如果某个热点 Actor 队列里积压了大量消息，它会长时间霸占线程，导致同池里的其他 Actor 出现严重的**延迟毛刺（饥饿）**。默认 `5` 是在吞吐量与公平性之间的经验折中。
2. **追问：Actor 里用了 `Future`，在 `Future.onComplete` 回调里直接修改 Actor 状态会怎样？**
   - **经典大坑！** `Future` 的回调是在 `ExecutionContext` 的线程里异步执行的，**不在 Dispatcher 调度该 Actor 的单线程语义保护范围内**。直接在回调里改 Actor 内部变量会引发并发竞态（Race Condition）。必须通过 `pipeTo(self)` 把结果封装成消息发回给自己处理。
3. **追问：如何排查线上的 Dispatcher 线程耗尽问题？**
   - 通过 `jstack` 查看线程栈，如果发现 `default-dispatcher` 下的线程大量处于 `WAITING` / `TIMED_WAITING`（卡在数据库驱动、锁或网络 I/O 上），基本就是把阻塞操作写进了默认 Dispatcher，需要立刻做线程池隔离。

---

## 相关笔记
- [[00-Akka 知识体系总览]]
- [[01-Actor 模型核心思想（为什么能无锁高并发）]]
- [[02-Akka Actor 生命周期、Mailbox 与消息传递]]
- [[04-监督策略（Supervision）与 Let It Crash 哲学]]
