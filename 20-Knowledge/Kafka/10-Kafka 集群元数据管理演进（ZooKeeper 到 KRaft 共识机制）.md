---
domain: Kafka
module: 高可用、选型与线上实战
status: 已整理
interview: true
---

# 10-Kafka 集群元数据管理演进（ZooKeeper 到 KRaft 共识机制）

## 一句话讲清楚
Kafka 正在全面用自研的 **KRaft（Kafka Raft）** 协议取代外部的 **ZooKeeper**，把集群元数据直接存进 Kafka 自己的内部主题中，实现“去中心化外部依赖、毫秒级故障恢复、支撑百万级分区”。

## 核心原理与底层机制

### 1. 早期 ZooKeeper 架构的痛点
- **运维复杂**：部署 Kafka 必须额外维护一套 ZooKeeper 集群，两套系统、两套安全/监控体系。
- **元数据瓶颈与脑裂风险**：
  - 所有 Broker、Topic、Partition、ISR 状态都存在 ZooKeeper 中，全集群选出一个 **Controller（控制器）** 负责监听 ZK 变化并同步元数据给其他 Broker。
  - **故障恢复慢**：当 Controller 宕机或新 Controller 上任时，新 Controller 必须**全量从 ZK 拉取所有元数据**并重建内存状态，分区数达到几十万时，恢复耗时可达数分钟。
  - **元数据不一致**：ZK 与 Controller 之间是异步 Watch 通知，网络抖动时可能出现元数据不同步。

### 2. KRaft（Kafka Raft）共识机制
- **核心思想**：直接由部分 Broker 节点兼任（或专职）**Controller 角色**，组成一个 **Quorum（仲裁组）**，基于 **Raft 共识算法**（事件驱动的日志复制）管理集群元数据。
- **元数据存储**：所有元数据变更（如创建 Topic、ISR 变更、Leader 切换）都作为事件写入一个特殊的内部主题 **`__cluster_metadata`**，并同步到所有 Controller 和 Broker 的本地磁盘/内存中。
- **为什么恢复快**：
  - 因为所有 Controller 节点通过 Raft 日志**实时热备**了全量元数据状态，一旦 Active Controller 宕机，Standby Controller 只需毫秒级接管即可工作，**无需全量拉取重建**。

## 关键设计取舍与对比

| 维度 | ZooKeeper 模式（Kafka 2.x 及以前） | KRaft 模式（Kafka 3.3+ 生产就绪，4.0 唯一模式） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **外部依赖** | 强依赖 ZooKeeper 集群 | **零外部依赖**，单进程/单一集群架构 | 降低部署、运维和资源成本，避免两套分布式系统协同的复杂度。 |
| **分区规模上限** | 约 20 万个分区左右遇到瓶颈 | **可支撑百万级分区** | 元数据采用增量事件日志（Event-driven）同步，而非全量 Watch 推送。 |
| **Controller 切换耗时** | 秒级 ~ 分钟级（需全量加载 ZK） | **毫秒级**（内存状态实时热备） | 消除了大规模集群下的元数据冷启动时间。 |

## 常见面试追问与坑点
- **KRaft 里的 Raft 和标准 Raft 有什么区别？**
  - 标准 Raft 是 Leader 主动向 Follower **Push（推送）** 日志；而 KRaft 为了契合 Kafka 自身的数据同步模型，改成了 **Follower 主动向 Leader Pull（拉取）** 元数据日志，并结合了 Kafka 的高水位（HW）和 Epoch 机制。
- **生产环境现在该用 ZooKeeper 还是 KRaft？**
  - 新建集群（Kafka 3.3+，尤其是 3.6/3.7+）**强烈建议直接使用 KRaft**，Kafka 4.0 已彻底移除 ZooKeeper 支持。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[01-Kafka 核心架构与基本概念（Broker、Topic、Partition、Replica）]]
- [[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）]]
