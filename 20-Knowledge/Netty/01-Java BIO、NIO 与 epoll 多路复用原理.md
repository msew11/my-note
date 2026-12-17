---
domain: Netty
module: I/O 模型与底层基础
status: 已整理
interview: true
---

# Java BIO、NIO 与 epoll 多路复用原理

## 一句话讲清楚
I/O 多路复用的本质是**用一条线程同时监听成千上万个 Socket 连接的事件（可读、可写、新连接）**，内核只在连接真正就绪时通知应用，从而彻底摆脱 BIO“一个连接一条线程”的资源浪费与上下文切换开销。

## 核心原理与底层机制

### 1. Java BIO 与 NIO 的演进
- **BIO（Blocking I/O）**：每个客户端连接都需要一个独立线程阻塞在 `read()` / `accept()` 上。连接数上万时，线程栈内存（默认 1MB/线程）和 CPU 上下文切换会直接拖垮服务器。
- **NIO（Non-blocking I/O）**：由三大核心组件构成：
  - **Channel（通道）**：双向通道（既可读也可写），支持非阻塞模式（`configureBlocking(false)`）。
  - **Buffer（缓冲区）**：数据读写的中转站，底层通过 `position`、`limit`、`capacity` 三个指针控制读写切换（`flip()`）。
  - **Selector（多路复用器）**：单线程轮询注册在其上的所有 Channel，只返回**就绪（Ready）**的事件集合。

### 2. 操作系统多路复用：`select` / `poll` / `epoll`
Java NIO 的 `Selector` 在 Linux 底层默认基于 `epoll` 实现：
1. **`select` / `poll` 的痛点**：
   - 每次调用都需要把**全量 fd（文件描述符）集合**从用户态拷贝到内核态；
   - 内核需要 $O(N)$ 遍历所有 fd 检查是否就绪，连接数越多性能越差（`select` 还有默认 1024 个 fd 的上限）。
2. **`epoll` 的核心突破（$O(1)$ 就绪通知）**：
   - **`epoll_create`**：在内核中创建一个 epoll 实例，包含一棵**红黑树**（存放所有注册的 fd）和一个**就绪链表（rdlist）**。
   - **`epoll_ctl`**：向红黑树增删改 fd，并向内核网卡驱动注册回调函数。当网卡收到数据时，回调自动把对应 fd 挂入就绪链表，**无需轮询**。
   - **`epoll_wait`**：只需检查就绪链表是否为空，将就绪的 fd 拷贝到用户态即可。

### 3. epoll 的两种触发模式：LT vs ET
- **LT（Level-Triggered，水平触发，默认）**：只要缓冲区还有数据未读完，每次调用 `epoll_wait` 都会持续通知。容错率高，不易漏读。
- **ET（Edge-Triggered，边缘触发）**：仅在状态发生变化（如缓冲区从无数据变为有数据）时通知一次。要求应用层必须配合**非阻塞 I/O + 循环读直到 `EAGAIN`**，否则会丢数据。
- **Netty 的选择**：JDK NIO 的 `Selector` 默认使用 **LT 模式**；而 Netty 自研的 `EpollEventLoopGroup`（基于 JNI 直接调用 Linux `epoll`）则使用了 **ET 模式**，减少了 `epoll_wait` 的系统调用次数，进一步压榨极限吞吐。

## 关键设计取舍与对比

| 维度 | BIO | `select` / `poll` | `epoll` |
| :--- | :--- | :--- | :--- |
| **线程模型** | 1 连接 : 1 线程 | 1 线程 : N 连接 | 1 线程 : N 连接 |
| **内核拷贝** | 无 | 每次全量拷贝 fd 集合 | `epoll_ctl` 增量注册 |
| **就绪查找复杂度** | 阻塞等待 | $O(N)$ 线性扫描 | $O(1)$ 就绪链表回调 |
| **连接数上限** | 受限于内存与线程数 | `select` 默认 1024；`poll` 无硬限制 | 仅受限于系统最大 fd 数 |

- **为什么高并发游戏服务器必须用 NIO / epoll？**
  游戏长连接（如万人同服网关）的特点是**连接数极大，但同一时刻真正发包的活跃连接只占少数**。如果用 BIO，大量空闲连接会白白占用成千上万个线程；而 `epoll` 的就绪链表机制只处理活跃连接，CPU 利用率几乎与总连接数无关。

## 常见面试追问与坑点
- **追问 1：Java NIO 的“空轮询 Bug”是什么？Netty 怎么解决的？**
  - 在早期 Linux 内核与 JDK NIO 中，即使没有任何 fd 就绪，`Selector.select()` 也可能异常返回 0，导致 `while (true)` 死循环把 CPU 打满 100%。
  - **Netty 的解法**：记录连续空轮询的次数，一旦超过阈值（默认 `SELECTOR_AUTO_REBUILD_THRESHOLD = 512`），就新建一个 `Selector`，把旧 `Selector` 上的所有 Channel 重新注册过去并关闭旧 `Selector`。
- **追问 2：什么是“伪异步 I/O”？**
  - 用线程池去包装 BIO（一个连接进来交给线程池处理），虽然避免了无限创建线程，但底层依然是阻塞读写的，遇到慢客户端（如弱网只连不发）照样会耗尽线程池。
- **追问 3：Java 还有 AIO（NIO 2.0），为什么 Netty 不用 AIO？**
  - **概念区别**：NIO 是**同步非阻塞**（内核通知“就绪”，应用线程自己去 `read()` 拷贝）；AIO 是**异步非阻塞**（内核自己读完并拷贝到缓冲区后，再回调通知应用）。
  - **Netty 弃用 AIO 的原因**：Netty 早期曾尝试支持 AIO，但在 4.x 中彻底移除。核心原因是服务器几乎都跑在 Linux 上，而 Linux 早期对网络 AIO 的内核支持不完善（JDK 在 Linux 上甚至是用线程池模拟的），性能不如 `epoll`，反而多了回调与线程切换开销；Netty 直接通过 JNI 调用 Linux 原生 `epoll`（ET 模式）已足够高效且可控。

## 相关笔记
- [[00-Netty 知识体系总览]]
- [[02-Netty Reactor 线程模型（EventLoopGroup 与单线程无锁化）]]
