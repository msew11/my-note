---
domain: Kafka
module: 核心架构与存储
status: 已整理
interview: true
---

# 01-Kafka 核心架构与基本概念（Broker、Topic、Partition、Replica）

## 一句话讲清楚
Kafka 是一个基于**发布-订阅模式**的分布式流处理与消息队列系统，它把逻辑上的消息分类（Topic）拆分成多个物理分片（Partition）分散存储在不同的服务节点（Broker）上，并通过多副本（Replica）保证高可用。

## 核心原理与底层机制

### 1. 四大核心组件与层级关系
- **Broker（服务节点）**：一个独立的 Kafka 服务器实例。多个 Broker 组成一个 Kafka 集群，各自负责一部分分区数据的读写与存储。
- **Topic（主题）**：消息的**逻辑分类**（类似数据库里的“表”），生产者往指定 Topic 发消息，消费者从指定 Topic 订阅消息。
- **Partition（分区）**：Topic 的**物理分片**（类似分库分表后的“分片”）。一个 Topic 可以有 1 个或多个 Partition，分布在不同 Broker 上：
  - **有序性边界**：Kafka 只保证**单个 Partition 内**消息严格有序（按写入顺序追加），不保证跨 Partition 的全局有序。
  - **并行度基础**：Partition 是 Kafka 水平扩展和并发读写的最小单位。
- **Replica（副本）**：每个 Partition 可以配置多个副本（通常为 3），分布在不同 Broker 上实现容灾：
  - **Leader 副本**：唯一对外提供**读和写**服务的副本（注：Kafka 2.4+ 支持 Follower 副本就近读，但默认仍由 Leader 承担读写）。
  - **Follower 副本**：只从 Leader 异步拉取数据做备份，平时不直接对客户端提供服务；当 Leader 宕机时，从同步队列（[[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）#2. ISR（In-Sync Replicas）同步副本集|ISR]]）中选举新 Leader。

### 2. 生产者与消费者模型
- **Producer（生产者）**：将消息发送到指定 Topic，通过[[04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）#2. 分区策略（Partitioner）|分区策略]]决定消息落入哪个 Partition。
- **Consumer（消费者）与 Consumer Group（消费者组）**：
  - 同一消费者组内的多个消费者**共同分摊**一个 Topic 的所有 Partition（点对点/竞争消费），且**同一时刻一个 Partition 只能被同组内的一个消费者消费**。
  - 不同消费者组之间相互独立，各自消费一份完整的 Topic 数据（发布-订阅/广播模式）。

### 3. 集群协调与元数据
- 早期版本依赖 ZooKeeper 存储集群元数据（Broker 列表、Topic/Partition 分布、Controller 选举等）；Kafka 2.8+ 引入并逐步全面转向自研的 [[10-Kafka 集群元数据管理演进（ZooKeeper 到 KRaft 共识机制）|KRaft 共识机制]]，去掉了对外部 ZooKeeper 的依赖。

## 关键设计取舍与对比

| 设计点 | Kafka 的选择 | 为什么这样设计 |
| :--- | :--- | :--- |
| **Topic 与 Partition 分离** | 逻辑 Topic 拆分为物理 Partition | 如果一个 Topic 只能存放在一台机器上，单机磁盘和网卡会成为瓶颈；拆分为 Partition 后，一个 Topic 的流量和存储可以水平扩展到整个集群。 |
| **仅保证单 Partition 有序** | 不做跨分区全局有序 | 全局有序意味着所有消息必须经过单点串行排队，吞吐量会急剧下降；业务上通过将同一 `key`（如 `orderId`）路由到同一 Partition，即可低成本满足局部有序。 |
| **默认仅 Leader 读写** | 读写请求集中于 Leader 副本 | 读写都走 Leader 可以天然避免主从复制延迟导致的“读到旧数据”问题，简化一致性模型；而通过将不同 Partition 的 Leader 打散到不同 Broker，依然能实现集群负载均衡。 |

## 常见面试追问与坑点
- **为什么 Kafka 一个 Partition 同一时间只能被同组内的一个 Consumer 消费？**
  - 为了保证分区内消息的**消费顺序**和简化 Offset 管理。如果允许同组多个 Consumer 并发消费同一个 Partition，消息处理速度不同会导致乱序，且无法用单一的 [[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）|Offset]] 游标标记消费进度。
- **Partition 数量是不是越多越好？**
  - 不是。Partition 越多虽然并发度越高，但会带来显著开销：① 每个 Partition 对应一套本地磁盘文件和文件句柄（FD）；② 集群元数据膨胀，Controller 选举和 [[08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）|Rebalance]] 耗时变长；③ 生产者端内存缓冲区（[[04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）#3. RecordAccumulator（消息累加器）|RecordAccumulator]]）按 Partition 切分，分区过多会导致批次变小、吞吐下降或内存占用飙升。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）]]
- [[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）]]
- [[07-Kafka 消费者组与分区分配策略（Range、RoundRobin、Sticky）]]
- [[10-Kafka 集群元数据管理演进（ZooKeeper 到 KRaft 共识机制）]]
