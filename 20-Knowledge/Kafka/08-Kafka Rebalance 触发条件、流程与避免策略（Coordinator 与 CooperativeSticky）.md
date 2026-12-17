---
domain: Kafka
module: 消费者与Rebalance
status: 已整理
interview: true
---

# 08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）

## 一句话讲清楚
Rebalance（重平衡）是消费者组内**重新分配 Partition 归属权**的协议过程；在传统 Eager 模式下它会导致整个消费组短暂“停摆（Stop-The-World）”，因此生产环境核心目标是**减少不必要的 Rebalance，并采用 CooperativeSticky 降低影响**。

## 核心原理与底层机制

### 1. Rebalance 的五大触发条件
1. **组成员数量变化**：新 Consumer 加入组，或旧 Consumer 主动退出/宕机。
2. **订阅的 Topic 数量变化**：例如使用正则匹配订阅 Topic 时，新增了匹配的 Topic。
3. **订阅 Topic 的 Partition 数量变化**：人为扩容了分区数。
4. **心跳超时**：Consumer 未能在 `session.timeout.ms`（默认 45 秒）内向 Coordinator 发送心跳（`heartbeat.interval.ms` 默认 3 秒），被判定为死亡。
5. **消费处理超时**：Consumer 两次调用 `poll()` 的间隔超过了 `max.poll.interval.ms`（默认 5 分钟），Coordinator 认为该消费者“卡死/假死”，将其踢出组。

### 2. Coordinator 与 Rebalance 核心流程
- **Group Coordinator**：运行在 Broker 上的协调者（每个消费组根据 `hash(group.id) % __consumer_offsets分区数` 选出一个 Broker 担任）。
- **四步协议流程**：
  1. **FindCoordinator**：Consumer 启动时向任意 Broker 询问自己的 Group Coordinator 在哪。
  2. **JoinGroup**：所有 Consumer 向 Coordinator 发送入组请求，Coordinator 从中选出**第一个发请求的 Consumer 作为 Group Leader**，并把成员列表发给它。
  3. **SyncGroup**：**Group Leader（客户端）** 根据配置的[[07-Kafka 消费者组与分区分配策略（Range、RoundRobin、Sticky）#2. 四种核心分区分配策略|分区分配策略]]计算出分配方案，通过 `SyncGroup` 请求发回给 Coordinator，再由 Coordinator 广播给所有成员。
  4. **Heartbeat**：进入正常消费阶段，各成员定期发心跳维持租约。

### 3. 如何避免无效 Rebalance（生产调优）
- **区分“真死”与“处理慢”**：
  - 适当调大 `max.poll.interval.ms`（如 10 分钟）或调小 `max.poll.records`（默认 500，可降至 50~100），确保单批消息一定能在 `max.poll.interval.ms` 内处理完。
  - 消费逻辑尽量**异步化/轻量化**，不要在 `poll()` 主线程里做耗时同步 IO（如慢 SQL、外部 HTTP 调用）。
- **使用静态成员（Static Membership）**：
  - 配置 `group.instance.id`（固定标识），并适当调大 `session.timeout.ms`。这样 Consumer 短暂重启（如发布部署）时，只要在超时时间内回来，Coordinator 会直接把原分区还给它，**完全不触发 Rebalance**。
- **启用 `CooperativeStickyAssignor`**：
  - 将 `partition.assignment.strategy` 设为 `CooperativeStickyAssignor`，把全组停顿变为**仅回收变动分区的渐进式重平衡**。

## 关键设计取舍与对比

| 维度 | Eager 模式（传统） | Cooperative 模式（渐进式） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **重平衡行为** | 所有 Consumer 先全部放弃手中分区，再重新统一分配 | 只让需要交出分区的 Consumer 放弃对应分区，其余 Consumer **全程不中断消费** | 传统 Eager 模式虽然协议简单，但在大集群（上百个分区）下一次 Rebalance 会造成数十秒的全局消费停顿和重复消费风暴；Cooperative 模式通过两次轻量级交互消除了全局 STW。 |

## 常见面试追问与坑点
- **为什么分区分配方案是由客户端（Group Leader）来算，而不是由 Broker（Coordinator）直接算？**
  - 为了**解耦和扩展性**。Broker 不需要关心客户端五花八门的自定义分配策略，用户只需在客户端实现 `PartitionAssignor` 接口即可热插拔，Broker 只负责转发结果。
- **Rebalance 期间最容易引发什么线上问题？**
  - **重复消费**（未及时提交的 Offset 丢失，新接手的消费者从旧 Offset 重新拉取）和 **消息积压**（Eager 模式下全组暂停消费）。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[07-Kafka 消费者组与分区分配策略（Range、RoundRobin、Sticky）]]
- [[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）]]
- [[11-Kafka 常见线上问题排查（消息积压、重复消费、消息乱序与数据丢失）]]
