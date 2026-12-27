---
domain: Kafka
module: 核心架构与存储引擎
status: 已整理
interview: true
---

# 103-日志存储结构、稀疏索引与清理压缩机制（Segment 与 Compaction）

## 为什么不能把所有消息塞进一个大文件

如果一个 Partition 的所有消息都追加在同一个无限增长的文件里，很快就会遇到两个致命问题：**按 Offset 查找消息需要全文件扫描**，以及**过期数据清理无法在不重写文件的前提下释放磁盘空间**。因此，Kafka 将每个 Partition 切分为多个固定大小的 **Segment（日志段）**，并配套稀疏索引与整段清理机制。

![[103-Segment物理结构与稀疏索引二分定位图.excalidraw.md]]

## Segment 物理布局与文件命名

- 每个 Partition 在磁盘上对应一个独立目录，命名格式为 `<topic>-<partitionId>`（如 `order-events-0`）。
- 目录内部由多个 **Segment** 组成，单个 Segment 默认最大 `1GB`（`log.segment.bytes`），以该段**第一条消息的绝对 Offset** 命名（20 位零填充数字，如 `00000000000000000000`）。
- 每个 Segment 包含三个核心文件：
  1. **`.log`**：实际存储消息批次内容的数据文件。
  2. **`.index`**：**Offset 稀疏索引文件**，记录 `<相对 Offset (4B), 物理文件位置 Position (4B)>` 的映射。
  3. **`.timeindex`**：**时间戳稀疏索引文件**，记录 `<时间戳 (8B), 相对 Offset (4B)>` 的映射，用于按时间点回溯消费。

## 稀疏索引与二分定位流程

Kafka 不会为每条消息都建索引（稠密索引），而是每写入一定字节数（默认 `4KB`，由 `log.index.interval.bytes` 控制）才在 `.index` 中追加一条索引项。由于索引文件体积很小，可以直接通过 **`mmap`（内存映射）** 常驻内存。

通过目标 Offset 查找消息只需 3 步：
1. **定位 Segment**：在所有 Segment 文件名（基准 Offset）构成的有序列表中**二分查找**，确定目标 Offset 落在哪个 Segment。
2. **查找稀疏索引**：在该 Segment 对应的 `.index` 文件中**二分查找**，找到**小于等于目标相对 Offset 的最大索引项**，拿到对应的物理字节偏移量 `Position`。
3. **顺序扫描 `.log`**：从 `.log` 文件的 `Position` 位置开始向后顺序扫描（最多扫描 4KB 区间），直到精确命中目标 Offset 的消息。

## 日志清理（Delete）与压实（Log Compaction）

Kafka 提供两种截然不同的后台日志清理策略（`log.cleanup.policy`）：

- **日志删除（`delete`，默认策略）**：
  - **基于时间**：默认保留 7 天（`log.retention.hours=168`），超过保留期的非活跃 Segment 直接整文件删除（`unlink`）。
  - **基于大小**：当分区总大小超过 `log.retention.bytes` 时，从最旧的 Segment 开始整段淘汰。
- **日志压缩/压实（`compact`）**：
  - 针对带有 `key` 的消息，后台 Cleaner 线程定期扫描旧 Segment，**只保留每个 `key` 最新的一条记录**，丢弃同一 `key` 的历史旧版本。
  - **墓碑消息（Tombstone）**：若某个 `key` 最新的消息 `value` 为 `null`，称为墓碑消息，表示删除该 `key`；墓碑会保留一段时间（`delete.retention.ms`）以便下游感知删除事件，随后被彻底清理。
  - **典型应用**：Kafka 内部存储消费位点的 `__consumer_offsets` 主题（详见[[303-Offset 提交机制与端到端消息语义（At-least-once 与 Exactly-once）#Offset 的存储与提交方式|__consumer_offsets]]），以及需要从头恢复最新状态的变更日志（Changelog）。

## 关键设计取舍：稠密索引 vs 稀疏索引

| 维度 | 稠密索引（每条建一条） | 稀疏索引（每 4KB 建一条） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **内存占用与查询效率** | 索引文件极大，无法全量常驻内存 | 索引极小，可直接 `mmap` 进内存 | 牺牲“最后一步在 `.log` 中最多顺序扫 4KB”的微弱成本，换取**索引全量常驻内存**的巨大收益，二分查找极快。 |
| **存储空间回收** | 按条标记删除（易产生碎片） | 按 Segment 整文件删除 | 避免在文件中间挖空导致随机写与磁盘碎片，整段 `unlink` 是 $O(1)$ 级别的零开销操作。 |

## 常见面试追问与坑点

- **`.index` 文件里为什么存“相对 Offset”而不是“绝对 Offset”？**
  - 为了**节省一半存储空间**。绝对 Offset 是 64 位长整型（8 字节），而相对 Offset（相对于该 Segment 文件名基准 Offset 的差值）只需 32 位整型（4 字节），配合 4 字节的物理位置，每条索引项仅占 8 字节，能让 `mmap` 缓存覆盖更多索引。
- **Kafka 是如何实现“按时间回溯消费”的？**
  - 依靠 `.timeindex` 文件：先根据目标时间戳在 `.timeindex` 中二分查找拿到对应的相对 Offset，再拿这个 Offset 去 `.index` 中定位物理位置 `Position`，最后去 `.log` 中顺序扫描。
