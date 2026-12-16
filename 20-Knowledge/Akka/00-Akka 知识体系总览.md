---
domain: Akka
module: 总览
status: 骨架已建
interview: true
---

# 00-Akka 知识体系总览

> [!INFO] 学习路线
> 按照 **Actor 模型与核心机制 → 容错与状态管理 → 分布式与集群架构** 的顺序逐篇攻克，理清“无锁并发、消息驱动、Let It Crash 容错与分布式分片”的底层逻辑。

## 模块一：Actor 模型与核心机制
- [[01-Actor 模型核心思想（为什么能无锁高并发）]]
- [[02-Akka Actor 生命周期、Mailbox 与消息传递]]
- [[03-Dispatcher 调度器与线程模型（ForkJoinPool）]]

## 模块二：容错与状态管理
- [[04-监督策略（Supervision）与 Let It Crash 哲学]]
- [[05-Akka Typed 与经典 Untyped 的演进对比]]

## 模块三：分布式与集群架构
- [[06-Akka Cluster 集群原理（Gossip 协议与分片 Sharding）]]
- [[07-Akka Persistence（事件溯源与状态恢复）]]
