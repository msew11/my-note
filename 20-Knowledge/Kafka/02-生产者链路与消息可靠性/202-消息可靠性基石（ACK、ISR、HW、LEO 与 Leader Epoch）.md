---
domain: Kafka
module: 生产者链路与消息可靠性
status: 已整理
interview: true
---

# 202-消息可靠性基石（ACK、ISR、HW 与 LEO）

## 可靠性防线全景

Kafka 依赖操作系统 [[102-Kafka 为什么这么快（顺序写、PageCache、零拷贝与批量压缩）#磁盘顺序写与 PageCache 页缓存|PageCache 异步刷盘]] 换取高吞吐，单机断电存在丢失脏页的风险。因此，Kafka 把数据可靠性的主战场放在了**多副本协同**上：通过 `acks` 控制写入确认范围、通过 **ISR** 剔除掉队副本、通过 **HW / LEO** 划定消费安全边界，并用 **Leader Epoch** 修复历史截断缺陷。

![[202-ISR副本同步与HW、LEO及LeaderEpoch截断防丢图.excalidraw.md]]

## acks 与 min.insync.replicas 协同防丢

- **`acks=0`**：Producer 发完即认为成功，不等 Broker 任何响应。**吞吐最高，但极易丢数据**。
- **`acks=1`（旧版默认值）**：只要 **Leader 副本**写入本地 PageCache 就返回成功，不等 Follower 同步。若 Leader 刚写入就宕机且 Follower 尚未拉取，数据永久丢失。
- **`acks=-1` 或 `acks=all`（Kafka 3.0+ 默认值）**：Leader 必须等待 **ISR 列表中所有副本**都同步写入成功后才返回确认。

> [!IMPORTANT] 为什么 `acks=all` 必须配合 `min.insync.replicas >= 2`？
> `acks=all` 只保证“写入当前 ISR 中的所有副本”。如果 2 个 Follower 都挂了，ISR 里只剩 Leader 自己，此时 `acks=all` 依然会返回成功（实质退化为 `acks=1`）。配置 `min.insync.replicas=2` 后，一旦 ISR 副本数不足 2，Broker 会直接拒绝写入并抛出 `NotEnoughReplicasException`，宁可报错也不埋下丢数据隐患。

## ISR 动态踢出与重新加入

- **AR（Assigned Replicas）**：一个 Partition 的所有副本集合（`AR = ISR + OSR`）。
- **ISR（In-Sync Replicas）**：与 Leader 保持同步的副本集合（包含 Leader 自身）。
- **OSR（Out-of-Sync Replicas）**：同步落后的副本集合。
- **动态升降级**：如果某个 Follower 副本超过 `replica.lag.time.max.ms`（默认 30 秒）未向 Leader 发起同步请求或未追上最新进度，Leader 会将其踢出 ISR 移入 OSR；当它重新追上进度后，再自动加回 ISR。

## HW（高水位）与 LEO（末端偏移量）的协同推进

- **LEO（Log End Offset）**：每个副本本地日志中**下一条待写入消息的 Offset**（即已写入最大 Offset + 1）。
- **HW（High Watermark，高水位）**：所有 **ISR 副本中最小的 LEO**。
  - **消费者可见性边界**：Consumer **只能消费到 HW 之前的消息**；HW 之后的消息虽然已写入 Leader，但尚未被所有 ISR 副本同步，对消费者不可见。

## Leader Epoch 精准截断机制

早期 Kafka 纯靠 **HW** 在副本重启或切主时做日志截断（Truncation），存在两个经典缺陷：
1. **数据丢失**：Follower 重启时先按旧 HW 截断本地日志；若此时恰好发生 Leader 切换且它自己被选为新 Leader，刚同步但未更新 HW 的数据会被误删。
2. **数据不一致**：新旧 Leader 各自写入了不同内容但恰好拥有相同的 HW，Follower 截断后与新 Leader 产生分歧。

为彻底解决该问题，Kafka 0.11 引入了 **Leader Epoch**（`<epoch, startOffset>` 任期号与起始偏移量对）：副本重启或切主时不再盲目按 HW 截断，而是向新 Leader 发送 `OffsetsForLeaderEpoch` 请求查询当前 Epoch 的最新 Offset，进行**精准截断**，彻底消除了上述两类隐患。

## 常见配置组合与取舍

| 配置组合 | 可靠性 | 可用性 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `acks=all` + `min.insync.replicas=2` + `replication.factor=3` | **极高**（允许坏 1 台不丢数据） | **高**（坏 1 台仍可正常写入） | 金融交易、订单、核心业务日志（**生产推荐**） |
| `acks=all` + `min.insync.replicas=1` | **有风险**（ISR 缩为 1 时退化为 `acks=1`） | **极高** | 对可用性要求极高、允许极端情况少量丢失 |
| `acks=0` | **最低** | **极高** | 监控打点、非核心日志采集 |

## 常见面试追问与坑点

- **如果所有 ISR 副本都宕机了，此时 OSR 里有一个落后很多数据的副本，能选它当 Leader 吗？**
  - 取决于 `unclean.leader.election.enable`（默认 `false`）。设为 `false` 时，宁可该分区不可用也不允许非 ISR 副本当选，保证数据不丢；设为 `true` 则允许 OSR 副本上位，优先保可用性但会丢失大量未同步数据。
