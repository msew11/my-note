---
domain: Kafka
module: 总览
status: 已整理
interview: true
---

# 00-Kafka 知识体系总览

> [!INFO] 学习路线与阅读主线
> 建议按照 **核心架构与存储引擎（10x） → 生产者链路与消息可靠性（20x） → 消费者组与投递语义（30x） → 集群治理与线上排障（40x）** 逐层推进：先看懂分区与日志存储如何撑起百万级吞吐，再沿着消息从 Producer 到 Broker 副本再到 Consumer Group 的完整生命周期，理解“不丢、不重、有序、低抖动”背后的每一步设计取舍。

## 全局知识脉络图

![[00-Kafka 知识体系脉络图.excalidraw.md]]

## 跨模块核心因果线（读通这 4 条线就串起了全库）

1. **高吞吐与顺序存储线**：因为单个 Partition 在物理上只允许尾部追加（[[101-Kafka 架构全景与核心概念（Broker、Topic、Partition、Replica）#Topic、Partition 与 Replica 的协作模型|Partition 物理分片]]），Kafka 才能把随机写转化为[[102-Kafka 为什么这么快（顺序写、PageCache、零拷贝与批量压缩）#磁盘顺序写与 PageCache 页缓存|磁盘顺序写 + PageCache]]，并进一步通过[[103-日志存储结构、稀疏索引与清理压缩机制（Segment 与 Compaction）#Segment 物理布局与文件命名|Segment 分段]]、[[103-日志存储结构、稀疏索引与清理压缩机制（Segment 与 Compaction）#稀疏索引与二分定位流程|4KB 稀疏索引]]与[[102-Kafka 为什么这么快（顺序写、PageCache、零拷贝与批量压缩）#sendfile 零拷贝数据通路|sendfile 零拷贝]]把磁盘和网络开销压到极致。
2. **异步刷盘与副本容灾线**：为了不让同步 `fsync` 拖垮吞吐，Kafka 选择依赖 OS 异步刷盘（[[102-Kafka 为什么这么快（顺序写、PageCache、零拷贝与批量压缩）#为什么不依赖 JVM 堆内缓存与同步 fsync|PageCache 异步刷盘取舍]]），代价是单机断电可能丢数据；因此必须在集群层通过[[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）#acks 与 min.insync.replicas 协同防丢|acks=all + min.insync.replicas]]、[[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）#ISR 动态踢出与重新加入|ISR 同步副本集]]以及[[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）#Leader Epoch 精准截断机制|Leader Epoch 精准截断]]来兜底数据一致性。
3. **端到端语义与乱序防重线**：Producer 端的[[201-Producer 发送链路、RecordAccumulator 内存池与分区策略#双线程发送全景：主线程与 Sender 线程|双线程批量发送]]与重试机制可能引入重复与乱序，于是演进出[[203-幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）#单分区幂等性：PID 与 SequenceNumber|PID + SequenceNumber 单分区幂等]]与[[203-幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）#跨分区事务与两阶段提交（2PC）|TransactionCoordinator 2PC]]；而消费端只有配合[[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）#手动提交策略与最佳实践|手动提交 Offset]]与[[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）#端到端 Exactly-once 实现路径|事务绑定或下游幂等]]，才能闭环端到端语义。
4. **水平扩展与抖动治理线**：Partition 互斥消费规则决定了[[301-消费者组（Consumer Group）与分区分配策略演进#消费者组与分区的排他消费约束|Consumer 并发度上限]]；成员或分区变化会触发[[302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）#Rebalance 的五大触发条件|Rebalance]]，为消除传统 Eager 模式的全局 STW 停顿，策略从 Range/RoundRobin 演进到[[301-消费者组（Consumer Group）与分区分配策略演进#四种核心分区分配策略演进|CooperativeSticky]]并配合[[302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）#生产防抖动：Static Membership 与心跳调优|Static Membership]]；而在集群元数据层，[[401-集群元数据架构演进：从 ZooKeeper 到 KRaft 共识机制#KRaft 共识架构与 `__cluster_metadata`|KRaft]] 取代 ZooKeeper 消除了百万分区下的 Watch 风暴与切换慢问题，最终所有链路故障都收敛到[[402-Kafka 线上典型故障排查实战（积压、重复、乱序与丢失）#端到端防丢与诊断命令速查|线上排查实战]]。

---

## 01-核心架构与存储引擎
- [[101-Kafka 架构全景与核心概念（Broker、Topic、Partition、Replica）]]
- [[102-Kafka 为什么这么快（顺序写、PageCache、零拷贝与批量压缩）]]
- [[103-日志存储结构、稀疏索引与清理压缩机制（Segment 与 Compaction）]]

## 02-生产者链路与消息可靠性
- [[201-Producer 发送链路、RecordAccumulator 内存池与分区策略]]
- [[202-消息可靠性基石（ACK、ISR、HW、LEO 与 Leader Epoch）]]
- [[203-幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）]]

## 03-消费者组与投递语义
- [[301-消费者组（Consumer Group）与分区分配策略演进]]
- [[302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）]]
- [[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）]]

## 04-集群治理与线上排障
- [[401-集群元数据架构演进：从 ZooKeeper 到 KRaft 共识机制]]
- [[402-Kafka 线上典型故障排查实战（积压、重复、乱序与丢失）]]
