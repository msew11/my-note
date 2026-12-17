---
domain: Netty
module: 核心架构与线程模型
status: 已整理
interview: true
---

# Netty Reactor 线程模型（EventLoopGroup 与单线程无锁化）

## 一句话讲清楚
Netty 落地了**主从 Reactor 多线程模型**：`BossGroup` 专职接收新连接，`WorkerGroup` 负责读写 I/O；并且**每个 Channel 在生命周期内只绑定一个固定的 EventLoop 线程**，从而实现“多线程并发处理多连接，单线程无锁化串行处理单连接”。

## 核心原理与底层机制

### 1. 主从 Reactor 模型在 Netty 中的映射
- **BossGroup（MainReactor）**：通常只需 1 个线程（监听单个端口时），内部 `EventLoop` 轮询 `OP_ACCEPT` 事件。收到新连接后，将其封装为 `NioSocketChannel` 并通过轮询策略分配给 `WorkerGroup` 中的某一个 `EventLoop`。
- **WorkerGroup（SubReactor）**：默认线程数为 `CPU 核心数 * 2`。每个 `EventLoop` 内部独占一个 `Selector` 和一个任务队列（`MpscQueue`），负责监听绑定到自己身上的所有 Channel 的 `OP_READ` / `OP_WRITE` 事件，并执行 [[03-Channel、Pipeline 与 ChannelHandler 责任链机制#1. Inbound 与 Outbound 事件传播|Pipeline 责任链]] 中的编解码与业务逻辑。

### 2. “单线程无锁化”是如何做到的？
- **线程绑定**：一个 `Channel` 注册到某个 `EventLoop` 后，终身不再变更。该 `Channel` 上的所有网络事件（连接建立、数据读取、发送刷盘、连接关闭）都由这同一个线程按顺序执行。
- **跨线程提交任务**：如果外部业务线程（如游戏逻辑线程）调用 `channel.writeAndFlush(msg)`，Netty 会先判断 `eventLoop.inEventLoop()`：
  - 若当前就是该 `EventLoop` 线程，直接执行写操作；
  - 若是外部线程，则把写操作封装成 `Runnable` 放入该 `EventLoop` 的 `taskQueue` 中，由 `EventLoop` 线程在下一轮事件循环中统一串行执行，**彻底消除了共享状态的锁竞争**。

### 3. EventLoop 的事件循环三部曲
每个 `NioEventLoop.run()` 都是一个死循环，核心做三件事：
1. **轮询 I/O 事件**：调用 `selector.select()`（如果任务队列有任务，则用 `selectNow()` 避免阻塞）。
2. **处理 I/O 事件**：遍历 `selectedKeys`，调用对应 Channel 的 `Pipeline` 处理读写。
3. **执行异步任务队列**：从 `taskQueue` 和 `scheduledTaskQueue` 中取出任务执行（按 `ioRatio` 控制 I/O 与非 I/O 任务的 CPU 时间配比，默认 `50`）。

## 关键设计取舍与对比

| Reactor 模型 | 特点 | 适用场景与局限 |
| :--- | :--- | :--- |
| **单 Reactor 单线程** | 接收连接、I/O 读写、业务处理全在一条线程 | 极其简单（如 Redis 6.0 前），但无法利用多核，业务阻塞会卡死所有连接 |
| **单 Reactor 多线程** | 一条 Reactor 线程负责 I/O，业务交给线程池 | 适合一般并发，但单条 Reactor 线程在百万连接/高频握手下会成为瓶颈 |
| **主从 Reactor 多线程** | Boss 专注 `accept`，Worker 专注 `read/write` | **Netty 默认推荐**，天然支持多核扩展，连接建立与数据读写彻底解耦 |

- **为什么游戏服务器中通常还要把重业务逻辑从 WorkerGroup 剥离？**
  虽然 `WorkerGroup` 有多条线程，但每条 `EventLoop` 线程通常管理着成百上千个玩家的连接。如果某个玩家的 `channelRead` 里做了同步查库（MySQL/Redis 阻塞）或复杂战斗计算，会导致**同一条 EventLoop 上的其他所有玩家连接全部卡顿**。因此通常只在 `EventLoop` 中做编解码与轻量校验，耗时逻辑必须投递到独立的业务线程池（或 Akka Actor）。

## 常见面试追问与坑点
- **追问 1：为什么 `BossGroup` 一般只配置 1 个线程？**
  - 因为服务端通常只绑定 1 个端口（一个 `ServerSocketChannel`），而一个 `Channel` 只会绑定一个 `EventLoop`，所以即使 `BossGroup` 配了多个线程，也只有 1 个线程在干活，其余线程处于闲置状态。只有当一个服务端同时监听多个端口时，才需要配置多个 Boss 线程。
- **追问 2：`EventLoop` 的任务队列为什么用 `MpscQueue`（多生产者单消费者队列）？**
  - 因为可能有多个外部业务线程同时向同一个 `Channel` 写数据（多生产者），但最终只有一个 `EventLoop` 线程会从队列里取任务执行（单消费者）。`MpscQueue` 利用 CAS 无锁化入队，比 `LinkedBlockingQueue` 性能高得多。

## 相关笔记
- [[00-Netty 知识体系总览]]
- [[01-Java BIO、NIO 与 epoll 多路复用原理]]
- [[03-Channel、Pipeline 与 ChannelHandler 责任链机制]]
