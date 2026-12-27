---
domain: Akka
module: 01-Actor 模型与并发基石
status: 已整理
interview: true
---

# 102-Actor 生命周期、Mailbox 与消息传递语义

理解了 Actor 的隔离思想后，接下来需要搞清楚一个 Actor 从诞生到销毁经历了哪些阶段、外部并发消息如何在进入 Actor 前完成排队，以及 `tell` 与 `ask` 在工程上的真实代价。

![[102-Actor生命周期与Mailbox消息调度图.excalidraw.md]]

## Actor 生命周期的四个核心阶段

1. **启动（`preStart`）**：Actor 实例创建完成、开始处理第一条消息前执行，用于初始化连接、加载基础配置或注册定时任务。
2. **运行（Receive / Behavior）**：由 [[103-Dispatcher 调度器、ForkJoinPool 与内存可见性#解耦：Actor、Mailbox 与线程的协作流程|Dispatcher]] 调度，从 Mailbox 依次取出消息并执行业务逻辑。
3. **重启（`preRestart` → `postRestart`）**：处理消息抛异常时，由父 Actor [[201-层级监督策略（Supervision）与 Let It Crash 哲学#监督的四大指令（Directives）|监督策略]] 触发重启，**清空内存脏状态并重建实例**。注意：重启期间 Mailbox 里的排队消息**不会丢失**，而引发本次异常的那条消息会被丢弃。
4. **停止（`postStop`）**：Actor 被彻底停止后执行，用于释放连接、文件句柄等资源。

## Mailbox（邮箱）机制与队列选型

每个 Actor 实例都绑定一个独立的 Mailbox，用于接收来自不同线程的并发消息，并保证 Actor 每次只取 **1 条** 顺序执行。常见类型如下：

- **无界邮箱（默认，`UnboundedMailbox`）**：底层基于 `ConcurrentLinkedQueue`，不会丢消息，但下游消费慢时极易引发 OOM。
- **有界邮箱（`BoundedMailbox`）**：设置容量上限，满时可阻塞发送方或丢弃，防止内存溢出。
- **双端有界邮箱（`BoundedDequeBasedMailbox`）**：支持 `stash()` 操作，可将“前置条件未就绪”的消息暂存并在就绪后放回队头优先处理。
- **非阻塞有界邮箱（`NonBlockingBoundedMailbox`）**：队列满时绝不阻塞发送方，新消息直接丢弃进入死信队列。
- **优先级邮箱（`PriorityMailbox`）**：按消息优先级出队（如系统控制消息优先于普通业务消息）。

## 消息传递语义与顺序保证

- **至多一次（At-Most-Once）**：Akka 默认采用**至多一次**投递——发出去不保证一定送到（网络断开或目标已死亡可能丢消息），因为“发后即忘”性能最高、开销最小。若需至少一次或精确一次，需在业务层或结合 [[303-Akka Persistence 事件溯源、快照与 CQRS 演进|Akka Persistence]] 实现确认与幂等。
- **局部顺序保证**：同一发送方 A 发给同一接收方 B 的两条消息 `M1`、`M2`，Akka 保证 **`M1` 一定比 `M2` 先进入 B 的 Mailbox**；不同发送方之间的到达顺序不保证。

## `tell`（`!`）vs `ask`（`?`）：为什么官方强烈推荐 `tell`？

| 对比维度 | `tell`（发后即忘） | `ask`（请求-响应，返回 `Future`） | 为什么这样取舍？ |
| :--- | :--- | :--- | :--- |
| **实现机制** | 直接把消息丢进目标 Mailbox，零额外开销 | 内部**临时创建一个一次性隐藏 Actor** 等回复并设超时 | `ask` 每次调用都有创建 Actor 与定时器的成本 |
| **性能与内存** | 极高，无超时定时器开销 | 相对较重，高并发下大量临时 Actor 会增加 GC 压力 | 内部协作应尽量用纯异步 `tell` |
| **适用场景** | 绝大多数 Actor 间异步协作（事件通知、流水线） | 外部非 Actor 代码（如 HTTP 网关）向 Actor 索取结果 | 仅在系统边界处使用 `ask` |

## 工程实战

### 1. 游戏服务端 Mailbox 选型与自定义实践
核心原则：**不裸奔，按“I/O 速度与积压风险”分级**，避免默认无界邮箱在下游故障时撑爆 JVM 内存（OOM）：

1. **常规业务与快 I/O：`BoundedDequeBasedMailbox`（小容量，如 5 万）**
   - **适用**：**玩家 Actor**、**世界 Actor** 的常规逻辑，以及挂载在其下的 **Redis I/O Worker**、计算 Worker。
   - **原因**：内存计算与 Redis 极快，正常不积压；同时双端队列原生支持 `stash()`，方便把“数据未加载完/状态未就绪”的消息先暂存，就绪后再放回队头优先处理。
2. **慢 I/O 与突发洪峰：`BoundedDequeBasedMailbox`（大容量，如 1000 万）**
   - **适用**：**DB 持久化 Worker**、**全服邮件分发 Actor**、**大规模战报保存 Actor**。
   - **原因**：DB 写盘慢，且全服发邮件、大规模战报容易出现突发洪峰，必须给足缓冲容量防止丢消息。
3. **日志/审计上报：专用有界邮箱（按内存上限反推容量）**
   - **适用**：向 Kafka 等中间件异步刷日志的专用 Actor。
   - **实操**：按“单条日志大小 × 允许占用的最大内存”反推容量（如单条 1KB、内存封顶 500MB → 容量 50 万），抗抖动同时严控内存上限。
4. **高频可丢弃通知：`NonBlockingBoundedMailbox`（非阻塞有界）**
   - **适用**：高频状态广播、非核心通知类 Actor。队列满时**绝不阻塞发送方**，新消息直接丢弃（进死信）。
5. **监控与观测类组件：自定义 `MailboxType`（满时静默丢弃）**
   - **原因**：监控组件通常订阅了系统的 `DeadLetters` 事件流。若使用官方自带的有界邮箱，一旦监控消息溢出，溢出消息又会投进 `DeadLetters`，从而触发**“溢出 → 进死信 → 触发监控 → 再溢出”的无限死循环**。
   - **做法**：实现 `MailboxType` 与 `ProducesMessageQueue` 接口，底层用定长队列（如 `ArrayBlockingQueue`），`enqueue` 时调用非阻塞 `offer()` 满则静默丢弃，`cleanUp` 时直接 `clear()`，彻底切断向 `DeadLetters` 投递的路径。

### 2. Actor 消息通信 vs 传统 RPC（如 gRPC）的工程取舍
- **核心区别**：传统 RPC（gRPC/Dubbo）**面向无状态服务**，线程池并发处理，改状态需靠锁或 DB 事务；Akka/Pekko（`tell`/`ask`）**面向有状态实体**，按实体 ID 路由到唯一 Actor 串行处理内存状态，天然无锁。
- **常见组合**：外部跨进程/后台网关入口用 **gRPC**（跨语言、服务治理成熟）；集群内部有状态实体协作（玩家 Actor、世界 Actor、全局协调器）用 **Actor 消息**，兼顾状态一致性与高并发性能。

## 常见面试追问与坑点

1. **消息发送给已停止（Stopped）的 Actor 或有界邮箱溢出时会怎样？（`DeadLetters` 机制）**
   - 不会报错崩溃，该消息会被转发到 Akka 内置的 **`DeadLetters`（死信邮箱）**，默认只打一条警告日志，不会阻塞发送方。框架会通过全局广播总线 **`EventStream`** 派发 `DeadLetter` 事件，普通业务 Actor 不订阅它，只有监控/告警类 Actor 会显式订阅。
   - **经典坑点**：订阅了 `DeadLetters` 的 Actor 若使用官方有界邮箱，会形成“自己溢出 → 产生死信 → `EventStream` 通知自己 → 再溢出”的自激死循环，虽不至于立刻 OOM，但会打满 CPU 与日志（解法见上文“自定义 `MailboxType`”）。
2. **如何监听另一个 Actor 何时死亡？**
   - 使用 **`context.watch(targetActor)`**（DeathWatch 机制）。当目标 Actor 彻底停止（`postStop`）时，观察者会收到一条 **`Terminated(targetActor)`** 系统消息，从而做清理或兜底。
