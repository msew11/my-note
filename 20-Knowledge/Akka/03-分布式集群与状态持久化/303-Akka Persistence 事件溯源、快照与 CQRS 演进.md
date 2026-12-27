---
domain: Akka
module: 03-分布式集群与状态持久化
status: 已整理
interview: true
---

# 303-Akka Persistence 事件溯源、快照与 CQRS 演进

无论是 [[201-层级监督策略（Supervision）与 Let It Crash 哲学#监督的四大指令（Directives）|Restart 重启]]，还是随 [[302-Cluster Sharding 分片路由与分布式定位原理|Cluster Sharding]] 迁移到新节点，Actor 的纯内存状态都会丢失。**Akka Persistence** 通过**事件溯源（Event Sourcing）**解决这一问题：它不直接覆盖修改数据库里的“当前状态”，而是把每次状态变更记录为一条不可变的“事实事件（Event）”追加写入日志（Journal）；Actor 恢复时，只需加载最近快照并重放之后的事件，就能分毫不差地重建内存状态。

![[303-AkkaPersistence事件溯源写入与快照恢复流程图.excalidraw.md]]

## 核心三要素：Command、Event 与 State

- **`Command`（命令）**：外部发给 Actor 的请求（如 `Withdraw(100)`），代表“意图”，**可能被业务规则拒绝**。
- **`Event`（事件）**：校验通过后产出的“已发生事实”（如 `Withdrawn(100)`），**不可变、过去式**，代表状态变更的唯一真相。
- **`State`（状态）**：Actor 内存中的当前业务状态，完全由历史 `Event` 逐条折叠（Apply）计算得出。

## 写入与状态更新流程（`EventSourcedBehavior`）

1. **校验命令**：Actor 收到 `Command`，根据当前内存 `State` 判断是否合法（合法则生成 `Event`，不合法则直接拒绝）。
2. **异步落盘**：将 `Event` 持久化到 **Journal（事件日志存储，如 Cassandra、PostgreSQL）**。
3. **更新内存与回复**：只有当 Journal 确认落盘成功后，Actor 才会把 `Event` 应用到内存 `State` 上，并向发送方回复结果。
   - **防乱序机制（Stash）**：在等待 Journal 异步落盘期间，如果同一 Actor 又收到新的 `Command`，Akka 会自动将其暂存到内部的 **Stash（暂存区）**，等当前事件落盘并更新完 `State` 后再依次取出处理，严格保证状态机不乱序。

## 恢复流程与快照（Snapshot）优化

当 Actor 重启或在新节点拉起时，如果一个实体运行了几年、攒了几十万条事件，每次都从第 1 条重放会极慢。**Snapshot（快照）** 就是为此而生的缓存优化：

- 可以配置每产生 N 个事件（如每 100 条）自动保存一次当前 `State` 的快照到 Snapshot Store。
- 恢复时，Akka 先加载**最新快照**，再只从 Journal 读取**快照序列号之后**的增量事件进行重放，实现毫秒级恢复。

## Event Sourcing vs 传统 CRUD 与 CQRS 演进

| 维度 | Event Sourcing（Akka Persistence） | 传统 CRUD（`UPDATE` 状态表） | 为什么这样设计？ |
| :--- | :--- | :--- | :--- |
| **写入方式** | 仅追加写（Append-only） | 原地覆盖更新（锁行/锁表） | 追加写对数据库极其友好，吞吐量高，且保留完整历史 |
| **状态恢复** | 内存计算 + 异步落盘，宕机重放 | 每次请求都需查库或靠外部缓存 | 让 Actor 保持纯内存处理的高性能，同时兼顾持久化可靠性 |
| **跨实体查询** | **弱**（事件按实体 ID 分散） | **强**（SQL `JOIN` / `WHERE`） | 单个实体内部极快，全局聚合查询必须配合 CQRS |

### 读写分离（CQRS）与 Akka Projection
由于 Event Sourcing 只适合按 `entityId` 点查，无法直接做“查询所有余额大于 1000 的账户”这类全局检索，生产中通常会配合 **Akka Projection（投影）** 实现 **CQRS（命令查询职责分离）**：
- **写端**：`EventSourcedBehavior` 专注处理命令、校验业务并追加事件到 Journal。
- **读端**：Projection 异步订阅 Journal 中的事件流，将其转换并写入适合查询的读库（如 MySQL 宽表、Elasticsearch），供前端或报表查询。

## 工程实战：游戏服务端为什么常以“内存状态 + 异步落库”替代事件溯源？

- **事件溯源的痛点**：游戏内状态变更极高频（移动、战斗、资源扣减等），如果每次变更都追加写一条 Event 日志，存储膨胀极快且重启重放耗时太长。
- **常见替代方案（启动全量加载 + 异步子 Worker 落库）**：
  - **启动时**：Actor 通过 `startLoad()` 从 MySQL / Redis 一次性加载全量状态到内存；
  - **运行时**：直接在 Actor 内存里无锁修改状态，再将耗时 I/O 交给挂载的 `dbIo` / `redisIo` 子 Worker 异步持久化，并在停服时配合优雅关闭（参见 [[401-Akka 游戏服务端架构实战与常见坑点排查#Cluster 滚动升级与优雅停服（Coordinated Shutdown）|Coordinated Shutdown]]）完成最终刷盘，在吞吐量和恢复速度上更适合游戏场景。

## 常见面试追问与坑点

1. **事件已经写进 Journal 了，后来业务需求变了、字段改了，老事件反序列化失败怎么办？**
   - **事件一旦落盘绝对不可修改**。解决版本演进的标准做法是：使用向后兼容的序列化格式（如 Protobuf），或者在 Akka 中配置 **`EventAdapter`**，在读取老版本事件时自动将其向上转换（Upcast）为新版本结构。
2. **Snapshot 保存失败了，会导致数据丢失吗？**
   - **不会**。Snapshot 只是为了加速恢复的“缓存优化”，**Journal 才是唯一的数据真相来源（Source of Truth）**。Snapshot 失败最多只是下次恢复时多往回重放几条事件而已。
3. **既然事件落盘是异步的，那如果落盘时数据库挂了（写入超时），Actor 会怎样？**
   - 默认情况下，Journal 写入失败会触发 Actor **直接 `Stop` 或抛出异常交由监督策略处理**（因为此时无法确定事件到底有没有写成功，继续处理后续命令会导致内存状态与磁盘不一致）。
