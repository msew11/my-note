---
domain: Netty
module: I/O 模型与底层基础
---

# 101-Java BIO、NIO 与 Linux epoll 多路复用原理（LT 与 ET）

高并发网络编程的核心矛盾在于：**操作系统同时维持着成千上万个 Socket 连接，但同一时刻真正有数据收发的活跃连接往往只占极少数**。如果为每个连接分配一条阻塞线程，大量空闲连接会白白耗尽内存与 CPU 上下文切换开销；I/O 多路复用的本质，就是用一条线程同时监听成千上万个连接的就绪事件，只在连接真正可读、可写或有新连接接入时才通知应用处理。

## 1. 从 Java BIO 到 NIO 的演进

- **BIO（Blocking I/O，同步阻塞）**：每个客户端连接都需要一条独立线程阻塞在 `accept()` 或 `read()` 上。当连接数达到上万级别时，线程栈内存（默认约 1MB/线程）和频繁的线程上下文切换会直接拖垮服务器。
- **NIO（Non-blocking I/O，同步非阻塞）**：Java NIO 引入了三大核心组件，将“等待数据就绪”与“业务线程”解耦：
  - **Channel（通道）**：双向通信抽象（既可读也可写），通过 `configureBlocking(false)` 开启非阻塞模式，没有数据时 `read()` 立即返回 0 而不会挂起线程。
  - **Buffer（缓冲区）**：数据读写的中转站，底层通过 `position`、`limit`、`capacity` 三个指针控制读写模式切换（`flip()`）。
  - **Selector（多路复用器）**：单线程统一监听注册在其上的所有 `Channel`，阻塞等待操作系统通知，只在有连接真正**就绪（Ready）**时返回对应的 `SelectionKey` 集合。

### `SelectionKey` 的四种就绪事件

把 `Channel` 注册到 `Selector` 时，需要声明自己关心哪些**就绪事件**（常量定义在 `SelectionKey` 中），`Selector` 后续也只会在对应事件就绪时通知应用线程：

| 事件常量 | 触发时机（通俗含义） | 常见监听角色 |
| :--- | :--- | :--- |
| **`OP_ACCEPT`** | 服务端端口收到新的客户端连接请求，可以调用 `accept()` 接收 | 服务端监听通道（Netty 中的 `BossGroup`） |
| **`OP_CONNECT`** | 客户端主动发起连接后，TCP 三次握手完成、连接已建立 | 客户端通道 |
| **`OP_READ`** | 内核接收缓冲区已有数据到达（或收到对端关闭信号），可以调用 `read()` 读取 | 已建立连接的通信通道（Netty 中的 `WorkerGroup`） |
| **`OP_WRITE`** | 内核发送缓冲区还有空闲空间，可以继续调用 `write()` 写入 | 仅在写缓冲满时临时监听 |

- **工程避坑：为什么平时只注册 `OP_READ`，而不常驻注册 `OP_WRITE`？**
  只要操作系统的发送缓冲区没写满，连接几乎每时每刻都处于“可写”状态。如果一直注册 `OP_WRITE`，`Selector.select()` 会不断立即返回，导致线程空转把 CPU 打满。工程上的标准做法（也是 Netty 的实现方式）是：**常态下只关注 `OP_READ`**；只有当一次 `write()` 写不完（内核发送缓冲区已满、发生半写）时，才临时注册 `OP_WRITE`，等缓冲区腾出空位把剩余数据发完后**立刻取消注册**。

## 2. 操作系统多路复用：`select`、`poll` 与 `epoll`

Java NIO 的 `Selector` 在 Linux 底层默认基于 `epoll` 实现。理解 `epoll` 为什么快，需要先看清 `select` 与 `poll` 的结构性瓶颈：

![[101-select、poll与epoll内核多路复用对比图.excalidraw.md]]

### `select` / `poll` 的三大痛点
1. **每次全量拷贝**：每次调用 `select()` 或 `poll()`，都必须把**全量 fd（文件描述符）集合**从用户态拷贝到内核态，连接数越多拷贝开销越大。
2. **$O(N)$ 线性扫描**：内核收到调用后，需要遍历全部 fd 检查是否就绪；返回用户态后，应用层还得再遍历一遍找出就绪的 fd。
3. **连接数硬上限**：`select` 底层使用固定长度的 `fd_set` 位图，默认最多监听 **1024** 个 fd；`poll` 改用动态长度的 `pollfd` 数组突破了 1024 限制，但依然逃不掉全量拷贝与 $O(N)$ 扫描。

