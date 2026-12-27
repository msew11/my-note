---
domain: Netty
module: 内存管理与零拷贝
status: 已整理
interview: true
---

# 302-Netty 零拷贝实现机制（OS 层与 JVM 应用层全景）

“零拷贝（Zero-Copy）”并不是指数据在物理上完全不搬运，而是指**消灭 CPU 亲自去搬运字节的多余劳动**。Netty 在**操作系统层面**通过 `DirectByteBuf` 与 `FileRegion`（底层 `sendfile` + DMA）减少内核态与用户态之间的 CPU 拷贝及上下文切换；在**JVM 应用层**通过 `CompositeByteBuf`、`slice()`、`duplicate()`、`Unpooled.wrappedBuffer()` 等视图机制避免字节数组的合并与拆分拷贝。

> [!NOTE] 趣味冷知识：为什么叫“零拷贝”？
> 发送磁盘文件到网卡时，硬件 DMA 搬运依然存在，但传统方式必须靠 **CPU 亲自把数据从内核拷到用户态、再拷回内核**；而 `sendfile` 让数据直接在内核流向网卡，**CPU 亲自参与的拷贝次数降为 0 次**，“零拷贝（Zero-Copy）”因此得名。

![[302-OS零拷贝sendfile与Netty应用层零拷贝对比图.excalidraw.md]]

## 1. 操作系统层面的零拷贝

