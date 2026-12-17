---
domain: Kafka
module: 生产者与可靠性
status: 已整理
interview: true
---

# 05-Kafka 消息可靠性保证（ACK 机制、ISR、HW 与 LEO）

## 一句话讲清楚
Kafka 通过**生产者 `acks` 确认级别**控制写入多少个副本才算成功，通过 **ISR（同步副本集）** 剔除掉队副本，并用 **HW（高水位）与 LEO（末端偏移量）** 严格界定消费者能读到的安全边界。

## 核心原理与底层机制

### 1. 生产者 ACK 机制（`acks` 参数）
- **`acks=0`**：Producer 发完就不管，不等 Broker 任何响应。**吞吐最高，但极易丢数据**（Broker 宕机或网络丢包直接丢失）。
- **`acks=1`（旧版默认值）**：只要 **Leader 副本**写入本地（PageCache）就返回成功，不等 Follower 同步。**折中方案，但 Leader 刚写入就宕机且 Follower 还没来得及拉取时，数据会丢失**。
- **`acks=-1` 或 `acks=all`（Kafka 3.0+ 默认值）**：Leader 必须等待 **ISR 列表中所有副本**都同步写入成功后才返回确认。配合 `min.insync.replicas >= 2`（至少 2 个副本同步），可实现**集群级别的数据不丢**。

### 2. ISR（In-Sync Replicas）同步副本集
- **AR（Assigned Replicas）**：一个 Partition 的所有副本集合（`AR = ISR + OSR`）。
- **ISR**：与 Leader 保持同步的副本集合（包含 Leader 自己）。
- **踢出与重新加入机制**：如果某个 Follower 副本长时间没有向 Leader 发起同步请求，或者同步延迟超过阈值（`replica.lag.time.max.ms`，默认 30 秒），Leader 会将其踢出 ISR（移入 OSR）；当它追上进度后，再重新加入 ISR。

### 3. HW（High Watermark）与 LEO（Log End Offset）
- **LEO（Log End Offset）**：每个副本本地日志中**下一条待写入消息的 Offset**（即当前副本已写入的最大 Offset + 1）。
- **HW（High Watermark，高水位）**：所有 **ISR 副本中最小的 LEO**。
  - **消费者可见性**：Consumer **只能消费到 HW 之前的消息**，HW 之后的消息虽然已写入 Leader，但尚未被所有 ISR 副本同步，对消费者不可见。
  - **故障截断（Truncation）**：当 Follower 宕机重启或新 Leader 选举时，副本会将本地日志截断到 HW 位置，再从新 Leader 重新拉取，以此保证所有副本的数据强一致。

## 关键设计取舍与对比

| 配置组合 | 可靠性 | 可用性 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `acks=all` + `min.insync.replicas=2` + `replication.factor=3` | **极高**（允许坏 1 台不丢数据） | **高**（坏 1 台仍可正常写入） | 金融交易、订单、核心业务日志（**生产推荐**）。 |
| `acks=all` + `min.insync.replicas=1` | **有风险**（若 ISR 只剩 Leader，退化为 `acks=1`） | **极高** | 对可用性要求极高、允许极端情况下少量丢失的场景。 |
| `acks=0` | **最低** | **极高** | 监控打点、非核心日志采集，丢几条无所谓。 |

## 常见面试追问与坑点
- **为什么有了 `acks=all`，还必须配置 `min.insync.replicas >= 2`？**
  - 因为 `acks=all` 只保证“写入当前 ISR 中的所有副本”。如果 2 个 Follower 都挂了，ISR 里就只剩下 Leader 自己，此时 `acks=all` 依然会返回成功（退化成了 `acks=1`），一旦 Leader 随后宕机，数据就会永久丢失。加上 `min.insync.replicas=2` 后，ISR 副本数不足 2 时 Broker 会直接拒绝写入并抛出 `NotEnoughReplicasException`，宁可报错也不丢数据。
- **什么是 Leader Epoch？它解决了 HW 机制的什么缺陷？**
  - 早期纯靠 HW 截断存在两个缺陷：**数据丢失**（Follower 重启时先按旧 HW 截断，若此时恰好发生 Leader 切换，刚同步的数据可能被误删）和 **数据不一致**（新旧 Leader 各自写入不同数据但 HW 相同）。Kafka 0.11 引入了 **Leader Epoch**（类似任期号 `<epoch, startOffset>`），副本重启时不再盲目按 HW 截断，而是向 Leader 查询当前 Epoch 的最新 Offset 进行精准截断，彻底解决了该问题。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[01-Kafka 核心架构与基本概念（Broker、Topic、Partition、Replica）]]
- [[04-Kafka Producer 发送流程与分区策略（拦截器、序列化、RecordAccumulator）]]
- [[06-Kafka 幂等性与事务消息原理（PID、SequenceNumber 与两阶段提交）]]