### `epoll` 的核心突破：红黑树 + 就绪链表
`epoll` 通过三个系统调用把“注册监听”和“等待就绪”彻底拆开，实现了 **$O(1)$ 级别的就绪通知**：
1. **`epoll_create`**：在内核中创建一个 epoll 实例，内部包含一棵**红黑树（RB-Tree）**（存放所有注册监听的 fd）和一个**就绪链表（rdlist）**（存放已经就绪的 fd）。
2. **`epoll_ctl`**：向红黑树增量增删改 fd（只需拷贝一次，无需每次全量传递），并为该 Socket 的等待队列注册回调函数。当网卡收到数据并写入内核接收缓冲区时，回调会自动把对应 fd 挂入就绪链表，**彻底消灭了轮询**。
3. **`epoll_wait`**：应用线程只需检查就绪链表 `rdlist` 是否为空，将就绪的 fd 拷贝到用户态即可返回，耗时只与**活跃连接数**相关，与总连接数无关。

| 维度 | BIO | `select` / `poll` | `epoll` |
| :--- | :--- | :--- | :--- |
| **线程模型** | 1 连接 : 1 线程 | 1 线程 : N 连接 | 1 线程 : N 连接 |
| **内核态拷贝** | 无 | 每次调用全量拷贝 fd 集合 | `epoll_ctl` 增量注册一次，`epoll_wait` 仅拷贝活跃 fd |
| **就绪查找复杂度** | 阻塞等待 | $O(N)$ 线性扫描 | $O(1)$ 就绪链表回调 |
| **连接数上限** | 受限于内存与线程数 | `select` 默认 1024；`poll` 无硬限制 | 仅受限于系统最大 fd 数 |

## 3. `epoll` 触发模式：LT vs ET 与 Netty Native Epoll

`epoll` 支持两种事件触发模式，直接决定了上层框架的系统调用频率与编码复杂度：

### LT（水平触发）与 ET（边缘触发）

- **LT（Level-Triggered，水平触发，默认）**：只要接收缓冲区还有数据未读完，每次调用 `epoll_wait` 都会持续通知。容错率高，即使一次没读完下次还会提醒，不易漏读，但可能带来多余的重复唤醒。
- **ET（Edge-Triggered，边缘触发）**：仅在状态发生变化时（如缓冲区从无数据变为有数据，或有新数据到达）通知**一次**。它大幅减少了 `epoll_wait` 的触发与系统调用次数，但要求应用层必须配合**非阻塞 I/O + 循环 `read()` 直到返回 `EAGAIN`**（表示当前数据已读空且不会阻塞线程），否则本次未读完的残留数据在下次新数据到来前都不会再触发通知。

### Netty 的两套传输实现：JDK NIO vs Native Epoll

