---
domain: Akka
module: 总览
status: 已整理
interview: true
---

# 00-Akka 知识体系总览

> [!INFO] 学习路线与阅读主线
> 建议按照 **Actor 模型与并发基石（10x） → 容错体系与编程范式（20x） → 分布式集群与状态持久化（30x） → 工程实战与线上治理（40x）** 逐层推进：先理解“状态独占 + 异步消息 + 调度解耦”如何实现无锁高并发，再掌握“Let It Crash 监督树 + 类型安全状态机”的容错与建模能力，最后深入“去中心化集群、分片路由、事件溯源”以及游戏服务端生产治理。

## 全局知识脉络图

![[00-Akka 知识体系脉络图.excalidraw.md]]

## 跨模块核心因果线（读通这 4 条线就串起了全库）

1. **无锁并发与调度线**：因为每个 Actor 独占私有状态、只通过不可变消息通信（[[101-Actor 模型核心思想与无锁高并发原理#Actor 的三大核心要素：状态、邮箱与行为|Actor 隔离模型]]），所以需要 [[102-Actor 生命周期、Mailbox 与消息传递语义#Mailbox（邮箱）机制与队列选型|Mailbox]] 串行化并发请求；而数百万 Actor 不能独占 OS 线程，因此由 [[103-Dispatcher 调度器、ForkJoinPool 与内存可见性#解耦：Actor、Mailbox 与线程的协作流程|Dispatcher + ForkJoinPool]] 按 `throughput` 批量调度并依靠 Happens-Before 保证内存可见性。
2. **容错与状态机演进线**：高并发下与其用 `try-catch` 掩盖半损坏状态，不如让叶子 Actor 崩溃并交由父 Actor 按 [[201-层级监督策略（Supervision）与 Let It Crash 哲学#监督的四大指令（Directives）|四大监督指令]] 局部重启；为了把发错消息和 `sender()` 丢失的坑消灭在编译期，[[202-Akka Typed 类型安全演进与行为状态机（Behavior）#类型安全的消息契约与显式 `replyTo`|Akka Typed]] 用 `ActorRef[T]`、`replyTo` 和不可变 `Behavior[T]` 取代了 Classic Untyped，并将默认监督改为 `Stop`。
3. **分布式扩展与持久化线**：位置透明的消息机制天然延伸到多机——[[301-Akka Cluster 集群原理（Gossip、故障检测与脑裂 SBR）#去中心化成员管理：Gossip 协议与矢量时钟|Akka Cluster]] 用 Gossip 协议与 Phi 故障检测组网、用 SBR 解决脑裂；在此之上，[[302-Cluster Sharding 分片路由与分布式定位原理#三层映射架构：Entity → Shard → Node|Cluster Sharding]] 通过 `Entity → Shard → Node` 三级映射实现海量有状态实体的透明路由与再平衡；而实体重启或迁移时的状态丢失，则靠 [[303-Akka Persistence 事件溯源、快照与 CQRS 演进#写入与状态更新流程（`EventSourcedBehavior`）|Akka Persistence 事件溯源与快照]] 恢复（游戏服则常以“启动全量加载 + 异步子 Worker 落库”替代）。
4. **生产治理与稳定性线**：理论落地到线上高并发（尤其是游戏服务端）时，任何把阻塞 I/O 写进默认 Dispatcher、热点/单例 Actor 过载、无界 Mailbox 内存膨胀或未配置优雅停服的行为都会引发雪崩，这正是 [[401-Akka 游戏服务端架构实战与常见坑点排查#阻塞 I/O 拖垮默认 Dispatcher 的隔离与排查|工程实战与线上治理]] 重点解决的问题。

---

## 01-Actor 模型与并发基石
- [[101-Actor 模型核心思想与无锁高并发原理]]
- [[102-Actor 生命周期、Mailbox 与消息传递语义]]
- [[103-Dispatcher 调度器、ForkJoinPool 与内存可见性]]

## 02-容错体系与编程范式
- [[201-层级监督策略（Supervision）与 Let It Crash 哲学]]
- [[202-Akka Typed 类型安全演进与行为状态机（Behavior）]]

## 03-分布式集群与状态持久化
- [[301-Akka Cluster 集群原理（Gossip、故障检测与脑裂 SBR）]]
- [[302-Cluster Sharding 分片路由与分布式定位原理]]
- [[303-Akka Persistence 事件溯源、快照与 CQRS 演进]]

## 04-工程实战与线上治理
- [[401-Akka 游戏服务端架构实战与常见坑点排查]]
