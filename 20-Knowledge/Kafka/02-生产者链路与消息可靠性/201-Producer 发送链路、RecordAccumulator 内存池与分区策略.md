---
domain: Kafka
module: 生产者链路与消息可靠性
status: 已整理
interview: true
---

# 201-Producer 发送链路、RecordAccumulator 内存池与分区策略

## 双线程发送全景：主线程与 Sender 线程

Kafka Producer 并不是每次调用 `send()` 就立刻发起一次网络请求，而是采用**主线程打包 + 后台 Sender 线程异步批量发送**的双线程架构，以此把零散的小消息合并成大批次，最大化吞吐量。

![[201-Producer双线程与RecordAccumulator发送链路图.excalidraw.md]]

1. **主线程（Main Thread）**：
   - **拦截器（Interceptor）**：可选扩展点，用于统一修改消息、注入链路追踪 Header 或统计发送指标。
   - **序列化器（Serializer）**：将 Key 和 Value 对象转换为字节数组（`byte[]`），必须与 Consumer 端的反序列化器严格匹配。
   - **分区器（Partitioner）**：计算这条消息的目标 Partition。
   - **写入 RecordAccumulator**：将消息追加到对应 Partition 的双端队列（`Deque<ProducerBatch>`）末尾。
2. **Sender 线程（I/O Thread）**：
   - 不断从 `RecordAccumulator` 中捞取满足发送条件的 `ProducerBatch`。
   - 将原本“按 Partition 组织”的队列数据，转换为“**按 Broker 节点组织**”的网络请求（因为一个 Broker 上往往托管了多个 Partition 的 Leader）。
   - 通过 Java NIO `Selector` 异步发送给对应 Broker，并将已发出但尚未收到响应的请求暂存在 `InFlightRequests`（默认每个连接最多 5 个未确认请求）中；收到 Broker 响应后触发用户回调并释放批次内存。

## RecordAccumulator 与 BufferPool 内存池

- **队列结构**：`RecordAccumulator` 内部维护了一个 `ConcurrentHashMap<TopicPartition, Deque<ProducerBatch>>`，默认总缓冲内存大小为 `32MB`（`buffer.memory`），单个批次默认上限为 `16KB`（`batch.size`）。
- **BufferPool 内存池复用**：如果每次创建 `ProducerBatch` 都向 JVM 申请新的 `byte[]`，高频发送下会引发剧烈的 Young GC。因此 Producer 内部实现了一个 `BufferPool`，**按 `batch.size` 大小池化复用 `ByteBuffer`**；只有超过 `batch.size` 的超大单条消息才会临时独立分配并在用完后直接丢弃。
- **触发发送的两个条件**（满足其一即由 Sender 捞走）：
  - **容量达标（`batch.size`）**：当前 `ProducerBatch` 大小达到阈值（默认 `16KB`）。
  - **时间达标（`linger.ms`）**：当前批次等待时间达到阈值（默认 `0ms`，即有消息就立刻发；生产环境常调为 `5~20ms`，用微小的延迟换取更高的批量压缩比与吞吐量）。

## 分区策略（Partitioner）

1. **指明 Partition**：直接发往指定的分区编号。
2. **未指明 Partition，但有 Key**：对 Key 做 `MurmurHash2` 哈希后对分区数取模（`hash(key) % numPartitions`），**保证相同 Key 的消息一定落入同一 Partition**（这是实现[[402-Kafka 线上典型故障排查实战（积压、重复、乱序与丢失）#消息乱序（Out-of-Order）|业务局部有序]]的前提）。
3. **既无 Partition 也无 Key**：
   - **黏性分区（Sticky Partitioning，Kafka 2.4+ 默认）**：随机选一个可用分区，**一直往这个分区追加，直到当前 Batch 攒满或超时发送**，再随机切换下一个分区。

## 关键设计取舍：旧版轮询 vs 黏性分区

| 维度 | 旧版轮询（Round-Robin） | 黏性分区（Sticky Partitioning） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **无 Key 消息分发** | 依次发往 0, 1, 2... 分区 | 黏住同一分区直到 Batch 满再切换 | 旧版轮询会把连续到达的小消息打散到不同分区，导致每个 Batch 都凑不满（产生大量小包请求），吞吐低且延迟高；黏性分区能快速凑满一个 Batch，显著提升批量效率。 |

## 常见面试追问与坑点

- **`RecordAccumulator` 满了会怎么样？**
  - 主线程调用 `send()` 会被阻塞，最多等待 `max.block.ms`（默认 60 秒）；若 60 秒后仍无可用内存，则抛出 `TimeoutException`。
- **为什么 `send()` 看起来是异步方法，有时却会阻塞主线程？**
  - 常见有两种阻塞场景：① 首次发送时拉取集群元数据（`Metadata`）阻塞；② `RecordAccumulator` 缓冲区已满（生产速率远高于 Sender 发送速率）。
