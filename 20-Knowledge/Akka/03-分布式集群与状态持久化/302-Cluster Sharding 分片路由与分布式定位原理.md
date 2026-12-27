---
domain: Akka
module: 03-分布式集群与状态持久化
status: 已整理
interview: true
---

# 302-Cluster Sharding 分片路由与分布式定位原理

在 [[301-Akka Cluster 集群原理（Gossip、故障检测与脑裂 SBR）|Akka Cluster]] 组成集群之后，业务面临的核心问题是：**如何把成千上万个有状态实体（如玩家 Actor、房间 Actor、订单 Actor）均匀分布到多台机器上，并让调用方只需按 `entityId` 发消息，完全不用关心它此刻住在哪台机器上？** 这正是 **Cluster Sharding（集群分片）** 解决的问题。

![[302-ClusterSharding三级映射与路由转发时序图.excalidraw.md]]

## 三层映射架构：Entity → Shard → Node

Cluster Sharding 并没有直接把 `entityId` 哈希到物理节点，而是引入了中间层 **`Shard`（分片）**，形成三层结构：

1. **Entity → Shard（固定映射）**：每个业务实体（如 `Player-1001`）通过 `MessageExtractor` 提取 `entityId` 和 `shardId`（通常 `Math.abs(entityId.hashCode) % numberOfShards`），永久绑定到一个逻辑分片。
2. **Shard → Node（动态调度）**：每个 `Shard` 作为一个逻辑分组，由集群动态分配到某一台物理 `Node` 上运行。

### 为什么要多加一层 `Shard`，而不是直接 `entityId % nodeCount`？
如果直接按节点数取模，一旦集群扩缩容（`nodeCount` 变化），几乎所有 Entity 的归属节点都会改变，引发灾难性的全量状态迁移。引入**固定数量**的 `Shard`（通常设为预期最大节点数的 10 倍）后，Entity 与 Shard 的映射关系永久不变；扩缩容时，只需把少量 `Shard` 整体平滑迁移到新节点即可，极大降低了迁移抖动。

## 核心组件与路由转发时序

- **`ShardCoordinator`（分片协调者）**：集群中唯一的协调者（通常作为 **Cluster Singleton 集群单例** 运行），维护全局 `Shard → Node` 路由表，并在节点加入或退出时触发 **Rebalance（再平衡）**。
- **`ShardRegion`（本地代理）**：每个业务节点上都有一个 `ShardRegion`，内部维护本地路由缓存。

当业务代码向本地 `ShardRegion` 发送一条消息时：
1. `ShardRegion` 通过 `MessageExtractor` 解析出 `shardId` 和 `entityId`。
2. **命中本地**：若该 `Shard` 就在本节点，直接投递给本地 Entity Actor（若尚未创建则按需惰性拉起）。
3. **命中远端缓存**：若本地缓存记录了该 `Shard` 在 `Node B`，直接通过网络转发给 `Node B` 的 `ShardRegion`。
4. **未命中缓存**：向 `ShardCoordinator` 询问 `shardId` 归属，拿到目标节点地址后写入本地缓存并转发。

## 生命周期治理：Passivation（钝化）、Remember Entities 与 Rebalance

- **Passivation（钝化）**：成千上万个玩家或房间 Actor 不能永远常驻内存。当某个 Entity 空闲超过阈值（如 30 分钟无消息）时，可配置自动钝化（向 `Shard` 发送 `Passivate` 消息），安全停止该 Actor 释放内存；下次有新消息到来时再自动拉起。
- **Remember Entities**：开启后，节点宕机或 Rebalance 时，目标节点会立刻主动把该 Shard 下所有记录过的 Entity 全部重建；**关闭（默认）**则等到有新消息发给某个 Entity 时才按需惰性拉起。
- **Rebalance（再平衡）**：新节点加入或负载不均时，`ShardCoordinator` 会按策略（如 `LeastShardAllocationStrategy`）把部分 `Shard` 从高负载节点优雅迁移到低负载节点。

## 工程实战：游戏服务端 Sharding 实体划分与集群单例

1. **实体划分与 `MessageExtractor`**：游戏服务端通常将**玩家 Actor**、**世界/房间 Actor** 等有状态实体全部纳入 Cluster Sharding 管理，通过自定义 `MessageExtractor` 从协议中提取实体 ID 实现跨节点透明路由；而全服唯一视角的协调者（如全服联盟协调、选区导流协调）则使用 **Cluster Singleton（集群单例）**。
2. **`remember-entities = off` 的惊群防护**：对玩家 Actor 通常保持 **`remember-entities = off`**（默认关闭）。节点宕机后不在存活节点立刻全量重建，避免几万个玩家同时拉起查库把数据库打死，而是等玩家下次发请求时再按需惰性拉起。

## 常见面试追问与坑点

1. **节点宕机后，原本跑在上面的 Sharding Entity 内存状态会丢失吗？**
   - **内存状态会丢失**。Sharding 只负责在存活节点上把 Entity 重新拉起来并路由新消息；如果要恢复宕机前的业务状态，必须配合 [[303-Akka Persistence 事件溯源、快照与 CQRS 演进|Akka Persistence]]（或游戏服的启动全量加载），在新节点拉起 Entity 时恢复状态。
2. **`numberOfShards` 参数应该怎么设置？**
   - 官方经验值是**预期最大集群节点数的 10 倍**（例如最多 10 台机器就设 100 个 Shard）。设得太小会导致分片粒度太粗、节点间负载不均；设得太大则会增加 `ShardCoordinator` 维护路由表的元数据开销。
