---
domain: Kafka
module: 生产者与可靠性
status: 已整理
interview: true
---

# 04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）

## 一句话讲清楚
Kafka Producer 采用**主线程打包 + 后台 Sender 线程异步批量发送**的双线程架构：主线程负责拦截、序列化、算分区并写入内存缓冲池，Sender 线程负责把攒好的批次发往对应 Broker。

## 核心原理与底层机制

### 1. 发送全流程（双线程架构）
1. **主线程（Main Thread）**：
   - **拦截器（Interceptor）**：可选，用于统一修改消息、统计指标或注入链路追踪信息。
   - **序列化器（Serializer）**：将 Key 和 Value 对象序列化为字节数组（`byte[]`），必须与 Consumer 端的反序列化器匹配。
   - **分区器（Partitioner）**：计算这条消息应该发往哪个 Partition。
   - **写入 RecordAccumulator（消息累加器）**：把消息追加到对应 Partition 的双端队列（`Deque<ProducerBatch>`）中。
2. **Sender 线程（I/O Thread）**：
   - 从 `RecordAccumulator` 中捞取满足发送条件（`batch.size` 攒满或 `linger.ms` 超时）的 `ProducerBatch`。
   - 将原本“按 Partition 组织”的数据转换为“**按 Broker 节点组织**”的请求（因为一个 Broker 上可能托管了多个 Partition 的 Leader）。
   - 通过 `Selector`（Java NIO）异步发送给 Broker，并将尚未收到响应的请求暂存在 `InFlightRequests`（默认每个连接最多 5 个未确认请求）中，收到响应后触发回调并释放内存。

### 2. 分区策略（Partitioner）
1. **指明 Partition**：直接发往指定的分区。
2. **未指明 Partition，但有 Key**：对 Key 做 `MurmurHash2` 哈希后对分区数取模（`hash(key) % numPartitions`），**保证相同 Key 的消息一定落入同一 Partition**（局部有序的基础）。
3. **既无 Partition 也无 Key**：
   - **Sticky Partitioning（黏性分区，Kafka 2.4+ 默认）**：随机选一个可用分区，**一直往这个分区发，直到该 Batch 攒满或超时**，再随机切换下一个分区。

### 3. RecordAccumulator（消息累加器）与内存池
- **结构**：内部维护一个 `ConcurrentHashMap<TopicPartition, Deque<ProducerBatch>>`，默认总缓冲区大小 `32MB`（`buffer.memory`），单个批次默认 `16KB`（`batch.size`）。
- **BufferPool 内存池**：为了避免频繁创建和销毁 `ProducerBatch` 触发 JVM GC，Producer 内部实现了一个内存池，按 `batch.size` 大小复用 `ByteBuffer`。
- **触发发送的两个条件**（满足其一即发送）：
  - `batch.size`：当前批次大小达到阈值（默认 16KB）。
  - `linger.ms`：当前批次等待时间达到阈值（默认 0ms，即有消息就发；生产环境常设为 `5~20ms` 以换取更高吞吐）。

## 关键设计取舍与对比

| 设计点 | 旧版轮询（Round-Robin） | 新版黏性分区（Sticky Partitioning） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **无 Key 消息的分发** | 依次发往 0, 1, 2... 分区 | 黏住一个分区直到 Batch 满再切换 | 旧版轮询会把连续的消息打散到不同分区，导致每个 Batch 都凑不满（产生大量小包请求），吞吐量低且延迟高；黏性分区能快速凑满一个 Batch，显著提升批量发送效率。 |

## 常见面试追问与坑点
- **`RecordAccumulator` 满了会怎么样？**
  - 主线程调用 `send()` 会阻塞，最多等待 `max.block.ms`（默认 60 秒）；如果 60 秒后仍无可用内存，则抛出 `TimeoutException`。
- **为什么 `send()` 看起来是异步的，有时却会阻塞？**
  - 两种情况会阻塞主线程：① 首次拉取集群元数据（`Metadata`）超时；② `RecordAccumulator` 缓冲区已满（发送速率远低于生产速率）。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[02-Kafka 为什么这么快（顺序写、零拷贝、PageCache 与批量压缩）]]
- [[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）]]
- [[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）]]
