---
domain: Kafka
module: 核心架构与存储
status: 已整理
interview: true
---

# 03-Kafka 日志存储结构与索引机制（Segment、稀疏索引与日志清理）

## 一句话讲清楚
Kafka 把每个 Partition 的无限消息流切分成多个固定大小的 **Segment（日志段）**，通过**稀疏索引（`.index` / `.timeindex`）+ 二分查找**实现毫秒级消息定位，并通过后台线程定期清理过期或重复数据。

## 核心原理与底层机制

### 1. 物理目录与 Segment 结构
- 每个 Partition 在磁盘上对应一个独立文件夹（命名格式：`<topic>-<partitionId>`）。
- 文件夹内部由多个 **Segment（日志段）** 组成，每个 Segment 默认最大 `1GB`（`log.segment.bytes`），以该段**第一条消息的 Offset** 命名（20 位数字，如 `00000000000000000000`）。
- 每个 Segment 包含三个核心文件：
  1. **`.log`**：实际存储消息内容的数据文件。
  2. **`.index`**：**Offset 稀疏索引文件**，记录 `<相对 Offset, 物理文件位置 Position>` 的映射。
  3. **`.timeindex`**：**时间戳稀疏索引文件**，记录 `<时间戳, 相对 Offset>` 的映射，用于按时间回溯消费。

### 2. 稀疏索引与消息定位流程
- **为什么用稀疏索引**：Kafka 不会为每条消息都建索引，而是每写入一定字节数（默认 `4KB`，`log.index.interval.bytes`）才在 `.index` 中记录一条索引。索引文件体积很小，可以直接通过 **`mmap`（内存映射）** 加载到内存中。
- **通过 Offset 查找消息的 3 步**：
  1. **定位 Segment**：根据目标 Offset，在所有 Segment 文件名（基准 Offset）中**二分查找**，确定消息落在哪个 Segment。
  2. **查找稀疏索引**：在对应 `.index` 文件中**二分查找**，找到**小于等于目标 Offset 的最大索引项**，拿到对应的物理偏移量 `Position`。
  3. **顺序扫描 `.log`**：从 `.log` 文件的 `Position` 位置开始向后顺序扫描，直到找到目标 Offset 的消息。

### 3. 日志清理机制（Log Retention & Compaction）
- **日志删除（Delete，默认策略）**：
  - **基于时间**：默认保留 7 天（`log.retention.hours=168`），超时段直接整文件删除。
  - **基于大小**：超过 `log.retention.bytes` 限制时，从最旧的 Segment 开始删除。
- **日志压缩（Compact）**：
  - 针对有 `key` 的消息，后台线程定期合并旧 Segment，**只保留每个 `key` 最新的一条记录**（如果最新记录的 value 为 `null`，称为“墓碑消息”，表示删除该 key，保留一段时间后彻底清理）。
  - 典型场景：Kafka 内部存储消费位点的 `__consumer_offsets` 主题，以及需要恢复最新状态的变更日志（Changelog）。

## 关键设计取舍与对比

| 设计点 | 稠密索引（每条都建） | 稀疏索引（每 4KB 建一条） | 为什么这样设计 |
| :--- | :--- | :--- | :--- |
| **内存占用与查询效率** | 索引文件极大，无法全量常驻内存 | 索引极小，可直接 `mmap` 进内存 | 牺牲了“最后一步在 `.log` 中最多扫描 4KB”的微弱成本，换取了**索引全量常驻内存**的巨大收益，二分查找极快。 |
| **存储清理方式** | 按条标记删除 | 按 Segment 整文件删除 | 避免在文件中间挖空导致磁盘碎片和随机写，整段删除（`unlink`）是 $O(1)$ 级别的零开销操作。 |

## 常见面试追问与坑点
- **`.index` 文件里存的为什么是“相对 Offset”而不是“绝对 Offset”？**
  - 为了**省空间**。绝对 Offset 是 64 位长整型（8 字节），而相对 Offset（相对于该 Segment 文件名基准 Offset 的差值）只需要 32 位整型（4 字节），索引体积直接减半。
- **Kafka 为什么支持“按时间回溯消费”？**
  - 依靠 `.timeindex` 文件。先根据目标时间戳在 `.timeindex` 中二分查找拿到相对 Offset，再拿这个 Offset 去 `.index` 中找物理位置，最后去 `.log` 中顺序扫描。

## 相关笔记
- [[00-Kafka 知识体系总览]]
- [[02-Kafka 为什么这么快（顺序写、零拷贝、PageCache 与批量压缩）]]
- [[09-Kafka Offset 提交机制与消息语义（At-least-once、Exactly-once）]]
