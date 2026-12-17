---
domain: Kafka
module: 生产者与可靠性
status: 已整理
interview: true
---

# 06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）

## 一句话讲清楚
Kafka 幂等性通过 **`<PID, Partition, SequenceNumber>`** 解决**单分区、单会话**内的消息重复问题；而事务消息在此基础上引入 **Transaction Coordinator 和两阶段提交（2PC）**，解决**跨分区、跨会话**的原子性写入问题。

## 核心原理与底层机制

### 1. 生产者幂等性（Idempotence）
- **背景**：Producer 发送消息给 Broker 后，Broker 落盘成功但 ACK 在网络中丢失，Producer 触发重试，导致同一条消息被写入两次。
- **核心机制**（`enable.idempotence=true`，Kafka 3.0+ 默认开启）：
  1. **PID（Producer ID）**：每个 Producer 初始化时，由 Broker 分配一个全局唯一的 `PID`（对用户透明）。
  2. **SequenceNumber（序列号）**：Producer 为发往每个 `<Topic, Partition>` 的每条消息分配一个从 0 开始单调递增的 `SequenceNumber`。
  3. **Broker 端去重**：Broker 在内存中为每个 `<PID, Partition>` 维护一个序列号状态。只有当新消息的 `Seq == 当前最大 Seq + 1` 时才接收；若 `Seq <= 当前最大 Seq`，说明是重复消息，**直接丢弃并返回成功**；若 `Seq > 当前最大 Seq + 1`，说明中间有消息乱序/丢失，抛出 `OutOfOrderSequenceException`。
- **局限性**：仅保证**单会话、单分区**的幂等（Producer 重启会分配新 PID，且无法保证跨多个分区的原子性）。

### 2. 事务消息（Transactions）与两阶段提交（2PC）
- **核心组件**：
  - **Transaction Coordinator（事务协调器）**：运行在 Broker 上的协调者，负责管理事务状态。
  - **`__transaction_state` 内部主题**：持久化存储事务日志（类似数据库的 Redo/Undo Log），保证协调器宕机可恢复。
  - **`transactional.id`**：用户显式配置的全局唯一事务 ID，**即使 Producer 重启，只要 `transactional.id` 不变，就能找回原来的事务状态并隔离旧僵尸实例（Epoch 递增）**。
- **2PC 执行流程**：
  1. **开启事务**：Producer 向 Coordinator 注册 `transactional.id`，获取 `PID` 和递增的 `Epoch`。
  2. **写入数据**：Producer 正常向多个目标 Partition 发送业务消息（此时消息已写入 `.log`，但标记为“未提交”）。
  3. **两阶段提交**：
     - **阶段一（Prepare/Pre-commit）**：Producer 发送 `commitTransaction` 请求，Coordinator 向 `__transaction_state` 写入 `PREPARE_COMMIT` 状态。
     - **阶段二（Commit/Marker）**：Coordinator 向本次事务涉及的所有业务 Partition 写入一条特殊的**事务控制消息（Transaction Marker：`COMMIT` 或 `ABORT`）**，最后将 `__transaction_state` 更新为 `COMPLETE_COMMIT`。

### 3. 消费端的事务隔离级别（`isolation.level`）
- **`read_uncommitted`（默认）**：Consumer 能读到所有消息，包括未提交或已回滚（Abort）的事务消息。
- **`read_committed`**：Consumer 只会读取**已提交（收到 `COMMIT` Marker）**的事务消息和非事务消息，未提交的消息会被缓存在客户端直到收到 Marker（通过 **LSO，Last Stable Offset** 控制）。

## 关键设计取舍与对比

| 维度 | 幂等性（Idempotence） | 事务（Transaction） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **作用范围** | 单 Producer 会话 + 单 Partition | 跨 Producer 重启 + 跨多 Partition（含 `__consumer_offsets`） | 幂等性轻量、无额外网络交互，适合普通防重；事务需要引入协调器和控制消息，开销较大，仅用于 `Read-Process-Write`（如流计算）或跨分区原子写。 |
| **重试与乱序** | 需配合 `max.in.flight.requests.per.connection <= 5` | 同左 | Broker 端只缓存最近 5 个批次的序列号元数据，限制飞行中请求数 $\le 5$ 即可在不牺牲吞吐的前提下保证分区内严格有序。 |

## 常见面试追问与坑点
- **开启幂等性时，为什么 `acks` 必须设为 `all`，且 `retries > 0`？**
  - 如果 `acks != all`，Leader 写入后还没同步给 Follower 就宕机，新 Leader 上没有该消息的序列号记录，幂等性无法在故障切换后继续成立。
- **Kafka 事务能保证 Producer 到数据库（如 MySQL）的分布式事务吗？**
  - **不能**。Kafka 事务仅保证“**Kafka 内部**多个 Partition（以及消费位点 `__consumer_offsets`）的原子性写入”，无法跨外部系统做 2PC。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）]]
- [[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）]]
- [[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）]]
