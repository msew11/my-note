---
domain: Kafka
module: 核心架构与存储引擎
status: 已整理
interview: true
---

# 101-Kafka 架构全景与核心概念（Broker、Topic、Partition、Replica）

## 核心定位：分布式日志型消息引擎

传统消息队列往往把消息视为“阅后即焚”的临时任务，而 Kafka 从设计之初就把自己定位为**分布式、可持久化、可水平扩展的提交日志（Commit Log）系统**。消息写入后不会因为被消费而立即删除，而是按配置保留一定时间或容量，供多个独立业务方以不同速度重复订阅与回溯。

![[101-Kafka核心架构与Topic分区副本拓扑图.excalidraw.md]]

## Topic、Partition 与 Replica 的协作模型

1. **Broker（服务节点）**：一个独立的 Kafka 服务器实例。多个 Broker 组成集群，各自托管一部分分区的磁盘文件并处理客户端的网络请求。
2. **Topic（主题）**：消息的**逻辑分类**（类似数据库中的“表”）。Producer 向指定 Topic 写入消息，Consumer 订阅指定 Topic 拉取消息。
3. **Partition（分区）**：Topic 的**物理分片**。一个 Topic 可以拆分为 1 个或多个 Partition，分散存储在不同的 Broker 上：
   - **水平扩展基础**：单机磁盘容量与网卡带宽有限，拆分 Partition 后，单个 Topic 的吞吐量与存储空间可以线性扩展到整个集群。
   - **局部有序边界**：每个 Partition 内部是一个严格追加写（Append-Only）的有序队列，每条消息拥有单调递增的偏移量（Offset）；**Kafka 只保证单 Partition 内严格有序，不保证跨 Partition 的全局有序**。
4. **Replica（副本）**：每个 Partition 可以配置多个副本（生产通常为 3），分布在不同 Broker 上实现高可用：
   - **Leader 副本**：默认唯一对外提供**读和写**服务的副本（Kafka 2.4+ 支持 Follower 就近读 `Follower Fetching`，但写入始终由 Leader 承担）。
   - **Follower 副本**：只从 Leader 异步拉取数据做备份，不直接处理写请求；当 Leader 宕机时，集群从同步副本集（[[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）#ISR 动态踢出与重新加入|ISR]]）中选举新 Leader 接管服务。

## 生产者、消费者组与集群协调

- **Producer（生产者）**：通过[[201-Producer 发送链路、RecordAccumulator 内存池与分区策略#分区策略（Partitioner）|分区策略]]决定消息落入哪个 Partition，并在底层批量打包发送。
- **Consumer Group（消费者组）**：
  - **点对点/竞争消费**：同一消费者组内的多个 Consumer 共同分摊一个 Topic 的所有 Partition，且**同一时刻一个 Partition 只能被同组内的一个 Consumer 消费**（详见[[301-消费者组（Consumer Group）与分区分配策略演进#消费者组与分区的排他消费约束|排他消费约束]]）。
  - **发布-订阅/广播**：不同 Consumer Group 之间相互独立，各自维护自己的消费位点（[[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）|Offset]]），互不干扰地消费同一份 Topic 数据。
- **集群元数据协调**：早期版本依赖外部 ZooKeeper 存储 Broker 列表、Topic/Partition 分布与 Controller 选举；Kafka 2.8+ 引入并逐步全面转向内置的[[401-集群元数据架构演进：从 ZooKeeper 到 KRaft 共识机制|KRaft 共识机制]]，彻底去除了外部 ZooKeeper 依赖。

## 关键设计取舍：为什么这样设计

| 设计点 | Kafka 的选择 | 背后的工程权衡 |
| :--- | :--- | :--- |
| **Topic 与 Partition 分离** | 逻辑 Topic 拆分为物理 Partition | 若一个 Topic 只能落在单台机器，单机硬件会成为死穴；拆分为 Partition 后，读写负载与存储容量可打散到集群所有节点。 |
| **仅保证单 Partition 有序** | 放弃跨分区全局有序 | 全局有序意味着所有消息必须经过单点串行排队，无法水平扩展；业务上只需将同一 `key`（如 `orderId`）路由到同一 Partition，即可低成本满足局部有序。 |
| **默认仅 Leader 读写** | 读写集中于 Leader 副本 | 读写同源天然避免了主从复制延迟导致的“读到旧数据”问题，极大简化一致性模型；通过把不同 Partition 的 Leader 均匀打散到各 Broker，依然能实现集群负载均衡。 |

## 常见面试追问与坑点

- **为什么一个 Partition 同一时间只能被同组内的一个 Consumer 消费？**
  - 为了保证分区内消息的**消费顺序**并简化 Offset 管理。如果允许同组多个 Consumer 并发消费同一个 Partition，不同消费者的处理速度差异会导致消息乱序，且无法用单一的 Offset 游标记录消费进度。
- **Partition 数量是不是越多越好？**
  - 不是。Partition 过多会带来三类显著开销：① 每个 Partition 对应一套本地磁盘文件（`.log`/`.index`/`.timeindex`）与文件句柄（FD）；② 集群元数据膨胀，Controller 选举与[[302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）|Rebalance]] 耗时变长；③ Producer 端[[201-Producer 发送链路、RecordAccumulator 内存池与分区策略#RecordAccumulator 与 BufferPool 内存池|RecordAccumulator]] 按 Partition 切分队列，分区过多会导致单批次变小、内存碎片化甚至吞吐下降。
