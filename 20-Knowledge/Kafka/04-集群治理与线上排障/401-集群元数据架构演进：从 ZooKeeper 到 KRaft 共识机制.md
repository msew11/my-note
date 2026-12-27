---
domain: Kafka
module: 集群治理与线上排障
status: 已整理
interview: true
---

# 401-集群元数据架构演进：从 ZooKeeper 到 KRaft 共识机制

## 为什么 Kafka 必须摆脱 ZooKeeper

在早期架构中，Kafka 强依赖外部 **ZooKeeper** 集群存储所有 Broker 列表、Topic/Partition 分布、ISR 状态并完成 **Controller（控制器）** 选举。随着集群规模扩大，这种“双系统”架构暴露出三大致命痛点：
1. **双元数据源与运维割裂**：必须额外维护一套 ZooKeeper 集群，两套监控、安全与升级体系。
2. **Watch 风暴与元数据不一致**：所有 Broker、Partition 状态变化都依赖 ZK 异步 Watch 通知，大规模集群下网络抖动极易引发元数据短暂不一致。
3. **Controller 切换恢复极慢**：当 Active Controller 宕机选出新 Controller 时，新 Controller 必须**从 ZK 全量拉取所有元数据**并重建内存状态；当分区数达到数十万级时，恢复耗时可达数分钟，期间集群元数据变更完全停滞。

![[401-ZooKeeper模式与KRaft共识架构演进对比图.excalidraw.md]]

## KRaft 共识架构与 `__cluster_metadata`

为了彻底解决上述瓶颈，Kafka 自研了 **KRaft（Kafka Raft）** 共识协议（Kafka 3.3+ 生产就绪，Kafka 4.0 成为唯一模式）：

- **Controller Quorum（仲裁组）**：直接由部分节点担任 **Controller 角色**（可与 Broker 进程隔离部署或混合部署），组成 Raft 仲裁组。
- **`__cluster_metadata` 事件日志**：所有元数据变更（创建 Topic、ISR 变更、Leader 切换等）不再写外部 ZK，而是作为事件追加写入单分区的内部主题 **`__cluster_metadata`**，并通过 Raft 日志复制到所有 Controller 与 Broker 的本地磁盘及内存中。
- **元数据快照（Snapshot）**：随着变更事件累积，Controller 会定期将当前最新元数据状态生成快照（Snapshot），截断旧的 Raft 日志，防止重启回放耗时过长。
- **毫秒级故障切换**：由于 Standby Controller 通过 Raft 日志**实时热备**了全量内存状态，一旦 Active Controller 宕机，新选出的 Controller **无需全量拉取重建**，毫秒级即可接管服务。

## ZooKeeper 模式 vs KRaft 模式对比

| 维度 | ZooKeeper 模式（Kafka 2.x 及以前） | KRaft 模式（Kafka 3.3+ / 4.0 唯一） | 为什么这样演进 |
| :--- | :--- | :--- | :--- |
| **外部依赖** | 强依赖 ZooKeeper 集群 | **零外部依赖**，单一集群架构 | 消除两套分布式系统协同的部署与运维复杂度 |
| **分区规模上限** | 约 20 万个分区遇到瓶颈 | **可支撑百万级分区** | 增量事件日志同步替代了全量 Watch 推送 |
| **Controller 切换耗时** | 秒级 ~ 分钟级（全量加载 ZK） | **毫秒级**（内存状态实时热备） | 消除了大规模集群下的元数据冷启动时间 |

## 常见面试追问与坑点

- **KRaft 里的 Raft 和标准 Raft 有什么区别？**
  - 标准 Raft 是 Leader 主动向 Follower **Push（推送）** 日志；而 KRaft 为了契合 Kafka 自身的数据同步模型，改成了 **Follower 主动向 Leader Pull（拉取）** 元数据日志，并结合了 Kafka 的高水位（HW）和 Epoch 机制。
- **生产环境现在该如何选型？**
  - 新建集群（Kafka 3.3+，尤其是 3.6/3.7+）**强烈建议直接使用 KRaft**，Kafka 4.0 已彻底移除 ZooKeeper 支持。
