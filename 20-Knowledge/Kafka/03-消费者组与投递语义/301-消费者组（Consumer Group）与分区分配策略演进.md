---
domain: Kafka
module: 消费者组与投递语义
status: 已整理
interview: true
---

# 301-消费者组（Consumer Group）与分区分配策略演进

## 消费者组与分区的排他消费约束

Kafka 通过 **Consumer Group（消费者组）** 实现消费端的横向扩展，并遵循两条核心规则：
1. **组内排他**：同一个 Topic 的同一个 Partition，同一时刻只能被同组内的**一个** Consumer 消费；但一个 Consumer 可以同时消费多个 Partition。
2. **组间独立**：不同 Consumer Group 之间互不干扰，各自维护独立的消费位点（[[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）|Offset]]）。

这条排他约束直接决定了**消费并发度的上限等于 Topic 的 Partition 数量**：如果组内 Consumer 数量大于 Partition 数量，多余的 Consumer 将处于**空闲（Idle）**状态，分不到任何分区。

![[301-ConsumerGroup分区分配策略对比图.excalidraw.md]]

## 四种核心分区分配策略演进

假设 Topic `T0` 有 3 个分区（`P0, P1, P2`），`T1` 有 3 个分区（`P0, P1, P2`），组内有 2 个消费者（`C0, C1`）：

1. **RangeAssignor（范围分配，早期默认）**：
   - **做法**：按 **Topic 单独计算**，将分区按数字排序、消费者按字典序排序，用 `分区数 / 消费者数` 均分，余数按顺序分给前面的消费者。
   - **结果**：`T0` 分配给 `C0(P0, P1)`、`C1(P2)`；`T1` 也分配给 `C0(P0, P1)`、`C1(P2)`。
   - **缺陷**：当消费者订阅多个 Topic 时，**排在前面的消费者（`C0`）会多扛很多分区**，导致负载严重倾斜。
2. **RoundRobinAssignor（轮询分配）**：
   - **做法**：把所有订阅 Topic 的全部分区**拉平放在一起**，按字典序轮流依次分给消费者。
   - **缺陷**：如果同组内消费者**订阅的 Topic 集合不完全相同**，轮询会导致分配不均。
3. **StickyAssignor（黏性分配）**：
   - **做法**：在尽量保证**分配均匀**的前提下，当发生[[302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）|Rebalance]] 时，**尽可能保留上一次的分配结果**，只迁移必要的分区，大幅减少上下文重建与重复消费。
4. **CooperativeStickyAssignor（协作式黏性分配，推荐）**：
   - **做法**：在 Sticky 的基础上，将重平衡模式从 Eager（全组停顿）升级为 **Cooperative（渐进式协作）**，只收回需要迁移的那部分分区，其余消费者全程不中断消费。

## 策略选型对比

| 策略 | 负载均衡度 | Rebalance 迁移成本 | 重平衡模式 | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **Range** | 较差（多 Topic 时前重后轻） | 高（全量重分） | Eager | 兼容旧版单 Topic 简单场景 |
| **RoundRobin** | 较好（订阅相同时极均匀） | 高（全量重分） | Eager | 组内所有消费者订阅完全一致 |
| **Sticky** | 极好 | 低（尽量保持原样） | Eager | 需要减少迁移但暂未升级协作协议 |
| **CooperativeSticky** | 极好 | **极低**（只迁移变动分区） | **Cooperative** | **生产首选**（Kafka 3.0+ 默认之一） |

## 常见面试追问与坑点

- **消费能力跟不上时，直接加 Consumer 实例一定有用吗？**
  - **不一定**。如果 Consumer 数量已经等于或超过 Partition 数量，再加实例只会空转。此时必须先**扩容 Partition 数量**，或优化单条消息的消费耗时（如异步批处理）。
- **为什么 Kafka 3.0+ 默认策略是 `[RangeAssignor, CooperativeStickyAssignor]`？**
  - 同时配置两个策略是为了**平滑滚动升级**：旧版本实例升级到新版时，先通过共同支持的 `RangeAssignor` 过渡，待全组实例都升级完毕后，再统一切换到 `CooperativeStickyAssignor` 享受零 STW 抖动。
