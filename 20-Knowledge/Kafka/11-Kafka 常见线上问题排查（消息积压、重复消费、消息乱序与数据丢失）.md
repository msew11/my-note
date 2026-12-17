---
domain: Kafka
module: 高可用、选型与线上实战
status: 已整理
interview: true
---

# 11-Kafka 常见线上问题排查（消息积压、重复消费、消息乱序与数据丢失）

## 一句话讲清楚
Kafka 线上四大经典故障（积压、重复、乱序、丢失）的本质，分别对应**消费能力不匹配**、**At-least-once 语义/Rebalance**、**重试/跨分区**、**异步刷盘/ACK 配置不当**，排查时按“Producer → Broker → Consumer”三段链路逐一收敛。

## 核心原理与排查思路

### 1. 消息积压（Lag 持续上涨）
- **常见原因**：
  1. 下游消费逻辑变慢（如数据库慢 SQL、外部接口超时、Full GC）。
  2. 消费端发生异常或频繁 [[08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）|Rebalance]]，导致消费停滞。
  3. Producer 流量突发，Partition 数量不足，Consumer 无法横向扩容。
- **应急与根治方案**：
  - **应急（不丢数据快速泄洪）**：临时新建一个**更多 Partition 的临时 Topic**，写一个轻量的转发 Consumer 把积压数据快速搬运过去（不做业务处理），再启动多倍数量的 Consumer 并发消费临时 Topic。
  - **根治**：优化单条消费耗时（批量写库、异步处理）、合理扩容 Partition 与 Consumer 数量。

### 2. 重复消费（Duplicate Consumption）
- **常见原因**：
  1. **Consumer 端**：先处理业务再提交 Offset，处理完还没来得及提交就崩溃或触发 Rebalance，重启后从旧 Offset 重新拉取。
  2. **Producer 端**：网络抖动导致 Broker 写入成功但 ACK 丢失，Producer 重试发送（未开启[[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）#1. 生产者幂等性（Idempotence）|幂等性]]）。
- **解决方案**：
  - Producer 开启 `enable.idempotence=true`（Kafka 3.0+ 默认开启）。
  - **核心兜底**：**消费端必须做业务幂等**（如数据库唯一索引、Redis `SETNX` 去重表、状态机前置校验）。

### 3. 消息乱序（Out-of-Order）
- **常见原因**：
  1. **跨分区**：同一业务实体的消息没有指定相同的 `key`，被发到了不同 Partition。
  2. **Producer 重试乱序**：未开启幂等性时，`max.in.flight.requests.per.connection > 1`，第 1 批失败重试，第 2 批先成功写入，导致乱序。
  3. **Consumer 多线程乱序**：Consumer 拉取消息后直接丢进线程池异步处理，线程调度导致乱序。
- **解决方案**：
  - 发送时指定业务 `key`（如 `orderId`），确保同一实体落入同一 Partition。
  - 开启幂等性并保持 `max.in.flight.requests.per.connection <= 5`（或设为 `1`）。
  - Consumer 若需多线程消费，按 `hash(key) % 线程数` 路由到固定内存队列串行处理。

### 4. 数据丢失（Data Loss）
- **三段链路排查与防线**：
  1. **Producer 端**：`acks` 设为 `0` 或 `1` 导致丢失 → 改为 **`acks=all`**，并使用带回调的 `send()` 捕获异常并重试。
  2. **Broker 端**：单副本或 `min.insync.replicas=1` 导致 Leader 宕机丢失 → 设置 **`replication.factor >= 3`** 且 **`min.insync.replicas >= 2`**，并关闭 `unclean.leader.election.enable=false`（禁止非 ISR 副本当选 Leader）。
  3. **Consumer 端**：开启自动提交或“先提交 Offset 后处理业务” → **关闭自动提交（`enable.auto.commit=false`）**，改为业务处理成功后再手动提交。

## 关键设计取舍与对比

| 故障类型 | 最常见根因 | 第一优先级动作 |
| :--- | :--- | :--- |
| **消息积压** | 下游慢 / Rebalance | 看监控 Lag 与日志，先止损（扩并发/临时 Topic 泄洪）再优化慢查询 |
| **重复消费** | Rebalance / 异常重启 | **业务侧做幂等**（唯一键/状态机），不要指望完全消灭重复 |
| **消息乱序** | 未传 Key / 异步线程池 | 按业务 Key 分区 + 消费端按 Key 路由到固定线程 |
| **数据丢失** | `acks != all` / 自动提交 Offset | 核对 `acks=all` + `min.insync.replicas>=2` + 手动提交 Offset |

## 常见面试追问与坑点
- **消费端出现“毒丸消息”（某条消息格式错误导致反序列化或业务一直报错，卡死整个分区）怎么办？**
  - 不能无限重试卡死分区。应该捕获异常，将毒丸消息写入**死信队列（DLQ，Dead Letter Queue）**或告警落库后，提交该条 Offset 跳过，保证后续正常消息继续消费。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）]]
- [[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）]]
- [[08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）]]
- [[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）]]
