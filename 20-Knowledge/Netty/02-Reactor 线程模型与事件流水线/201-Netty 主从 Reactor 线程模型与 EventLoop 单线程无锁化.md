---
domain: Netty
module: Reactor 线程模型与事件流水线
---

# 201-Netty 主从 Reactor 线程模型与 EventLoop 单线程无锁化

拿到了 [[101-Java BIO、NIO 与 Linux epoll 多路复用原理（LT 与 ET）#`epoll` 的核心突破：红黑树 + 就绪链表|epoll 多路复用]] 提供的事件通知能力后，下一个核心问题是：**如何组织线程去消费这些事件，才能既利用多核 CPU，又避免多线程操作同一个连接引发的锁竞争？** Netty 给出的答案是：**主从 Reactor 多线程模型 + 单连接绑定单线程无锁化**。

## 1. 主从 Reactor 在 Netty 中的落地

![[201-Netty主从Reactor与EventLoop无锁架构图.excalidraw.md]]

| Reactor 模型 | 核心特点 | 适用场景与局限 |
| :--- | :--- | :--- |
| **单 Reactor 单线程** | 接收连接、I/O 读写、业务处理全在一条线程 | 极其简单，但无法利用多核，任何耗时操作都会卡死所有连接 |
| **单 Reactor 多线程** | 一条 Reactor 线程负责 I/O，业务交给线程池 | 适合一般并发，但单条 Reactor 线程在百万连接/高频握手下会成为瓶颈 |
| **主从 Reactor 多线程** | Boss 专注 `accept`，Worker 专注 `read/write` | **Netty 默认推荐**，天然支持多核扩展，连接建立与数据读写彻底解耦 |

Netty 将主从 Reactor 精准映射为两个 `EventLoopGroup`：
- **BossGroup（MainReactor）**：监听单个端口时通常只需 **1 个线程**，内部 `EventLoop` 专门轮询 [[101-Java BIO、NIO 与 Linux epoll 多路复用原理（LT 与 ET）#`SelectionKey` 的四种就绪事件|OP_ACCEPT]] 事件。收到新连接后，将其封装为 `NioSocketChannel` 并通过轮询策略（`PowerOfTwoEventExecutorChooser` 等）分配给 `WorkerGroup` 中的某一个 `EventLoop`。
- **WorkerGroup（SubReactor）**：默认线程数为 `CPU 核心数 * 2`。每个 `EventLoop` 内部独占一个 `Selector` 和一个异步任务队列，负责监听绑定到自己身上的所有 `Channel` 的 [[101-Java BIO、NIO 与 Linux epoll 多路复用原理（LT 与 ET）#`SelectionKey` 的四种就绪事件|OP_READ / OP_WRITE]] 事件，并驱动 [[202-Channel、Pipeline 与 ChannelHandler 责任链传播机制#1. Head/Tail 双向链表与事件传播方向|Pipeline 责任链]] 执行编解码与事件分发。

## 2. 单线程无锁化：`inEventLoop()` 与 `MpscQueue`

Netty 做到高性能的关键设计之一，就是**“多线程处理多连接，单线程串行处理单连接”**：
- **终身绑定**：一个 `Channel` 注册到某个 `EventLoop` 后，整个生命周期内绝不会更换线程。该 `Channel` 上的所有网络事件（建连、读包、写包、断连）都由这同一个 `EventLoop` 线程按顺序执行，天然无锁。
- **跨线程提交任务（`inEventLoop()`）**：当外部业务线程（如游戏逻辑线程）调用 `channel.writeAndFlush(msg)` 时，Netty 会先判断 `eventLoop.inEventLoop()`：
  - 若当前线程就是该 `Channel` 绑定的 `EventLoop` 线程，直接执行写操作；
  - 若是外部线程，则把写操作封装成 `Runnable` 放入该 `EventLoop` 的 `taskQueue` 中，由 `EventLoop` 线程在下一轮事件循环中统一串行取出执行，**彻底消除了共享状态的锁竞争**。
- **为什么 `taskQueue` 选用 `MpscQueue`？**
  外部可能有多个业务线程同时向同一个 `Channel` 写数据（多生产者），但最终只有一个 `EventLoop` 线程从队列里取任务执行（单消费者）。Netty 采用 JCTools 的 **`MpscQueue`（多生产者单消费者无锁队列）**，利用 CAS 无锁化入队，性能远高于 `LinkedBlockingQueue`。

## 3. `NioEventLoop.run()` 事件循环三部曲与 `ioRatio`

每个 `NioEventLoop` 启动后都在 `run()` 方法中执行一个无限事件循环，每轮核心做三件事：
1. **轮询 I/O 事件**：如果 `taskQueue` 为空，调用 `selector.select(timeout)` 阻塞等待就绪事件（避免空转耗 CPU）；如果队列里有待执行任务，则调用 `selectNow()` 非阻塞扫一次 I/O 后立刻往下走。
2. **处理 I/O 事件**：遍历 `selectedKeys`，调用对应 `Channel` 的 `Pipeline` 处理读写事件。
3. **执行异步任务队列**：从 `taskQueue` 和 `scheduledTaskQueue` 中取出跨线程提交的写任务或定时任务执行。
   - **`ioRatio` 调度配比**：Netty 通过 `ioRatio`（默认 `50`）控制 I/O 事件与非 I/O 任务的 CPU 时间比例。若本轮处理 I/O 花了 $T$ 毫秒，则允许任务队列最多执行 $T \times (100 - \text{ioRatio}) / \text{ioRatio}$ 毫秒；设为 `100` 则表示先处理完所有任务再继续下一轮。

## 4. 为什么耗时业务逻辑必须剥离出 `WorkerGroup`？

虽然 `WorkerGroup` 有多条线程，但每条 `EventLoop` 线程通常同时管理着成百上千个玩家的连接。如果某个玩家的 `channelRead()` 里做了同步查库（MySQL/Redis 阻塞）或复杂战斗计算，会导致**同一条 `EventLoop` 上的其他所有玩家连接全部卡顿**（详见 [[502-Netty 线上常见故障排查实战（堆外泄漏、写队列 OOM 与 EventLoop 阻塞）#3. `EventLoop` 阻塞排查|EventLoop 阻塞排查]]）。

因此工程上的铁律是：**`EventLoop` 只负责编解码、加解密、心跳与轻量协议校验；所有重业务逻辑必须通过异步投递（如独立业务线程池或游戏服会话 Actor）剥离出去。**

## 常见面试追问与坑点

- **追问 1：为什么 `BossGroup` 一般只配置 1 个线程？**
  - 因为服务端通常只绑定 1 个端口（对应 1 个 `ServerSocketChannel`），而一个 `Channel` 只会绑定一个 `EventLoop`。即使 `BossGroup` 配了多个线程，也只有 1 个线程在干活，其余线程处于闲置状态。只有当一个服务端同时监听多个端口时，才需要配置多个 Boss 线程。
- **追问 2：如果把 `EventLoop` 的线程数配得很大（比如几百个），性能会更好吗？**
  - 不会。`EventLoop` 处理的是内存态的编解码和非阻塞 I/O，属于 CPU 密集型+轻量事件调度。线程数远超 CPU 核数只会引发剧烈的线程上下文切换，反而降低吞吐。通常保持默认的 `CPU 核心数 * 2` 即可。