1. **`DirectByteBuf`（堆外直接内存）**：
   - 传统 JVM 堆内内存发送数据时，必须先从堆内拷贝到堆外（因为 GC 可能会移动堆内对象地址，OS 内核无法直接读取），再由内核发送到网卡。
   - Netty 默认使用 [[301-ByteBuf 结构设计、堆外内存与 PooledByteBufAllocator 内存池#2. 堆内存（`HeapByteBuf`）vs 堆外内存（`DirectByteBuf`）|DirectByteBuf]]，直接把数据放在堆外，省去了 **JVM 堆 → 堆外** 这一次 CPU 拷贝。
2. **`FileRegion`（基于 `sendfile` + DMA）**：
   - 在传输大文件（如游戏资源热更包）时，Netty 提供 `DefaultFileRegion`，底层调用 JDK `FileChannel.transferTo()`，即 Linux 的 `sendfile()` 系统调用。
   - 数据直接从 **磁盘 → 内核 PageCache → 网卡驱动缓冲区**（配合 DMA Gather Copy），**完全不经过用户态（JVM）**，CPU 拷贝次数降为 0，上下文切换也从 4 次降为 2 次。

## 2. Netty 应用层（JVM 内部）的零拷贝视图

1. **`CompositeByteBuf`（逻辑组合缓冲区）**：
   - **场景**：发送协议包时，通常需要将“协议头（Header）”和“协议体（Body）”合并。
   - **做法**：`CompositeByteBuf` 内部维护一个组件数组，在逻辑上将多个 `ByteBuf` 拼成一个整体对外提供统一读写接口，**物理上零拷贝**，省去 `System.arraycopy`。
2. **`slice()` 与 `duplicate()`（切片与共享视图）**：
   - **场景**：拆包时，需要从完整的 `ByteBuf` 中截取包头或包体。
   - `slice()` / `retainedSlice()` 会返回一个新的 `ByteBuf` 视图，拥有独立的 `readerIndex` 和 `writerIndex`，但**底层与原 `ByteBuf` 共享同一块内存区域**。
   - **防野指针铁律**：因为视图与原 `ByteBuf` 共享底层内存，若原 `ByteBuf` 引用计数归零释放，子视图就会变成野指针。**最佳实践是优先使用 `retainedSlice()`**，它会自动给底层引用计数 `+1`，用完后各自独立 `release()` 即可。
3. **`Unpooled.wrappedBuffer()`（轻量套壳）**：
   - 将一个或多个已有的 `byte[]`、`ByteBuffer` 直接包装成 Netty 的 `ByteBuf` 对象，同样不发生底层字节拷贝。
   - **本质就是“套壳”**：因为 Netty Pipeline 只认带读写指针（`readerIndex`）和引用计数（`refCnt`）的 `ByteBuf`，`wrappedBuffer` 只创建一个几十字节的轻量包装壳指向原内存；发完释放时拆掉的只是这层壳，底层原数据不受影响。

| 零拷贝技术 | 所属层面 | 解决的核心痛点 |
| :--- | :--- | :--- |
| **`DirectByteBuf`** | OS / JVM 边界 | 消除网络收发时 JVM 堆内与堆外之间的二次拷贝 |
| **`FileRegion` (`sendfile`)** | 操作系统内核 | 消除大文件传输时内核态与用户态的上下文切换与拷贝 |
| **`CompositeByteBuf` / `slice()` / `wrappedBuffer()`** | Netty 应用层 | 消除协议拼装（Header+Body）与拆包、广播时的字节数组拷贝 |

## 3. 工程实战：全服广播零拷贝与原地追加校验码

1. **全服/频道广播的零拷贝与 `ByteBuf` 防泄漏**
   - **架构背景**：网关内部通常用**进程内事件总线（Pub/Sub EventBus）**向订阅了同频道的成千上万个连接会话（Actor）群发广播消息，再由各会话通过 Netty `Channel` 写出。
   - **痛点（为什么不能逐连接编码，也不能直接群发 `ByteBuf`？）**：
     - 如果逐个连接重新序列化 Protobuf、算 CRC 并拷贝字节，CPU 和内存开销极大；
     - 如果只编成 1 个 `ByteBuf` 直接丢进 EventBus 群发，多个连接会踩踏同一个 `readerIndex`，且一旦遇到无人订阅、断线或消息进死信，极难精确控制引用计数（`refCnt`）释放时机，极易导致**堆外内存泄漏**。
   - **做法**：先编好 1 份协议包（协议头 + Protobuf + CRC）存为由 JVM GC 管理的不可变 `ByteString` 在 EventBus 与邮箱中共享（无需手动释放）；真正写入每个连接的 Netty 出站 Pipeline 时，才调用 `Unpooled.wrappedBuffer(payload.asReadOnlyByteBuffer())` 创建一个**带独立 `readerIndex` 和独立引用计数的零拷贝只读 `ByteBuf` 视图**，发完由 Netty 自动释放：
   ```kotlin
   class BroadcastPacket(private val payload: ByteString) {
       // 不拷贝底层字节，仅创建一个带独立 readerIndex 和引用计数的 ByteBuf 视图
       fun toReadOnlyByteBuf(): ByteBuf =
           Unpooled.wrappedBuffer(payload.asReadOnlyByteBuffer())
   }

   for (channel in onlineChannels) {
       channel.writeAndFlush(packet.toReadOnlyByteBuf())
   }
   ```
2. **出站原地追加校验码**
   - 在出站编码器向数据包末尾追加 2 字节 CRC 时，先检查当前 `ByteBuf` 非包装视图、非 `CompositeByteBuf` 且尾部有足够可写空间，满足条件即原地写入，省去新分配缓冲区和整包数组拷贝：
   ```kotlin
   if (msg.unwrap() == null && msg !is CompositeByteBuf && msg.writableBytes() >= 2) {
       msg.writeShort(crc)
       out.add(msg.retain())
   } else {
       val buf = ctx.alloc().buffer(msg.readableBytes() + 2)
       buf.writeBytes(msg).writeShort(crc)
       out.add(buf)
   }
   ```

## 常见面试追问与坑点

- **追问 1：为什么 `FileRegion` 这么快，却不能用在需要加密（SSL/TLS）或压缩的场景？**
  - 因为 `sendfile` 的数据根本不进入用户态（JVM），应用层无法对文件内容做任何修改（如 TLS 加密、Gzip 压缩）。遇到需要加密或压缩的传输，只能退回到用户态读取并处理。
- **追问 2：`mmap` 和 `sendfile` 有什么区别？Netty 用了哪个？**
  - `mmap`（内存映射，如消息队列顺序刷盘、索引文件）将内核缓冲区映射到用户空间，适合**小块数据随机读写**（仍需 1 次 CPU 拷贝）；`sendfile`（Netty `FileRegion`）适合**大文件顺序网络发送**，数据不进用户态。
