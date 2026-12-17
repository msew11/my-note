---
domain: Kafka
module: 消费者与Rebalance
status: 已整理
interview: true
---

# 09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）

## 一句话讲清楚
Offset 是消费者在分区中**消费进度的书签**，提交时机决定了系统是“可能丢消息（At-most-once）”、“可能重复消费（At-least-once）”还是“精确一次（Exactly-once）”。

## 核心原理与底层机制

### 1. Offset 的存储与提交方式
- **存储位置**：现代 Kafka 将所有消费组的 Offset 统一保存在内部主题 **`__consumer_offsets`** 中（采用 `Compact` 日志压缩策略，只保留每个 `<Group, Topic, Partition>` 的最新位点）。
- **自动提交（`enable.auto.commit=true`，默认）**：
  - 后台每隔 `auto.commit.interval.ms`（默认 5 秒）自动提交一次**上一次 `poll()` 拉取到的最大 Offset**。
  - **隐患**：如果拉取后还没处理完就触发了 5 秒自动提交，随后进程崩溃，**消息就丢了**；如果处理完了但还没到 5 秒就崩溃，重启后会**重复消费**。
- **手动提交（`enable.auto.commit=false`，生产推荐）**：
  - **同步提交（`commitSync()`）**：阻塞等待 Broker 确认，失败会自动重试，可靠性高但吞吐略低。
  - **异步提交（`commitAsync()`）**：不阻塞主线程，吞吐高，但失败**不会自动重试**（因为重试可能把后面更大的 Offset 覆盖成旧的）。
  - **最佳实践**：日常循环中用 `commitAsync()` 保证吞吐，在 `finally` 块或 Rebalance 监听器（`onPartitionsRevoked`）中用 `commitSync()` 兜底。

### 2. 三种消息投递语义
1. **At-most-once（最多一次）**：先提交 Offset，再处理业务。业务处理失败也不会重放，**可能丢数据，绝不重复**。
2. **At-least-once（至少一次，最常用）**：先处理业务，再手动提交 Offset。若处理完还没来得及提交就崩溃，重启后会重放，**绝不丢数据，但可能重复**（需配合业务幂等）。
3. **Exactly-once（精确一次）**：
   - **Kafka 内部流式处理（Read-Process-Write）**：通过 **[[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）|Producer 幂等性 + 事务]]**，将“发送目标消息”和“提交消费 Offset（`sendOffsetsToTransaction`）”绑定在同一个 Kafka 事务中，实现端到端精确一次。
   - **Kafka 到外部系统（如 MySQL/Redis）**：Kafka 自身无法跨系统做 2PC，通常采用 **“At-least-once + 下游幂等（如唯一索引/Redis 去重）”** 或 **“将 Offset 和业务数据写入同一个数据库事务”** 来实现等效的 Exactly-once。

## 关键设计取舍与对比

| 提交方式 | 吞吐量 | 可靠性 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **自动提交** | 高 | 低（易丢/易重） | 非核心日志、允许丢失或重复的监控数据。 |
| **手动同步 `commitSync`** | 中 | 高 | 对数据一致性要求高、单批耗时可控的场景。 |
| **异步 + 兜底同步** | **极高** | **高** | 高吞吐且要求不丢不漏的通用生产场景。 |

## 常见面试追问与坑点
- **`auto.offset.reset` 参数什么时候会生效？**
  - 只有在 `__consumer_offsets` 中**找不到该消费组的历史位点**（如新消费组上线、或位点过期被清理），或者**当前位点在服务端已越界（如数据已被删除）**时才生效。`latest`（从最新开始，默认）会跳过历史数据，`earliest`（从头开始）会消费保留期内的全部数据。
- **如果我想只提交某几条消息的 Offset，而不是整批提交，可以吗？**
  - **可以**。`commitSync(Map<TopicPartition, OffsetAndMetadata>)` 允许传入精确的 Offset（注意：提交的 Offset 值应该是 **下一条待消费消息的 Offset**，即 `当前消息Offset + 1`）。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[03-Kafka 日志存储结构与索引机制（Segment、稀疏索引与日志清理）]]
- [[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）]]
- [[11-Kafka 常见线上问题排查（消息积压、重复消费、消息乱序与数据丢失）]]
