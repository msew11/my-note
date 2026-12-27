---
domain: Kafka
module: 消费者组与投递语义
status: 已整理
interview: true
---

# 303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）

## Offset 的存储与提交方式

Offset 是消费者在分区中**消费进度的书签**。现代 Kafka 将所有消费组的 Offset 统一保存在内部主题 **`__consumer_offsets`** 中（采用 `Compact` [[103-日志存储结构、稀疏索引与清理压缩机制（Segment 与 Compaction）#日志清理（Delete）与压实（Log Compaction）|日志压缩策略]]，只保留每个 `<Group, Topic, Partition>` 的最新位点）。

![[303-Offset提交时机与三种消息投递语义边界图.excalidraw.md]]

## 手动提交策略与最佳实践

- **自动提交（`enable.auto.commit=true`，默认）**：
  - 后台每隔 `auto.commit.interval.ms`（默认 5 秒）自动提交一次**上一次 `poll()` 拉取到的最大 Offset**。
  - **隐患**：若拉取后还没处理完就触发了 5 秒自动提交，随后进程崩溃，**消息直接丢失**；若处理完了但未到 5 秒就崩溃，重启后会**重复消费**。
- **手动提交（`enable.auto.commit=false`，生产推荐）**：
  - **同步提交（`commitSync()`）**：阻塞等待 Broker 确认，失败会自动重试，可靠性高但吞吐略低。
  - **异步提交（`commitAsync()`）**：不阻塞主线程，吞吐高，但失败**不会自动重试**（因为重试可能把后面更大的 Offset 覆盖成旧的）。
  - **生产最佳实践**：日常循环中用 `commitAsync()` 保证高吞吐，在 `finally` 块或 Rebalance 监听器（`onPartitionsRevoked`）中用 `commitSync()` 兜底。

## 三种消息投递语义边界

1. **At-most-once（最多一次）**：先提交 Offset，再处理业务。业务处理失败也不会重放，**可能丢数据，绝不重复**。
2. **At-least-once（至少一次，最常用）**：先处理业务，再手动提交 Offset。若处理完还没来得及提交就崩溃，重启后会重放，**绝不丢数据，但可能重复**（需配合业务幂等）。
3. **Exactly-once（精确一次）**：每条消息不多不少精确处理一次。

## 端到端 Exactly-once 实现路径

| 场景 | 实现路径 | 核心机制 |
| :--- | :--- | :--- |
| **Kafka → Kafka（流计算 Read-Process-Write）** | **[[203-幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）#跨分区事务与两阶段提交（2PC）|Producer 事务]] + `read_committed`** | 通过 `sendOffsetsToTransaction()` 将“发送目标消息”与“提交消费 Offset”绑定在同一个 Kafka 事务中，实现原子提交。 |
| **Kafka → 外部系统（如 MySQL / Redis）** | **At-least-once + 下游幂等** | Kafka 无法跨外部系统做 2PC，通常依靠下游唯一索引、状态机或将 Offset 与业务数据写入同一个数据库事务来实现等效精确一次。 |

## 常见面试追问与坑点

- **`auto.offset.reset` 参数什么时候会生效？**
  - 只有在 `__consumer_offsets` 中**找不到该消费组的历史位点**（如新消费组上线、或位点过期被清理），或者**当前位点在服务端已越界（如数据已被删除）**时才生效。`latest`（默认）跳过历史数据，`earliest` 从头消费保留期内的全部数据。
- **如果只想提交某几条消息的 Offset，而不是整批提交，可以吗？**
  - **可以**。`commitSync(Map<TopicPartition, OffsetAndMetadata>)` 支持传入精确 Offset（注意：提交的值必须是**下一条待消费消息的 Offset**，即 `当前消息Offset + 1`）。
