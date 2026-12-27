---
domain: Kafka
module: 核心架构与存储引擎
status: 已整理
interview: true
---

# 102-Kafka 为什么这么快（顺序写、PageCache、零拷贝与批量压缩）

## 吞吐量密码：把磁盘当内存用，把 CPU 省到极致

传统认知里“磁盘慢、内存快”，但 Kafka 却能用普通机械硬盘或 SSD 跑出百万级 TPS。核心秘密在于两件事：**把随机磁盘 I/O 变成顺序追加写 + 操作系统页缓存（PageCache）**，以及**用 `sendfile` 零拷贝与端到端批量压缩减少 CPU 和内存的无效搬运**。

> [!NOTE] 趣味冷知识
> Kafka 的作者 Jay Kreps 之所以将这套系统命名为 **Kafka**，是因为他非常喜欢捷克作家弗兰茨·卡夫卡（Franz Kafka），而且他认为“一个为写入而优化的系统，用一位作家的名字来命名再合适不过”。

![[102-PageCache与sendfile零拷贝数据通路对比图.excalidraw.md]]

## 磁盘顺序写与 PageCache 页缓存

1. **磁盘顺序写（Sequential I/O）**：
   - 机械硬盘最耗时的是磁头寻道和盘片旋转等待；一旦省去寻道，**磁盘顺序写的速度可以接近甚至超过内存随机写**。SSD 同样在顺序写场景下能大幅减少擦写放大。
   - Kafka 每个 Partition 在物理上是一个只允许**尾部追加（Append-Only）**的日志文件（[[103-日志存储结构、稀疏索引与清理压缩机制（Segment 与 Compaction）|Segment]]），所有新消息直接追加到文件末尾，彻底杜绝随机写。
2. **直接拥抱操作系统 PageCache**：
   - Kafka **没有在 JVM 堆内存中自己维护一套消息缓存**，而是直接把数据写入操作系统的 **PageCache**：
     - **写入极快**：Producer 发来的数据写入 PageCache 即返回，操作系统在后台异步刷盘（`flush`）。
     - **读取命中内存**：Consumer 消费最新消息时，数据大概率仍在 PageCache 中，直接走内存命中，根本不触发磁盘读。
     - **避开 JVM GC 噩梦**：若把海量消息缓存在 JVM 堆内，会频繁触发 Full GC 导致长时间 STW 卡顿；交给 OS 管理后，即便 Kafka 进程重启，PageCache 中的热数据依然保留。

## sendfile 零拷贝数据通路

当 Consumer 从 Broker 拉取数据时，传统网络服务与 Kafka 的数据通路存在本质差异：

- **传统 `read()` + `write()` 路径（4 次上下文切换 + 4 次数据拷贝）**：
  磁盘 → 内核缓冲区（DMA 拷贝）→ 用户空间缓冲区（CPU 拷贝）→ Socket 缓冲区（CPU 拷贝）→ 网卡（DMA 拷贝）。
- **Kafka `sendfile()` 零拷贝路径（2 次上下文切换 + 2 次 DMA 拷贝）**：
  在网卡支持 SG-DMA（Scatter-Gather DMA）的前提下，数据从磁盘经 DMA 拷贝进入内核 PageCache 后，**不再经过用户态（JVM）**，而是直接将 PageCache 的描述符（内存地址与长度）传递给网卡驱动，由网卡直接从 PageCache 通过 DMA 拷贝发送出去。整个过程**零次 CPU 拷贝**，且用户态/内核态切换减半。

## 端到端批量处理与压缩

- **批量发送（Batching）**：Producer 端通过[[201-Producer 发送链路、RecordAccumulator 内存池与分区策略#RecordAccumulator 与 BufferPool 内存池|RecordAccumulator]] 将多条消息攒成一个 `ProducerBatch` 再一次性发往 Broker，把无数次小包网络 RTT 合并为一次大包传输。
- **端到端压缩（Compression）**：Producer 端将整个 Batch 压缩（支持 `LZ4`、`Snappy`、`Zstd`、`Gzip`），Broker **原封不动地以压缩格式落盘并传输给 Consumer**，直到 Consumer 端才解压。用极少的 CPU 算力换取了成倍的网络带宽与磁盘空间节省。

## 为什么不依赖 JVM 堆内缓存与同步 fsync

| 设计点 | 传统中间件做法 | Kafka 的选择 | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **缓存管理** | 应用层（JVM 堆内）自建缓存 | 依赖 OS PageCache | 避免 JVM 堆膨胀引发的 GC 停顿；同时直接复用 OS 成熟的预读（Read-ahead）与脏页回写调度。 |
| **数据传输** | `read()` + `write()` | `sendfile()` 零拷贝 | 消息队列在消费端往往只是“原样转发”字节流，不需要在应用层修改内容，完全没必要拷贝到用户态。 |
| **刷盘策略** | 每条消息同步 `fsync` | 异步依赖 OS 刷盘 + 多副本容灾 | 同步 `fsync` 会把磁盘 IOPS 打成瓶颈；Kafka 选择用[[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）|多副本 + ISR + ACK]] 在集群层面保证数据不丢，而不是单机死磕同步刷盘。 |

## 常见面试追问与坑点

- **Kafka 开启 SSL/TLS 加密后，零拷贝还能生效吗？**
  - **不能**。一旦开启 SSL/TLS，Broker 必须在用户态对数据进行加解密处理，数据无法绕过 JVM 用户空间直接从 PageCache 发往网卡，此时 `sendfile` 会退化为普通的用户态拷贝路径。
- **既然依赖 PageCache 异步刷盘，机器突然断电会丢数据吗？**
  - 单机确实可能丢失尚未刷盘的 PageCache 脏页。但生产环境依靠 **`replication.factor >= 3` + `acks=all` + `min.insync.replicas >= 2`**，确保每条消息至少写入多个物理节点的 PageCache 才返回成功，单台机器断电不会导致数据丢失。