理解了 LT 与 ET 的取舍，就能看懂 Netty 为什么在封装 JDK NIO 之外，还专门为 Linux 打造了一套原生 `epoll` 传输层。在 Netty 中，负责事件循环调度的线程组（`EventLoopGroup` / `EventLoop`，详见 [[201-Netty 主从 Reactor 线程模型与 EventLoop 单线程无锁化#1. 主从 Reactor 在 Netty 中的落地|主从 Reactor 线程模型]]）和网络通道（`Channel`）按底层实现分为两套完整体系：

- **JDK NIO 体系**：`NioEventLoopGroup` / `NioEventLoop`，配套 `NioServerSocketChannel`、`NioSocketChannel`。
- **Netty Native Epoll 体系**：`EpollEventLoopGroup` / `EpollEventLoop`，配套 `EpollServerSocketChannel`、`EpollSocketChannel`。

| 对比维度 | JDK NIO（`NioEventLoop` / `NioEventLoopGroup`） | Netty Native Epoll（`EpollEventLoop` / `EpollEventLoopGroup`） |
| :--- | :--- | :--- |
| **底层实现链路** | Netty → JDK NIO `Selector` → 操作系统多路复用（Linux 下为 `epoll`） | Netty → **JNI**（Java 本地接口）直调 Linux 原生 `epoll` |
| **平台兼容性** | **跨平台**（Windows / macOS / Linux 通用） | **仅限 Linux**（macOS / BSD 可用对应的 `KQueue`） |
| **触发模式** | Linux 下固定使用 **LT（水平触发）**，不支持切换 ET | 默认 **ET（边缘触发）**（可按需切回 LT），减少 `epoll_wait` 唤醒与系统调用 |
| **内存与 GC 开销** | 经 JVM 层 `SelectionKey`、`ByteBuffer` 视图封装，存在额外对象分配与 GC 压力 | 绕过 JDK NIO 包装，直接将堆外内存地址传给原生系统调用，**GC 开销更低** |
| **Linux 原生特性** | 受限于 JDK 标准 Socket API，多数 Linux 专属参数无法直接开启 | 原生支持 **`SO_REUSEPORT`**（多监听内核级负载均衡）、**`TCP_CORK`**（聚合小包）、**`TCP_QUICKACK`** 等参数 |
| **空轮询 Bug** | 受 JDK `Selector` 空轮询导致 CPU 100% 问题影响，需 Netty 计数重建兜底（见下文追问 1） | 绕开 JDK `Selector` 层，不受该 Bug 影响 |

- **工程选型建议**：日常跨平台开发（Windows / macOS）默认使用 `NioEventLoopGroup`；Linux 生产环境追求更低 GC 与极限吞吐时，优先引入 `netty-transport-native-epoll` 切换为 `EpollEventLoopGroup`。实际项目中常用 `Epoll.isAvailable()` 动态判断，实现 Linux 线上自动启用 Native Epoll、本地非 Linux 环境平滑回退到 JDK NIO（Netty 4.2 起也统一抽象为 `MultiThreadIoEventLoopGroup` + `NioIoHandler` / `EpollIoHandler`，自动切换写法见 [[501-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer 时间轮#工程实战：Epoll 自动切换与游戏实时连接必配参数|Epoll 自动切换实战]]）。

## 常见面试追问与坑点

- **追问 1：Java NIO 的“空轮询 Bug”是什么？Netty 怎么解决的？**
  - 在早期 Linux 内核与 JDK NIO 中，即使没有任何 fd 就绪，`Selector.select()` 也可能在未到超时时间时异常返回 `0`，导致 `while (true)` 死循环把单核 CPU 打满 100%（详见 [[502-Netty 线上常见故障排查实战（堆外泄漏、写队列 OOM 与 EventLoop 阻塞）#4. JDK NIO Epoll 空轮询 100% CPU Bug|空轮询排查与原理]]）。
  - **Netty 的解法**：在 `NioEventLoop` 中记录连续空轮询的次数，一旦超过阈值（默认 `SELECTOR_AUTO_REBUILD_THRESHOLD = 512`），就新建一个 `Selector`，把旧 `Selector` 上的所有 `Channel` 重新注册过去并关闭旧 `Selector`。
- **追问 2：什么是“伪异步 I/O”？它能解决高并发问题吗？**
  - 用线程池去包装 BIO（一个连接进来交给线程池处理），虽然避免了无限创建线程，但底层依然是阻塞读写的。遇到慢客户端（如弱网只连不发）或大量并发请求时，照样会耗尽线程池并堆积任务。
- **追问 3：Java 还有 AIO（NIO 2.0），为什么 Netty 4.x 彻底弃用了 AIO？**
  - **概念区别**：NIO 是**同步非阻塞**（内核通知“就绪”，应用线程自己去 `read()` 拷贝）；AIO 是**异步非阻塞**（内核自己读完并拷贝到缓冲区后，再回调通知应用）。
  - **弃用原因**：生产服务器几乎都运行在 Linux 上，而 Linux 早期缺乏类似 Windows IOCP 的成熟网络异步 I/O 机制，JDK 在 Linux 上底层实际仍靠 `epoll` + 线程池模拟异步回调，性能反而不如 `epoll`，还增加了回调与线程切换开销；Netty 直接通过 JNI 调用 Linux 原生 `epoll`（ET 模式）已足够高效且可控。
