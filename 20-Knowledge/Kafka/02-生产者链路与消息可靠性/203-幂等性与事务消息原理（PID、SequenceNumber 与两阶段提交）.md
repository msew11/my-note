---
domain: Kafka
module: 生产者链路与消息可靠性
status: 已整理
interview: true
---

# 203-幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）

## 为什么重试会带来重复与乱序

Producer 发送消息给 Broker 后，如果 Broker 已经落盘成功但 ACK 在网络中丢失，Producer 触发重试就会导致同一条消息被写入两次。更棘手的是，如果同时有多个请求在途（`max.in.flight.requests.per.connection > 1`），第 1 批失败重试、第 2 批先成功，还会造成**分区内消息乱序**。

![[203-Kafka事务消息与TransactionCoordinator两阶段提交时序图.excalidraw.md]]

## 单分区幂等性：PID 与 SequenceNumber

Kafka 从 0.11 版本引入生产者幂等性（`enable.idempotence=true`，Kafka 3.0+ 默认开启），通过 **`<PID, Partition, SequenceNumber>`** 三元组解决单会话、单分区内的重复与乱序问题：

1. **PID（Producer ID）**：每个 Producer 初始化时，由 Broker 分配一个全局唯一的 `PID`（对用户透明）。
2. **SequenceNumber（序列号）**：Producer 为发往每个 `<Topic, Partition>` 的每条消息分配一个从 0 开始单调递增的 `SequenceNumber`。
3. **Broker 端去重与保序**：Broker 在内存中为每个 `<PID, Partition>` 缓存最近 5 个批次的序列号状态：
   - 若新消息的 `Seq == 当前最大 Seq + 1`：正常接收。
   - 若 `Seq <= 当前最大 Seq`：说明是重复消息，**直接丢弃并返回成功**。
   - 若 `Seq > 当前最大 Seq + 1`：说明中间有消息乱序或丢失，抛出 `OutOfOrderSequenceException`。

> [!TIP] 为什么幂等性要求 `max.in.flight.requests.per.connection <= 5`？
> 因为 Broker 端在内存中只保留每个 `<PID, Partition>` 最近 **5 个** 批次的序列号元数据。只要在途请求数不超过 5，Broker 就能在内存中重排并保证分区内严格有序，同时不牺牲并发吞吐。

## 跨分区事务与两阶段提交（2PC）

单分区幂等性无法解决两个问题：**Producer 重启后 PID 会变**，以及**无法保证跨多个 Partition（含 `__consumer_offsets`）的原子性写入**。为此 Kafka 引入了事务消息：

- **核心组件**：
  - **Transaction Coordinator（事务协调器）**：运行在 Broker 上的协调者，管理事务全生命周期。
  - **`__transaction_state` 内部主题**：持久化存储事务状态日志，保证 Coordinator 宕机后可恢复。
  - **`transactional.id`**：用户显式配置的全局唯一事务 ID。**即使 Producer 重启，只要 `transactional.id` 不变，就能找回原事务状态并通过递增 `Epoch` 隔离旧僵尸实例（Zombie Fencing）**。
- **2PC 执行流程**：
  1. **开启事务**：Producer 向 Coordinator 注册 `transactional.id`，获取 `PID` 和递增的 `Epoch`。
  2. **写入业务数据**：Producer 向多个目标 Partition 发送消息（此时消息已写入 `.log`，但标记为未提交）。
  3. **阶段一（Prepare）**：Producer 调用 `commitTransaction()`，Coordinator 向 `__transaction_state` 写入 `PREPARE_COMMIT` 状态。
  4. **阶段二（Commit / Marker）**：Coordinator 向本次事务涉及的所有业务 Partition 写入特殊的**事务控制消息（Transaction Marker：`COMMIT` 或 `ABORT`）**，最后将 `__transaction_state` 更新为 `COMPLETE_COMMIT`。

## 消费端的事务隔离级别与 LSO

- **`read_uncommitted`（默认）**：Consumer 能读到所有消息，包括未提交或已回滚（Abort）的事务消息。
- **`read_committed`**：Consumer 只会读取**已提交（收到 `COMMIT` Marker）**的事务消息和非事务消息。未提交的事务消息会被缓存在客户端缓冲区，直到收到对应 Marker（Broker 通过 **LSO，Last Stable Offset** 控制消费可见边界，即第一条未决事务消息之前的 Offset）。

## 幂等性 vs 事务消息取舍

| 维度 | 幂等性（Idempotence） | 事务（Transaction） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **作用范围** | 单 Producer 会话 + 单 Partition | 跨 Producer 重启 + 跨多 Partition（含消费位点） | 幂等性轻量、无额外网络交互，适合普通防重；事务需要协调器和控制消息，开销较大，仅用于 `Read-Process-Write` 流计算或跨分区原子写。 |

## 常见面试追问与坑点

- **开启幂等性时，为什么 `acks` 必须设为 `all`，且 `retries > 0`？**
  - 如果 `acks != all`，Leader 写入后还没同步给 Follower 就宕机，新 Leader 上没有该消息的序列号记录，幂等性在故障切换后会失效。
- **Kafka 事务能保证 Producer 到数据库（如 MySQL）的分布式事务吗？**
  - **不能**。Kafka 事务仅保证“**Kafka 内部**多个 Partition（以及 `__consumer_offsets`）的原子性写入”，无法跨外部系统做 2PC。
