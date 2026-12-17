---
domain: Kafka
module: 消费者与Rebalance
status: 已整理
interview: true
---

# 07-Kafka 消费者组与分区分配策略（Range、RoundRobin、Sticky）

## 一句话讲清楚
Kafka 消费者组通过**将 Topic 的 Partition 分配给组内不同的 Consumer** 实现横向扩展，分配策略决定了“谁消费哪个分区”以及成员变动时“尽量少折腾（减少分区迁移）”。

## 核心原理与底层机制

### 1. 消费者组（Consumer Group）核心规则
- **组内互斥**：同一个 Topic 的同一个 Partition，同一时刻只能被同组内的**一个** Consumer 消费；但一个 Consumer 可以同时消费多个 Partition。
- **组间独立**：不同 Consumer Group 之间互不干扰，各自维护独立的消费位点（[[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）|Offset]]）。
- **并发度上限**：如果组内 Consumer 数量 **大于** Topic 的 Partition 数量，多余的 Consumer 将处于**空闲（Idle）**状态，分不到任何分区。

### 2. 四种核心分区分配策略
假设 Topic T0 有 3 个分区（P0, P1, P2），T1 有 3 个分区（P0, P1, P2），组内有 2 个消费者（C0, C1）：

1. **RangeAssignor（范围分配，默认之一）**：
   - **做法**：按 **Topic 单独计算**，将分区按数字排序、消费者按字典序排序，用 `分区数 / 消费者数` 均分，余数按顺序分给前面的消费者。
   - **结果**：T0 分配给 C0(P0, P1)、C1(P2)；T1 也分配给 C0(P0, P1)、C1(P2)。
   - **缺点**：当消费者订阅多个 Topic 时，**排在前面的消费者（C0）会多扛很多分区**，导致负载严重不均。
2. **RoundRobinAssignor（轮询分配）**：
   - **做法**：把所有订阅的 Topic 的所有分区**拉平放在一起**，按字典序轮流依次分给消费者。
   - **缺点**：如果组内消费者**订阅的 Topic 不完全相同**，轮询会导致分配倾斜。
3. **StickyAssignor（黏性分配）**：
   - **做法**：在尽量保证**分配均匀**的前提下，当发生 [[08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）|Rebalance]] 时，**尽可能保留上一次的分配结果**，只迁移必要的分区，大幅减少上下文重建和重复消费。
4. **CooperativeStickyAssignor（协作式黏性分配，推荐）**：
   - **做法**：在 Sticky 的基础上，支持**渐进式/协作式重平衡（Incremental Cooperative Rebalance）**，不再像以前那样“一刀切”暂停所有消费者（Stop-The-World），而是只收回需要迁移的那部分分区。

## 关键设计取舍与对比

| 策略 | 负载均衡度 | Rebalance 迁移成本 | 是否支持渐进式重平衡 |
| :--- | :--- | :--- | :--- |
| **Range** | 较差（多 Topic 时前重后轻） | 高（全量重分） | 否（Eager 模式） |
| **RoundRobin** | 较好（订阅相同时极均匀） | 高（全量重分） | 否（Eager 模式） |
| **Sticky** | 极好 | 低（尽量保持原样） | 否（Eager 模式） |
| **CooperativeSticky** | 极好 | **极低**（只迁移变动分区） | **是**（Cooperative 模式） |

## 常见面试追问与坑点
- **消费能力跟不上时，直接加 Consumer 机器一定有用吗？**
  - **不一定**。如果 Consumer 数量已经等于或超过 Partition 数量，再加 Consumer 只会造成机器空转。此时必须先**增加 Partition 数量**（或优化单条消息的消费耗时，如异步批处理）。
- **为什么默认策略是 Range + CooperativeSticky（Kafka 3.0+）？**
  - 早期默认是 `RangeAssignor`；从 Kafka 3.0 开始，默认配置改为 `[RangeAssignor, CooperativeStickyAssignor]`，这样既兼容了旧版升级时的平滑过渡，又能让新集群默认享受协作式黏性分配的低抖动优势。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[01-Kafka 核心架构与基本概念（Broker、Topic、Partition、Replica）]]
- [[08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）]]
- [[11-Kafka 常见线上问题排查（消息积压、重复消费、消息乱序与数据丢失）]]
