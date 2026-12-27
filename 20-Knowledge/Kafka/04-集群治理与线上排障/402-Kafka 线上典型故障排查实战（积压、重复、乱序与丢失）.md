---
domain: Kafka
module: 集群治理与线上排障
status: 已整理
interview: true
---

# 402-Kafka 线上典型故障排查实战（积压、重复、乱序与丢失）

## 线上四大故障全景定位

Kafka 线上经典故障（积压、重复、乱序、丢失）的排查，核心是沿着 **Producer → Broker → Consumer** 三段链路逐一收敛。

![[402-Kafka线上典型故障排查决策树.excalidraw.md]]

## 消息积压（Lag 持续上涨）

- **典型根因**：
  1. 下游消费逻辑变慢（如数据库慢 SQL、外部接口超时、Full GC）。
  2. 消费端频繁触发 [[302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）|Rebalance]]，导致消费停滞。
  3. Producer 流量突发，Partition 数量不足，Consumer 无法横向扩容。
- **应急止损（不丢数据快速泄洪）**：
  - 当 Consumer 数量已等于 Partition 数量时，直接加机器无效。此时可**临时新建一个更多 Partition 的临时 Topic**，写一个轻量转发 Consumer 将积压数据快速搬运过去（不做业务处理），再启动多倍数量的 Consumer 并发消费临时 Topic。
- **长期根治**：优化单条消费耗时（批量写库、异步处理）、合理扩容 Partition 与 Consumer 数量。

## 重复消费（Duplicate Consumption）

- **典型根因**：
  1. **Consumer 端**：先处理业务再手动提交 Offset，处理完尚未提交就崩溃或触发 Rebalance，重启后从旧 Offset 重新拉取。
  2. **Producer 端**：Broker 落盘成功但 ACK 丢失，Producer 重试发送（未开启[[203-幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）#单分区幂等性：PID 与 SequenceNumber|幂等性]]）。
- **根治方案**：Producer 开启 `enable.idempotence=true`（Kafka 3.0+ 默认）；**消费端必须做业务幂等**（如数据库唯一索引、Redis 去重表、状态机前置校验）。

## 消息乱序（Out-of-Order）

- **典型根因**：
  1. **跨分区**：同一业务实体的消息未指定相同的 `key`，被发往不同 Partition。
  2. **Producer 重试乱序**：未开启幂等性且 `max.in.flight.requests.per.connection > 1`，前一批失败重试、后一批先成功。
  3. **Consumer 多线程乱序**：Consumer 拉取后直接丢进线程池异步处理，线程调度导致乱序。
- **根治方案**：发送时指定业务 `key`（如 `orderId`）确保落入同一 Partition；开启幂等性并保持 `max.in.flight.requests.per.connection <= 5`；Consumer 若需多线程，按 `hash(key) % 线程数` 路由到固定内存队列串行处理。

## 端到端防丢与诊断命令速查

### 四段防丢核对清单

1. **Producer 端**：设置 `acks=all`（详见[[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）#acks 与 min.insync.replicas 协同防丢|acks 与 min.insync.replicas]]），使用带回调的 `send()` 捕获异常并重试。
2. **Broker 端**：设置 `replication.factor >= 3`、`min.insync.replicas >= 2`，并关闭 `unclean.leader.election.enable=false`。
3. **Consumer 端**：关闭自动提交（`enable.auto.commit=false`），改为业务处理成功后再[[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）#手动提交策略与最佳实践|手动提交 Offset]]。
4. **毒丸消息隔离**：单条消息格式错误或业务永久异常时，不能无限重试卡死整个分区，应捕获异常写入**死信队列（DLQ）**或告警落库后提交 Offset 跳过。

### 常用诊断命令速查

| 排查目标 | 常用命令 |
| :--- | :--- |
| **查看消费组 Lag 积压** | `kafka-consumer-groups.sh --bootstrap-server <host:9092> --describe --group <group_id>` |
| **查看 Topic 分区与 ISR 状态** | `kafka-topics.sh --bootstrap-server <host:9092> --describe --topic <topic_name>` |
| **重置消费位点（如回溯）** | `kafka-consumer-groups.sh --bootstrap-server <host:9092> --group <group_id> --topic <topic> --reset-offsets --to-earliest --execute` |

## 常见面试追问与坑点

- **为什么监控显示 Lag 为 0，但业务方却说没收到最新消息？**
  - 常见原因有两个：① 消费者开启了自动提交但业务处理异步丢进了内存队列且队列阻塞/丢失；② 生产者使用了事务消息但未提交（`ABORT` 或挂起），而消费者配置了 `read_committed`，被 LSO 阻塞。
