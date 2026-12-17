---
domain: Akka
module: Actor 模型与核心机制
status: 已整理
interview: true
---

# 02-Akka Actor 生命周期、Mailbox 与消息传递

## 一句话讲清楚
Actor 的运行由**生命周期钩子**管理生老病死，通过 **Mailbox（邮箱）** 缓冲并串行化外部并发消息，对外提供异步 **`tell`（发后即忘）** 和 **`ask`（请求-响应）** 两种消息传递模式。

---

## 核心原理与底层机制

### 1. Actor 生命周期（4 个核心阶段）
1. **启动（`preStart`）**：Actor 创建完成、开始处理第一条消息前执行（用于初始化资源）。
2. **运行（Receive / Behavior）**：从 Mailbox 依次取出消息并处理。
3. **重启（`preRestart` → `postRestart`）**：处理消息抛异常时，由父 Actor [[04-监督策略（Supervision）与 Let It Crash 哲学|监督]] 触发重启，**清空状态并重建实例**（注意：重启期间 Mailbox 里的消息**不会丢失**）。
4. **停止（`postStop`）**：Actor 被停止后执行，用于释放连接/文件句柄等资源。

### 2. Mailbox（邮箱）机制
- **本质**：每个 Actor 实例都绑定一个独立的队列，用于接收来自不同线程的并发消息，并保证 Actor 每次只取 **1 条** 顺序执行。
- **常见 Mailbox 类型**：
  - **无界邮箱（默认，`UnboundedMailbox`）**：基于 `ConcurrentLinkedQueue`，不会丢消息，但消费慢时可能 OOM。
  - **有界邮箱（`BoundedMailbox`）**：设置容量上限，满时可阻塞发送方或丢弃，防止内存溢出。
  - **优先级邮箱（`PriorityMailbox`）**：按消息优先级出队（如系统控制消息优先于普通业务消息）。

### 3. 消息传递保证（Delivery Semantics）
- **至多一次（At-Most-Once）**：Akka 默认采用**至多一次**投递（发出去不保证一定送到，网络断开或目标死亡可能丢消息，因为发后即忘性能最高）。
- **顺序保证**：同一发送方 A 发给同一接收方 B 的两条消息 `M1`、`M2`，Akka 保证 **`M1` 一定比 `M2` 先进入 B 的 Mailbox**；不同发送方之间的顺序不保证。

---

## 关键设计取舍与对比

### `tell`（`!`）vs `ask`（`?`）：为什么 Akka 强烈推荐 `tell`？
业务开发常习惯“发请求并等返回值”（RPC 思维），但 Akka 官方极力推荐 `tell`：

| 对比维度 | `tell`（发后即忘） | `ask`（请求-响应，返回 `Future`） |
| :--- | :--- | :--- |
| **实现机制** | 直接把消息丢进目标 Mailbox，零额外开销 | Akka 内部会**临时创建一个一次性隐藏 Actor** 来等回复并设超时 |
| **性能与内存** | 极高，无超时定时器开销 | 相对较重，高并发下大量临时 Actor 会增加 GC 压力 |
| **适用场景** | 绝大多数 Actor 间异步协作（事件通知、流水线） | 外部非 Actor 代码（如 HTTP 接口）向 Actor 索取结果 |

---

## 工程实战

### 1. 游戏服务端 Mailbox 选型与自定义实践
核心原则：**不裸奔，按“I/O 速度与积压风险”分级**，避免默认无界邮箱在下游故障时撑爆 JVM 内存（OOM）。

1. **常规业务与快 I/O：`BoundedDequeBasedMailbox`（小容量，如 5 万）**
   - **适用**：**玩家 Actor**、**世界 Actor** 的常规逻辑，以及挂载在其下的 **Redis I/O Worker**、计算 Worker。
   - **原因**：内存计算与 Redis 极快，正常不积压；同时双端队列（Deque）原生支持 `stash()`，方便把“数据未加载完/状态未就绪”的消息先暂存，就绪后再放回队头优先处理。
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

---

## 常见面试追问与坑点

1. **消息发送给已停止（Stopped）的 Actor 或有界邮箱溢出时会怎样？（`DeadLetters` 机制）**
   - 不会报错崩溃，该消息会被转发到 Akka 内置的 **`DeadLetters`（死信邮箱）**，默认只打一条警告日志，不会阻塞发送方。
   - **如何监听**：框架会通过全局广播总线 **`EventStream`** 派发 `DeadLetter` 事件；普通业务 Actor 不订阅它，只有监控/告警类 Actor 会显式订阅。
   - **经典坑点**：订阅了 `DeadLetters` 的 Actor 若使用官方有界邮箱，会形成“自己溢出 → 产生死信 → `EventStream` 通知自己 → 再溢出”的自激死循环，虽不至于立刻 OOM，但会打满 CPU 与日志（解法见上文“自定义 `MailboxType`”）。
2. **如何监听另一个 Actor 何时死亡？**
   - 使用 **`context.watch(targetActor)`**（DeathWatch 机制）。当目标 Actor 彻底停止（`postStop`）时，观察者会收到一条 **`Terminated(targetActor)`** 系统消息，从而做清理或兜底。

---

## 相关笔记
- [[00-Akka 知识体系总览]]
- [[01-Actor 模型核心思想（为什么能无锁高并发）]]
- [[03-Dispatcher 调度器与线程模型（ForkJoinPool）]]
- [[04-监督策略（Supervision）与 Let It Crash 哲学]]
