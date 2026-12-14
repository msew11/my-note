---
domain: MySQL
module: 日志系统
status: 已完成
interview: true
---

# 13-Redo Log、Undo Log 与 Binlog 的区别与作用

## 一句话讲清楚

- **Redo Log（重做日志）**：InnoDB 引擎层日志，记录数据页的**物理修改**，用于保证事务的**持久性（Durability）**和宕机后的**崩溃恢复（Crash Recovery）**。
- **Undo Log（回滚日志）**：InnoDB 引擎层日志，记录数据修改前的**逻辑逆操作**，用于保证事务的**原子性（Atomicity）**（回滚）以及实现 **MVCC（多版本并发控制）**。
- **Binlog（归档日志）**：MySQL Server 层日志，记录所有数据库表结构变更和表数据修改的**逻辑操作**，用于**主从复制（Replication）**和**基于时间点的数据恢复（PITR）**。

---

## 核心原理与底层机制

### 1. Redo Log（重做日志）

- **WAL（Write-Ahead Logging）机制**：事务提交时，先将修改写入 Redo Log 并刷盘，再在后台异步将内存中的脏页（Buffer Pool）刷新到磁盘数据文件（`.ibd`）。将随机写转化为顺序写，大幅提升写入性能。
- **物理日志**：记录的是“在某个表空间（space_id）、某个数据页（page_no）、某个偏移量（offset）做了什么修改”。
- **循环写**：Redo Log 由固定大小的日志文件组（如 `ib_logfile0`、`ib_logfile1`）组成，通过 `write pos`（当前写入位置）和 `checkpoint`（当前擦除位置，对应已刷盘的脏页）构成环形结构。当 `write pos` 追上 `checkpoint` 时，必须暂停写入并推进 `checkpoint`（触发脏页刷盘）。
- **刷盘策略（`innodb_flush_log_at_trx_commit`）**：
  - `0`：事务提交时不主动刷盘，由后台线程每秒刷一次（性能最高，宕机可能丢失 1 秒数据）。
  - `1`（默认，最安全）：每次事务提交都将 Redo Log 写入 OS Cache 并调用 `fsync` 刷入磁盘。
  - `2`：每次事务提交只写入 OS Cache，每秒由后台线程 `fsync` 刷盘（MySQL 挂了不丢，OS 宕机可能丢 1 秒数据）。

### 2. Undo Log（回滚日志）

- **逻辑日志**：记录与当前操作相反的逻辑操作。例如：`INSERT` 对应一条 `DELETE`，`DELETE` 对应一条 `INSERT`，`UPDATE` 对应一条反向 `UPDATE`。
- **两大核心作用**：
  1. **事务回滚**：当事务执行失败或显式执行 `ROLLBACK` 时，利用 Undo Log 将数据恢复到事务开始前的状态。
  2. **实现 MVCC**：当其他事务读取该行数据时，如果当前版本对读事务的 `ReadView` 不可见，InnoDB 会顺着隐藏列 `DB_ROLL_PTR`（回滚指针）遍历 Undo Log 版本链，找到第一个可见的历史版本，从而实现非锁定读（快照读）。
- **生命周期**：事务提交后，Undo Log 不会立即删除（因为可能还有其他长事务的 `ReadView` 需要读取旧版本），而是放入 Purge 队列，由后台 **Purge 线程** 在确认没有事务再需要这些历史版本后异步清理。

### 3. Binlog（归档日志）

- **Server 层通用日志**：不依赖特定存储引擎，所有引擎（InnoDB、MyISAM 等）的写操作都会记录 Binlog（仅记录已提交的事务）。
- **追加写**：写满一个文件（默认 `max_binlog_size` 为 1GB）后切换到下一个新文件，不会覆盖旧日志，因此适合做全量备份后的增量归档。
- **三种日志格式（`binlog_format`）**：
  - `STATEMENT`：记录执行的 SQL 原文。优点是日志量小；缺点是部分函数（如 `UUID()`、`NOW()`）在主从复制时可能导致数据不一致。
  - `ROW`（推荐/默认）：记录每一行数据修改前后的具体内容。优点是主从数据绝对一致；缺点是批量更新时日志量较大。
  - `MIXED`：前两者的结合，常规操作用 `STATEMENT`，可能引起不一致的操作自动切换为 `ROW`。
