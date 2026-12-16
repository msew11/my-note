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

## 常见面试追问与坑点

1. **消息发送给一个已经停止（Stopped）的 Actor 会怎样？**
   - 不会报错崩溃，该消息会被转发到 Akka 内置的 **`DeadLetters`（死信邮箱）**，默认只打一条警告日志，不会阻塞发送方。
2. **如何监听另一个 Actor 何时死亡？**
   - 使用 **`context.watch(targetActor)`**（DeathWatch 机制）。当目标 Actor 彻底停止（`postStop`）时，观察者会收到一条 **`Terminated(targetActor)`** 系统消息，从而做清理或兜底。

---

## 相关笔记
- [[00-Akka 知识体系总览]]
- [[01-Actor 模型核心思想（为什么能无锁高并发）]]
- [[03-Dispatcher 调度器与线程模型（ForkJoinPool）]]
- [[04-监督策略（Supervision）与 Let It Crash 哲学]]
