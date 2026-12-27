---
domain: Netty
module: 总览
status: 已整理
interview: true
---

# 00-Netty 知识体系总览

> [!INFO] 学习路线与阅读主线
> 建议按照 **I/O 模型与底层基础（10x） → Reactor 线程模型与事件流水线（20x） → 内存管理与零拷贝（30x） → 协议设计与长连接通信（40x） → 高性能组件与线上调优（50x）** 逐层推进：先理解 `epoll` 如何用单线程接住海量连接，再掌握主从 Reactor 与 Pipeline 如何把事件无锁串行化，接着深入 `ByteBuf` 内存池与零拷贝如何压榨吞吐，最后落地到粘包拆包、心跳重连与线上 OOM/阻塞排查。

## 全局知识脉络图

![[00-Netty 知识体系脉络图.excalidraw.md]]

## 跨模块核心因果线（读通这 4 条线就串起了全库）

1. **高并发接入与无锁调度线**：海量长连接下，BIO 一连接一线程会被内存和上下文切换拖垮，必须由 [[101-Java BIO、NIO 与 Linux epoll 多路复用原理（LT 与 ET）#`epoll` 的核心突破：红黑树 + 就绪链表|Linux epoll 多路复用]] 通过回调把活跃连接筛出来；在此之上，Netty 用 [[201-Netty 主从 Reactor 线程模型与 EventLoop 单线程无锁化#1. 主从 Reactor 在 Netty 中的落地|主从 Reactor 模型]] 将 `accept` 与 `read/write` 解耦，并让每个 `Channel` 终身绑定唯一 `EventLoop` 实现无锁串行；所有网络事件则沿着 [[202-Channel、Pipeline 与 ChannelHandler 责任链传播机制#1. Head/Tail 双向链表与事件传播方向|Pipeline 双向责任链]] 依次流经编解码与业务入口。
2. **内存池化与零拷贝吞吐线**：高频收发小包如果每次都在堆内分配或频繁向 OS 申请堆外内存，会引发严重 GC 停顿或系统调用开销，因此 Netty 设计了 [[301-ByteBuf 结构设计、堆外内存与 PooledByteBufAllocator 内存池#4. `PooledByteBufAllocator` 分级内存池（jemalloc 思想）|PooledByteBufAllocator 分级内存池]] 配合引用计数管理 `DirectByteBuf`；同时在 OS 层通过 `DirectByteBuf` / `FileRegion`（`sendfile`）、在应用层通过 `CompositeByteBuf` / `slice()` / `wrappedBuffer()` 实现 [[302-Netty 零拷贝实现机制（OS 层与 JVM 应用层全景）#2. Netty 应用层（JVM 内部）的零拷贝视图|全链路零拷贝]]，把广播与大文件传输的 CPU 拷贝降到最低。
3. **字节流定界与长连接保活线**：TCP 本质是无边界字节流，受 MSS、Nagle 和滑动窗口影响必然出现粘包拆包，必须依赖 [[401-TCP 粘包拆包根因与自定义协议编解码（Protobuf 实战）#2. Netty 四种内置拆包器与 `LengthFieldBasedFrameDecoder`|LengthFieldBasedFrameDecoder]] 配合自定义协议头 + Protobuf 切分帧边界；而长连接在弱网下极易出现“半开假死”，不能指望 2 小时的 TCP KeepAlive，必须由 [[402-长连接心跳检测（IdleStateHandler）、弱网断线重连与状态恢复#2. `IdleStateHandler` 底层定时检测机制|IdleStateHandler]] 做秒级读写空闲检测，并配合客户端指数退避重连与服务端状态补发完成自愈。
4. **极致组件与线上稳定性线**：为了把单核性能榨干，Netty 用 [[501-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer 时间轮#1. `FastThreadLocal` 固定数组下标直查|FastThreadLocal]] 替代 JDK `ThreadLocal` 的开放寻址，用 [[501-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer 时间轮#2. `HashedWheelTimer` 时间轮原理与精度权衡|HashedWheelTimer]] $O(1)$ 调度海量定时任务；而生产环境一旦忘记 `release()`、忽视 `isWritable()` 高低水位线或把阻塞 I/O 写进 `EventLoop`，就会触发 [[502-Netty 线上常见故障排查实战（堆外泄漏、写队列 OOM 与 EventLoop 阻塞）#1. 堆外内存泄漏（DirectMemory OOM）排查|堆外内存泄漏、写队列 OOM 与 EventLoop 阻塞]] 等典型线上故障。

---

## 01-IO 模型与底层基础
- [[101-Java BIO、NIO 与 Linux epoll 多路复用原理（LT 与 ET）]]

## 02-Reactor 线程模型与事件流水线
- [[201-Netty 主从 Reactor 线程模型与 EventLoop 单线程无锁化]]
- [[202-Channel、Pipeline 与 ChannelHandler 责任链传播机制]]

## 03-内存管理与零拷贝
- [[301-ByteBuf 结构设计、堆外内存与 PooledByteBufAllocator 内存池]]
- [[302-Netty 零拷贝实现机制（OS 层与 JVM 应用层全景）]]

## 04-协议设计与长连接通信
- [[401-TCP 粘包拆包根因与自定义协议编解码（Protobuf 实战）]]
- [[402-长连接心跳检测（IdleStateHandler）、弱网断线重连与状态恢复]]

## 05-高性能组件与线上调优
- [[501-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer 时间轮]]
- [[502-Netty 线上常见故障排查实战（堆外泄漏、写队列 OOM 与 EventLoop 阻塞）]]