- **刷盘策略（`sync_binlog`）**：
  - `0`（默认早期版本）：事务提交后只写入 OS Cache，由操作系统决定何时刷盘。
  - `1`（推荐）：每次事务提交都调用 `fsync` 将 Binlog 刷入磁盘。
  - `N`：每提交 `N` 次事务才刷盘一次。

---

## 对比与选型

| 对比维度 | Redo Log（重做日志） | Undo Log（回滚日志） | Binlog（归档日志） |
| :--- | :--- | :--- | :--- |
| **所属层级** | InnoDB 存储引擎层 | InnoDB 存储引擎层 | MySQL Server 层 |
| **日志类型** | 物理日志（数据页偏移量修改） | 逻辑日志（逆向操作） | 逻辑日志（SQL 或行变更） |
| **写入方式** | 循环写（固定大小，会覆盖） | 写入回滚段（Roll Segment），可复用/Purge 清理 | 追加写（写满切换新文件，不覆盖） |
| **核心作用** | 崩溃恢复（保证持久性 D） | 事务回滚（保证原子性 A）+ MVCC | 主从复制 + 时间点恢复（PITR） |
| **记录时机** | 事务执行过程中持续写入（未提交也会写） | 事务执行修改前写入 | 事务**提交时**一次性写入 |
| **关键参数** | `innodb_flush_log_at_trx_commit` | `innodb_undo_tablespaces` | `sync_binlog`、`binlog_format` |

---

## 常见面试追问与坑点

### 1. 为什么需要两阶段提交（2PC）？
为了保证 **Redo Log 和 Binlog 的逻辑一致性**。
- **反例（先写 Redo Log 再写 Binlog）**：若 Redo Log 写完后宕机，Binlog 没写。主库重启后通过 Redo Log 恢复了该事务的数据，但从库因为没有收到 Binlog 而缺少这条数据，导致**主从不一致**。
- **反例（先写 Binlog 再写 Redo Log）**：若 Binlog 写完后宕机，Redo Log 没写。主库重启后该事务无效（回滚），但从库同步了 Binlog 并执行了该事务，同样导致**主从不一致**。
- **两阶段提交过程**：
  1. **Prepare 阶段**：写入 Redo Log，并将其状态标记为 `PREPARE`。
  2. **写 Binlog**：将事务的 Binlog 写入磁盘。
  3. **Commit 阶段**：将 Redo Log 状态更新为 `COMMIT`（事务正式提交完成）。

### 2. 两阶段提交过程中发生崩溃，MySQL 如何恢复？
重启恢复时，InnoDB 会扫描 Redo Log：
- 如果 Redo Log 状态是 `COMMIT`，直接提交。
- 如果 Redo Log 状态是 `PREPARE`，则去检查对应的事务 XID 是否存在于 Binlog 中：
  - **Binlog 中存在且完整**：说明 Binlog 已经落盘，直接提交该事务（将 Redo Log 转为 `COMMIT`）。
  - **Binlog 中不存在或不完整**：说明 Binlog 还没写完就宕机了，直接回滚该事务（利用 Undo Log）。

### 3. Redo Log 和 Binlog 都是记录修改，为什么不能只保留一个？
- **历史原因**：早期 MySQL 默认引擎是 MyISAM（不支持事务和崩溃恢复），因此 Server 层自带了 Binlog 用于归档和主从；InnoDB 作为第三方插件引入时，为了实现事务的持久性，自带了 Redo Log。
- **机制差异**：
  - Redo Log 是**循环写**的物理日志，写满会覆盖，无法保存全量历史，因此不能用于主从复制和任意时间点恢复。
  - Binlog 是**追加写**的逻辑日志，没有 `checkpoint` 概念，无法区分哪些脏页已经刷盘、哪些没有刷盘，因此无法用于崩溃恢复。

### 4. 什么是“双 1”配置？
指生产环境高可靠性配置：`innodb_flush_log_at_trx_commit = 1` 且 `sync_binlog = 1`。
- **作用**：每次事务提交都会强制将 Redo Log 和 Binlog 刷入磁盘，确保即使数据库或操作系统突然断电，也不会丢失任何已提交的事务数据。
- **代价**：每次提交都需要两次磁盘 `fsync` 操作，IO 开销较大。高并发场景下可通过 **Group Commit（组提交）** 机制将多个事务的刷盘合并为一次 `fsync`，在保证“双 1”安全性的同时提升吞吐量。

## 相关笔记
- [[00-MySQL 知识体系总览]]
