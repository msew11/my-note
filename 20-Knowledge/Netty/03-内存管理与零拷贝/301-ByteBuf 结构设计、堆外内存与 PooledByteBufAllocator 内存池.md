---
domain: Netty
module: 内存管理与零拷贝
status: 已整理
interview: true
---

# 301-ByteBuf 结构设计、堆外内存与 PooledByteBufAllocator 内存池

高并发网关每秒要收发数十万个数据包，如果沿用 JDK 原生的 `ByteBuffer`，不仅读写切换需要频繁调用 `flip()`，每次 `new` 缓冲区还会带来巨大的 GC 停顿或系统调用开销。Netty 用 `ByteBuf` 重构了缓冲区模型：通过**读写双指针分离**提升易用性，通过**引用计数**精确控制堆外内存生命周期，并通过借鉴 `jemalloc` 的 **`PooledByteBufAllocator` 内存池**将高频小包分配的开销降到极低。

## 1. `ByteBuf` 读写指针三段区设计

![[301-ByteBuf三段指针与内存池分级分配结构图.excalidraw.md]]

`ByteBuf` 内部维护 `readerIndex` 和 `writerIndex` 两个独立指针，将底层字节数组划分为三个区域：
- **`0 ~ readerIndex`**：**已读区域（可丢弃字节）**，调用 `discardReadBytes()` 可将其回收并前移未读数据。
- **`readerIndex ~ writerIndex`**：**可读区域（实际有效数据）**，读取操作只推进 `readerIndex`。
- **`writerIndex ~ capacity`**：**可写区域**，写入操作只推进 `writerIndex`，写满后触发自动扩容（最大不超过 `maxCapacity`）。

| 维度 | JDK `ByteBuffer` | Netty `ByteBuf` |
| :--- | :--- | :--- |
| **指针设计** | 单指针 `position`，读写切换必须调用 `flip()` | `readerIndex` + `writerIndex` 双指针，互不干扰 |
| **容量扩展** | 固定大小，越界直接抛 `BufferOverflowException` | 支持动态自动扩容 |
| **内存池化** | 无原生池化支持 | 内置 `PooledByteBufAllocator`，支持堆内/堆外池化 |

## 2. 堆内存（`HeapByteBuf`）vs 堆外内存（`DirectByteBuf`）

- **`HeapByteBuf`**：分配在 JVM 堆内，受 GC 管理，分配/回收快；但**网络发送时必须先拷贝一份到堆外内存**（因为 GC 可能移动堆内对象地址，OS 内核无法直接读取），多了一次内存拷贝。
- **`DirectByteBuf`（Netty 默认）**：分配在操作系统直接内存（Off-Heap），**网络 I/O 时无需二次拷贝（[[302-Netty 零拷贝实现机制（OS 层与 JVM 应用层全景）#1. 操作系统层面的零拷贝|OS 层零拷贝]]）**，且不占用 JVM 堆空间，大幅降低 GC 停顿；但向 OS 申请和释放堆外内存的系统调用成本较高，因此必须配合**内存池**使用。

## 3. 引用计数（`ReferenceCounted`）与 4 级泄漏检测

由于 `DirectByteBuf` 不受 JVM GC 直接管理，Netty 采用**引用计数**机制精确控制释放时机：
- 新创建的 `ByteBuf` 引用计数（`refCnt`）为 `1`；每次 `retain()` 加 1，每次 `release()` 减 1；归零时归还给内存池或调用 `Unsafe.freeMemory()` 释放。
- **防泄漏兜底（`ResourceLeakDetector`）**：通过弱引用（`WeakReference`）+ 引用队列（`ReferenceQueue`）追踪“对象已被 GC 回收但 `refCnt` 仍大于 0”的泄漏 `ByteBuf`，提供 4 个检测级别：
  1. `DISABLED`：关闭检测，零开销。
  2. `SIMPLE`（**默认**）：约 1% 采样率，报告泄漏发生但无调用栈。
  3. `ADVANCED`：约 1% 采样率，额外记录最近访问的调用栈，线上排查利器。
  4. `PARANOID`：100% 全量采样并记录每次访问栈，仅用于压测或本地复现（详见 [[502-Netty 线上常见故障排查实战（堆外泄漏、写队列 OOM 与 EventLoop 阻塞）#1. 堆外内存泄漏（DirectMemory OOM）排查|堆外泄漏排查实战]]）。

## 4. `PooledByteBufAllocator` 分级内存池（jemalloc 思想）

为了避免频繁向 OS 申请/释放堆外内存，Netty 4.x 引入了分级内存池架构：
1. **`PoolArena`**：为了减少多线程竞争，Netty 创建多个 `PoolArena`（默认 `CPU 核心数 * 2`），每个 `EventLoop` 线程通过 [[501-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer 时间轮#1. `FastThreadLocal` 固定数组下标直查|FastThreadLocal]] 绑定一个固定的 `Arena`，实现线程局部无锁化。
2. **`PoolChunk`（默认 4MB / 早期 16MB）**：向 OS 申请内存的基本大块。内部按**完全二叉树**管理 2048 个 `Page`（每页 8KB），通过伙伴算法（Buddy Allocation）合并与拆分中等大小内存。
3. **`PoolSubpage`（< 8KB）**：游戏服务器绝大多数协议包都在几百字节以内。Netty 将一个 8KB 的 `Page` 切分成更小的固定大小块（如 16B、32B、64B...），用 `long[] bitmap` 位图记录哪些小块已被占用，实现极速分配。
4. **`PoolThreadCache`（线程本地缓存）**：线程释放的内存优先放回自己的本地缓存队列，下次自己分配时直接无锁复用；只有缓存满了才归还给公共 `Arena`，进一步消灭锁竞争。

## 常见面试追问与坑点

- **追问 1：在业务 Handler 中忘了调用 `ReferenceCountUtil.release(msg)` 会怎样？**
  - 如果该 Handler 继承自 `SimpleChannelInboundHandler`，Netty 会在 `channelRead0()` 执行完后**自动帮你释放**；
  - 如果继承自 `ChannelInboundHandlerAdapter` 且没有把 `msg` 传递给下一个 Handler（`ctx.fireChannelRead(msg)`），又没有手动 `release()`，就会导致**堆外内存泄漏（OOM: Direct buffer memory）**。
- **追问 2：为什么 Netty 默认优先使用池化堆外内存（`PooledDirectByteBuf`）？**
  - 游戏服务器每秒可能收发数十万个小数据包。如果每次都 `new` 堆外内存，OS 系统调用开销巨大；如果用堆内内存，GC 停顿（STW）会导致游戏卡顿。**“池化 + 堆外内存”**完美兼顾了零拷贝发送与低 GC 停顿。
