---
domain: Akka
module: 分布式与集群架构
status: 已整理
interview: true
---

# 06-Akka Cluster 集群原理（Gossip 协议与分片 Sharding）

## 一句话讲清楚
**Akka Cluster** 通过**去中心化的 Gossip 协议**让多台机器自动组成一个容错集群，并在此基础上提供 **Cluster Sharding（集群分片）**——把海量有状态的业务实体（Entity Actor）按 ID 自动分散到不同节点上，调用方只需按 `entityId` 发消息，完全不用关心它此刻住在哪台机器上。

---

## 核心原理与底层机制

### 1. 去中心化成员管理：Gossip 协议
Akka Cluster 没有独立的 Master 节点，所有节点地位平等：
- **状态流转**：节点加入和退出遵循严格的状态机：`Joining` → `Up` → `Leaving` → `Exiting` → `Removed`。
- **流言传播**：每个节点每秒随机挑几个邻居交换自己知道的“集群成员视图”，配合**矢量时钟（Vector Clock）**解决并发修改冲突，几轮传播后全网状态最终一致。
- **Leader 角色**：Gossip 收敛后，集群会按确定性规则（如地址排序最小的 `Up` 节点）选出一个逻辑上的 Leader，负责把 `Joining` 节点正式提升为 `Up`。

### 2. 故障检测与脑裂解决（SBR）
- **Phi Accrual Failure Detector（动态嫌疑度检测）**：Akka 不用死板的“固定超时时间”判死节点，而是统计历史心跳间隔的正态分布，动态计算当前失联的嫌疑度 $\Phi$（Phi）。网络偶尔抖动时不易误判，真正宕机时又能快速感知。
- **Split Brain Resolver (SBR，脑裂解决器)**：当集群因网络分区被劈成两半时，两边都以为对方挂了。SBR 会按预设策略（最常用 **`keep-majority` 保留多数派**，或 `keep-oldest`）让少数派节点主动自杀（Down 自己），保证全网最多只有一个合法集群在运行。

### 3. Cluster Sharding（集群分片）工作流
Sharding 解决的是**“海量有状态 Actor 如何在集群中均匀分布与自动迁移”**的问题，核心有三层结构：`Entity` → `Shard` → `Node`：
1. **映射分片**：每个业务实体（如 `Order-1001`）通过哈希函数固定映射到一个 `Shard`（分片），例如 `entityId.hashCode % numberOfShards`。
2. **分片调度（`ShardCoordinator`）**：集群中唯一的协调者（通常作为集群单例运行），负责决定每个 `Shard` 归哪个节点管，并在节点加入/退出时做**再平衡（Rebalance）**。
3. **本地代理（`ShardRegion`）**：每个节点上都有一个 `ShardRegion`。业务代码向 `ShardRegion` 发消息时：
   - 如果目标 `Shard` 就在本节点，直接投递给本地 Entity Actor；
   - 如果不在本节点，查本地路由缓存（没有就向 `ShardCoordinator` 询问一次并缓存），然后通过网络转发到目标节点的 `ShardRegion`。

---

## 关键设计取舍与对比

### 1. 为什么用 Gossip 协议，而不是 ZooKeeper / etcd？
- **无外部强依赖**：Akka 追求“Self-contained（自包含）”架构，不需要为了组集群而额外运维一套 ZooKeeper。
- **AP 优先与自治**：没有外部协调器的单点瓶颈。代价是成员状态是**最终一致**的（需要短暂收敛时间），且在网络分区时必须依赖 SBR 来避免“双主”脑裂。

### 2. 为什么 Sharding 要多加一层 `Shard`（Entity → Shard → Node）？
- 如果直接 `entityId % nodeCount`，一旦集群扩缩容（`nodeCount` 变化），几乎所有 Entity 的归属节点都会改变，引发灾难性的全量状态迁移。
- 引入**固定数量**的 `Shard`（通常设为预期最大节点数的 10 倍）后，Entity 与 Shard 的映射关系永久不变；扩缩容时，只需把少量 `Shard` 整体平滑迁移到新节点即可，极大降低了迁移抖动。

---

## 工程实战

1. **Cluster Sharding 实体划分与 `remember-entities` 取舍**
   - 游戏服务端通常将**玩家 Actor**、**世界 Actor** 等有状态实体全部纳入 Cluster Sharding 管理，并通过自定义 `MessageExtractor` 从协议中提取实体 ID 实现跨节点透明路由；而全服唯一视角的协调者（如全服联盟协调、选区导流协调）则使用 **Cluster Singleton（集群单例）**。
   - 对玩家 Actor 通常保持 **`remember-entities = off`**（默认关闭）：节点宕机后不在存活节点立刻全量重建，避免几万个玩家同时拉起查库把数据库打死，而是等玩家下次发请求时再按需惰性拉起。
2. **SBR `keep-majority` 的“奇数节点”原则**
   - 生产环境开启 `SplitBrainResolverProvider` 并使用 `keep-majority`（保留多数派）策略时，集群节点数应尽量配成**奇数（如 3、5 台）**。若配成偶数（如 2 台），一旦对半脑裂（1 vs 1），`keep-majority` 遇到平局时会把**两侧全部 Down 掉**以保数据安全。

---

## 常见面试追问与坑点

1. **追问：集群发生网络分区（脑裂）时，如果不配置 SBR 会有什么严重后果？**
   - **状态双写撕裂**。如果启用了 Cluster Sharding，分区两侧的 `ShardCoordinator` 会各自在自己那半边集群里把同一个 `Order-1001` 拉起来，导致同一份业务实体在两个节点上同时被修改，数据彻底错乱。**生产环境必须开启 SBR**。
2. **追问：节点宕机后，原本跑在上面的 Sharding Entity 状态会丢失吗？**
   - **内存状态会丢失**。Sharding 只负责在存活节点上把 Entity 重新拉起来并路由新消息；如果要恢复宕机前的业务状态，必须配合 [[07-Akka Persistence（事件溯源与状态恢复）|Akka Persistence]]，在新节点拉起 Entity 时自动重放事件日志。
3. **追问：`numberOfShards` 参数应该怎么设置？**
   - 官方经验值是**预期最大集群节点数的 10 倍**（例如最多 10 台机器就设 100 个 Shard）。设得太小会导致分片粒度太粗、节点间负载不均；设得太大则会增加 `ShardCoordinator` 维护路由表的元数据开销。

---

## 相关笔记
- [[00-Akka 知识体系总览]]
- [[01-Actor 模型核心思想（为什么能无锁高并发）]]
- [[05-Akka Typed 与经典 Untyped 的演进对比]]
- [[07-Akka Persistence（事件溯源与状态恢复）]]
