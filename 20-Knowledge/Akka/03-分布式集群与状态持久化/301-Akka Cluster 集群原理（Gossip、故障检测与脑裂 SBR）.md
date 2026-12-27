---
domain: Akka
module: 03-分布式集群与状态持久化
status: 已整理
interview: true
---

# 301-Akka Cluster 集群原理（Gossip、故障检测与脑裂 SBR）

当单机 Actor 无法满足业务容量或高可用要求时，Akka 的“位置透明”特性使其能够平滑延伸到多机集群。**Akka Cluster** 不依赖 ZooKeeper 或 etcd 等外部协调器，而是通过**去中心化的 Gossip 协议**、**Phi 动态故障检测**与 **Split Brain Resolver（SBR）脑裂解决器**，在节点间自组织出一个高可用的容错集群。

![[301-AkkaCluster成员状态机与SBR脑裂裁决图.excalidraw.md]]

## 去中心化成员管理：Gossip 协议与矢量时钟

Akka Cluster 没有独立的 Master 节点，所有节点地位平等：

- **成员状态机**：节点加入和退出遵循严格的状态流转：`Joining` → `Up` → `Leaving` → `Exiting` → `Removed`（异常失联时进入 `Unreachable`，被裁决后转为 `Down` 再 `Removed`）。
- **流言传播**：每个节点每秒随机挑选几个邻居交换自己知道的“集群成员视图”，配合**矢量时钟（Vector Clock）**解决并发修改冲突，几轮传播后全网状态最终一致。
- **Leader 角色**：Gossip 收敛后，集群会按确定性规则（如地址排序最小的 `Up` 节点）选出一个逻辑上的 Leader，负责把 `Joining` 节点正式提升为 `Up`，或把 `Exiting` 节点推进到 `Removed`。

### 为什么用 Gossip 协议，而不是 ZooKeeper / etcd？
- **无外部强依赖**：Akka 追求“Self-contained（自包含）”架构，不需要为了组集群而额外运维一套 ZooKeeper。
- **AP 优先与自治**：没有外部协调器的单点瓶颈。代价是成员状态是**最终一致**的（需要短暂收敛时间），且在网络分区时必须依赖 SBR 来避免“双主”脑裂。

## 故障检测：Phi Accrual Failure Detector

传统的固定超时时间（例如“3 秒没心跳就判死”）在网络偶发抖动时极易误判。Akka 采用 **Phi Accrual Failure Detector（动态嫌疑度检测）**：

- 它不直接给出“死/活”的二元判断，而是统计历史心跳间隔的正态分布，动态计算当前失联的嫌疑度 $\Phi$（Phi）。
- 当 $\Phi$ 超过阈值（默认 `8.0`）时，节点被标记为 `Unreachable`（不可达），**暂停**部分集群动作（如 Leader 不会在存在 `Unreachable` 节点时提升新成员），等待网络恢复或交由 SBR 裁决。

## 脑裂解决器（Split Brain Resolver, SBR）

当集群因网络分区被劈成两半时，两边都以为对方挂了。如果不做处理，两侧都会各自独立运行，导致集群单例或 [[302-Cluster Sharding 分片路由与分布式定位原理|Cluster Sharding]] 出现**双写撕裂**。**SBR** 会按预设策略让少数派节点主动自杀（Down 自己）：

- **`keep-majority`（保留多数派，最常用）**：统计当前可见节点数是否严格大于集群总节点数的一半。少数派主动 Down 自己并退出集群，多数派继续服务。
- **`keep-oldest`（保留最老节点）**：保留集群中运行时间最长的节点所在的那一侧（常用于配合集群单例）。

### 生产实战：SBR `keep-majority` 的“奇数节点”原则
生产环境开启 `SplitBrainResolverProvider` 并使用 `keep-majority` 策略时，集群节点数应尽量配成**奇数（如 3、5 台）**。若配成偶数（如 2 台），一旦对半脑裂（1 vs 1），`keep-majority` 遇到平局时会把**两侧全部 Down 掉**以保数据安全，导致整个集群停服。

## 常见面试追问与坑点

1. **集群发生网络分区（脑裂）时，如果不配置 SBR 会有什么严重后果？**
   - **状态双写撕裂**。如果启用了 Cluster Sharding，分区两侧的 `ShardCoordinator` 会各自在自己那半边集群里把同一个业务实体（如 `Player-1001`）拉起来，导致同一份数据在两个节点上同时被修改。**生产环境必须开启 SBR**。
2. **节点被标记为 `Unreachable` 后，会自动恢复为 `Reachable` 吗？**
   - **会**。只要在 SBR 触发 `Down` 裁决之前网络恢复、心跳重新到达，Phi 值下降，节点就会自动恢复为 `Reachable`；一旦被 SBR 标记为 `Down`，则不可逆转，必须重启节点才能重新加入集群。
