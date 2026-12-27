---
domain: Kafka
module: 消费者组与投递语义
status: 已整理
interview: true
---

# 302-Rebalance 触发机制、协议流程与增量协作优化（CooperativeSticky）

## Rebalance 的五大触发条件

Rebalance（重平衡）是消费者组内**重新分配 Partition 归属权**的协议过程。以下五种情况会触发 Rebalance：
1. **组成员数量变化**：新 Consumer 加入组，或旧 Consumer 主动退出/宕机。
2. **订阅的 Topic 数量变化**：例如使用正则表达式订阅 Topic 时，新增了匹配的 Topic。
3. **订阅 Topic 的 Partition 数量变化**：运维人为扩容了分区数。
4. **心跳超时**：Consumer 未能在 `session.timeout.ms`（默认 45 秒）内向 Coordinator 发送心跳（`heartbeat.interval.ms` 默认 3 秒），被判定为死亡。
5. **消费处理超时**：Consumer 两次调用 `poll()` 的间隔超过了 `max.poll.interval.ms`（默认 5 分钟），Coordinator 认为该消费者“假死”，将其踢出组。

![[302-Eager停顿与CooperativeSticky增量Rebalance对比图.excalidraw.md]]

## GroupCoordinator 与客户端协议交互流程

- **GroupCoordinator**：运行在 Broker 上的协调者（每个消费组根据 `hash(group.id) % __consumer_offsets分区数` 确定所属 Broker）。
- **四步核心交互**：
  1. **FindCoordinator**：Consumer 启动时向任意 Broker 询问自己所属的 GroupCoordinator 地址。
  2. **JoinGroup**：所有 Consumer 向 Coordinator 发送入组请求，Coordinator 选出**第一个发请求的 Consumer 作为 Group Leader**，并把完整成员列表发给它。
  3. **SyncGroup**：**Group Leader（客户端）** 根据配置的[[301-消费者组（Consumer Group）与分区分配策略演进#四种核心分区分配策略演进|分区分配策略]]计算出分配方案，通过 `SyncGroup` 请求发回给 Coordinator，再由 Coordinator 广播给所有成员。
  4. **Heartbeat**：进入正常消费阶段，各成员后台定期发送心跳维持租约。

## Eager STW 痛点与 CooperativeSticky 增量优化

- **Eager 模式（传统一刀切）**：一旦触发 Rebalance，所有 Consumer 必须**先全部放弃手中持有的分区**，整个消费组进入“Stop-The-World（STW）”停摆状态，等全量重新分配完成后再恢复消费。在大集群下会造成数十秒的消费停顿与重复消费风暴。
- **CooperativeSticky 模式（增量两轮重平衡）**：
  - **第一轮**：各 Consumer 汇报当前持有的分区，Coordinator 与 Group Leader 计算出需要迁移的分区，通知相关 Consumer **仅释放需要交出的那部分分区**，其余未受影响的分区**全程继续正常消费**。
  - **第二轮**：只针对刚释放出来的少数分区重新分配给新成员，彻底消除了全局 STW。

## 生产防抖动：Static Membership 与心跳调优

- **启用静态成员（Static Membership）**：为每个 Consumer 配置固定的 `group.instance.id`，并适当调大 `session.timeout.ms`。当 Consumer 因发布重启短暂离线时，只要在超时窗口内重新上线，Coordinator 会直接把原分区还给它，**完全不触发 Rebalance**。
- **区分“真死”与“处理慢”**：
  - 适当调大 `max.poll.interval.ms`（如 10 分钟）或调小 `max.poll.records`（默认 500，可降至 50~100），确保单批消息一定能在超时前处理完。
  - 消费逻辑尽量轻量化，避免在 `poll()` 主线程里执行耗时同步 IO（如慢 SQL、外部 HTTP 调用）。

## 常见面试追问与坑点

- **为什么分区分配方案是由客户端（Group Leader）来算，而不是由 Broker（Coordinator）直接算？**
  - 为了**解耦与扩展性**。Broker 无需感知客户端五花八门的自定义分配策略，用户只需在客户端实现 `PartitionAssignor` 接口即可热插拔，Broker 只负责中转分配结果。
- **Rebalance 期间最容易引发什么线上问题？**
  - **重复消费**（未及时提交的 Offset 丢失，新接手的消费者从旧 Offset 重新拉取）与 **消息积压**（Eager 模式下全组暂停消费）。
