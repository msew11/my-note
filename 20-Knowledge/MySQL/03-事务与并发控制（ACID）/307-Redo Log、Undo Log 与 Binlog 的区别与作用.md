---
domain: MySQL
module: 事务与并发控制（ACID）
status: 已整理
interview: true
---

# 307-Redo Log、Undo Log 与 Binlog 的区别与作用

MySQL 一次数据更新背后，同时牵动着三份日志：**Redo Log、Undo Log 和 Binlog**。它们绝不是功能重叠的冗余设计，而是分属 [[101-MySQL 逻辑架构与一条 SQL 的执行流程#两层插件式架构：Server 层与存储引擎层|Server 层与 InnoDB 引擎层]]、各司其职的三驾马车——本篇聚焦三者的定位、结构、格式与刷盘参数，关于它们如何通过两阶段提交协同保证崩溃与主从一致，见 [[308-WAL 机制与两阶段提交#两阶段提交（2PC）：如何保证 Redo Log 与 Binlog 一致|WAL 与两阶段提交]]。

---

## 三大核心日志的分工全景

- **Redo Log（重做日志）**：InnoDB 引擎层**物理日志**，负责**崩溃恢复（Crash Recovery）**，兜底事务的 [[301-事务的 ACID 特性与实现机制#ACID 的因果关系：A、I、D 是手段，C 是目的|持久性（D）]]。
- **Undo Log（回滚日志）**：InnoDB 引擎层**逻辑日志**，记录修改前的逆操作，负责**事务回滚（原子性 A）**与支撑 [[303-MVCC 底层原理（ReadView 与版本链）#MVCC 三大核心组件：隐藏列、Undo 版本链与 ReadView|MVCC 多版本并发读]]。
- **Binlog（归档日志）**：MySQL Server 层**逻辑日志**，记录所有已提交的表结构与数据变更，负责 [[401-MySQL 主从复制原理与主从延迟解决方案#主从复制核心架构：三线程与双日志流转|主从复制]] 与**基于时间点的数据恢复（PITR）**。

---

## Redo Log、Undo Log 与 Binlog 底层机制拆解

### 1. Redo Log（重做日志）
- **记录形态（物理页补丁）**：记录“在哪个表空间（`space_id`）、哪个数据页（`page_no`）、哪个字节偏移量（`offset`）改成了什么值”。一条几十字节的记录即可还原 16KB 整页的增量修改。
- **环形循环写**：由固定大小的日志文件组（8.0.30+ 为 `#innodb_redo` 目录下的环形文件）组成，内部靠两个指针维护：
  - **`write pos`**：当前日志顺序写到的位置；
  - **`checkpoint`**：对应已刷盘脏页的安全擦除位置（见 [[103-InnoDB 核心内存与磁盘结构（Buffer Pool 等）#脏页落盘保障：Checkpoint 与 Doublewrite Buffer|Checkpoint 机制]]）。
  - 一旦 `write pos` 绕圈追上 `checkpoint`，说明日志空间写满，InnoDB 被迫**暂停写入并强制刷脏页推进 `checkpoint`**（线上常见 [[502-MySQL 线上抖动与典型故障排查实战#为什么 MySQL 平时很快、偶尔“抖”一下|卡顿抖动根因]] 之一）。
- **刷盘策略（`innodb_flush_log_at_trx_commit`）**：
  - `1`（默认，最安全）：每次 `COMMIT` 都将 Log Buffer 写入 OS Page Cache 并调用 `fsync` 落盘，已提交事务零丢失；
  - `2`：每次 `COMMIT` 只写到 OS Page Cache，后台每秒 `fsync` 一次（MySQL 进程挂了不丢，操作系统宕机/断电最多丢 1 秒）；
  - `0`：提交时只留在 Log Buffer，后台线程每秒写 OS Cache 并 `fsync`（性能最高，MySQL 崩溃就会丢最多 1 秒数据）。

### 2. Undo Log（回滚日志）
- **记录形态（逻辑逆操作）**：`INSERT` 记录一条对应的 `DELETE`（主键），`DELETE` 记录一条完整的 `INSERT`，`UPDATE` 记录反向的旧列值。
- **存储与生命周期**：存放在独立的 Undo 表空间（`innodb_undo_tablespaces`）的回滚段中，**同样受 Redo Log 保护**（写 Undo 页也会记 Redo）。事务 `ROLLBACK` 时用于回滚；事务 `COMMIT` 后不会立刻清除，而是交给后台 **Purge 线程** 在确认无活跃 ReadView 引用后异步清理回收。

### 3. Binlog（归档日志）
- **Server 层通用、追加写**：对所有存储引擎生效，只在**事务提交时**一次性写入；写满单个文件（`max_binlog_size`，默认 1GB）后滚动生成新文件，**永不覆盖旧日志**（按 `binlog_expire_logs_seconds` 过期清理），因此能保留完整历史用于主从同步和误删表后的时间点恢复。
- **三种记录格式（`binlog_format`）**：
  - **`STATEMENT`**：记录原始 SQL。体积小，但遇到 `UUID()`、`NOW()` 等上下文相关函数极易导致主从数据不一致；
  - **`ROW`（5.7+ 默认，生产强烈推荐）**：记录每一行修改前后的具体字段镜像。绝对保证主从一致且支持按行闪回恢复，代价是批量更新百万行时日志量较大；
  - **`MIXED`**：常规走 `STATEMENT`，遇到可能不一致的函数自动切 `ROW`。
- **刷盘策略（`sync_binlog`）**：
  - `0`：每次提交只写 OS Page Cache，何时刷盘交由操作系统决定；
  - `1`（高可靠推荐）：每次提交立刻 `fsync` 刷盘；
  - `N`（如 `100`）：累计 `N` 次提交才 `fsync` 一次，兼顾性能但宕机可能丢最近 `N` 个事务的 Binlog。

---

## 三日志核心维度对比与设计由来

| 对比维度 | Redo Log | Undo Log | Binlog |
| :--- | :--- | :--- | :--- |
| **所属层级** | InnoDB 存储引擎层 | InnoDB 存储引擎层 | MySQL Server 层 |
| **日志类型** | 物理日志（页偏移量增量修改） | 逻辑日志（逆向操作） | 逻辑日志（SQL 或行镜像） |
| **写入方式** | 固定大小**循环写**（会覆盖） | 回滚段写入，Purge 异步复用 | **追加写**（滚动切新文件） |
| **记录时机** | 事务执行过程中持续写入（未提交也会写） | 修改数据前写入 | 事务**提交时**一次性写入 |
| **核心用途** | 崩溃恢复（保证持久性 D） | 回滚（原子性 A）+ MVCC 版本链 | 主从复制 + 时间点恢复（PITR） |

**面试高频：Redo Log 和 Binlog 都在记数据修改，为什么不能合二为一？**
1. **历史架构原因**：MySQL 早期默认引擎是 MyISAM（无事务与崩溃恢复），Server 层先有了 Binlog 做归档与主从；后来插件式引入 InnoDB，为了支持事务持久性，自带了 Redo Log。
2. **机制本质不可替代**：
   - Redo Log 是**循环写**的物理日志，历史会被覆盖，无法用于全量归档、主从回放和任意时间点恢复；
   - Binlog 是**追加写**的逻辑日志，**没有 `checkpoint` 概念**，不知道 Buffer Pool 里哪些脏页已刷盘、哪些没刷盘，因此无法做精准的页级崩溃恢复。
3. **两份日志并存的代价**：必须靠 [[308-WAL 机制与两阶段提交#两阶段提交（2PC）：如何保证 Redo Log 与 Binlog 一致|两阶段提交（2PC）]] 保证二者在任意宕机时刻状态一致，并靠 [[308-WAL 机制与两阶段提交#“双 1”配置与 Group Commit（组提交）优化|Group Commit]] 抵消两次刷盘的 I/O 开销。

---

## 相关笔记
- [[00-MySQL 知识体系总览]]
- [[101-MySQL 逻辑架构与一条 SQL 的执行流程]]
- [[103-InnoDB 核心内存与磁盘结构（Buffer Pool 等）]]
- [[301-事务的 ACID 特性与实现机制]]
- [[303-MVCC 底层原理（ReadView 与版本链）]]
- [[308-WAL 机制与两阶段提交]]
- [[401-MySQL 主从复制原理与主从延迟解决方案]]
