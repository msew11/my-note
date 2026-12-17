---
domain: Kafka
module: 总览
status: 骨架已建
interview: true
---

# 00-Kafka 知识体系总览

> [!INFO] 学习路线
> 按照 **核心架构与存储原理 → 生产者与可靠性 → 消费者与 Rebalance → 高可用演进与线上实战** 的顺序逐篇攻克，做到“既能用得顺手，也能讲清底层设计与面试深挖”。

## 模块一：核心架构与存储原理
- [[01-Kafka 核心架构与基本概念（Broker、Topic、Partition、Replica）]]
- [[02-Kafka 为什么这么快（顺序写、零拷贝、PageCache 与批量压缩）]]
- [[03-Kafka 日志存储结构与索引机制（Segment、稀疏索引与日志清理）]]

## 模块二：生产者（Producer）与可靠性
- [[04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）]]
- [[05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）]]
- [[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）]]

## 模块三：消费者（Consumer）与 Rebalance
- [[07-Kafka 消费者组与分区分配策略（Range、RoundRobin、Sticky）]]
- [[08-Kafka Rebalance 触发条件、流程与避免策略（Coordinator 与 CooperativeSticky）]]
- [[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）]]

## 模块四：高可用、选型与线上实战
- [[10-Kafka 集群元数据管理演进（ZooKeeper 到 KRaft 共识机制）]]
- [[11-Kafka 常见线上问题排查（消息积压、重复消费、消息乱序与数据丢失）]]
