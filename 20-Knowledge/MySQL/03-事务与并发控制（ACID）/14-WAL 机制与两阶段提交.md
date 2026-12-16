---
domain: MySQL
module: 日志与事务提交
status: 已整理
interview: true
---

# 14-WAL 机制与两阶段提交

## 一句话讲清楚
**WAL（Write-Ahead Logging，预写日志）** 用“先顺序写日志、后异步刷脏页”解决磁盘随机 I/O 性能瓶颈；而**两阶段提交（2PC）** 则把 Redo Log 拆成 `PREPARE` 和 `COMMIT` 两步，中间夹着写 Binlog，确保两份日志在任何宕机时刻都保持一致。

---

## 核心原理与底层机制

### 1. 什么是 WAL 机制？为什么需要它？
- **痛点**：如果每次更新都直接把内存（Buffer Pool）里的 **16KB 整页**刷到磁盘，不仅要写整页，还是**随机 I/O**，性能极差。
- **做法**：修改数据时先改内存页，再把“某表空间、某页、偏移量处改了什么”的**几十字节增量补丁**，**顺序追加**写入 [[13-Redo Log、Undo Log 与 Binlog 的区别与作用|Redo Log]] 并刷盘；脏页则由后台线程异步慢慢刷盘。
- **效果**：把随机写变成顺序写，既保证了[[07-事务的 ACID 特性与实现机制|持久性（D）]]，又大幅提升了写入吞吐量。

---

### 2. 为什么需要两阶段提交（2PC）？
提交一个事务时，MySQL 要同时写 **Redo Log（InnoDB 层，负责主库崩溃恢复）** 和 **Binlog（Server 层，负责主从复制与备份）**。如果不用 2PC，直接“先写完一个、再写另一个”，中间一旦宕机就会**主从数据不一致**：

- **先写 Redo Log，再写 Binlog**：Redo Log 写完后宕机 → 主库重启靠 Redo Log 恢复了这条数据，但从库没收到 Binlog，导致**主库多、从库少**。
- **先写 Binlog，再写 Redo Log**：Binlog 写完后宕机 → 主库重启回滚了这条数据，但从库同步了 Binlog 并执行，导致**主库少、从库多**。

### 3. 两阶段提交的执行流程与崩溃恢复
为了解决上述不一致，InnoDB 把 Redo Log 的写入拆成两阶段，中间夹着写 Binlog：
1. **Prepare 阶段**：写入 Redo Log，状态标记为 **`PREPARE`**。
2. **写 Binlog**：将事务的 Binlog 写入磁盘（带事务 `XID`）。
3. **Commit 阶段**：将 Redo Log 状态更新为 **`COMMIT`**，事务正式提交完成。

**宕机重启后的恢复规则**：
- Redo Log 是 **`COMMIT`** → 直接提交。
- Redo Log 是 **`PREPARE`** → 拿着事务 `XID` 去查 Binlog：
  - **Binlog 完整存在** → 说明 Binlog 已落盘，直接把 Redo Log 改为 `COMMIT` 并提交；
  - **Binlog 不存在或不完整** → 说明 Binlog 还没写完就宕机了，直接用 Undo Log 回滚该事务。

---

## 关键设计取舍与对比

### 为什么用 Group Commit（组提交）优化“双 1”配置？
- **“双 1”配置**：`innodb_flush_log_at_trx_commit = 1` 且 `sync_binlog = 1`，每次提交都强制将 Redo Log 和 Binlog 刷盘（`fsync`），保证零数据丢失。
- **性能瓶颈与优化**：每次提交都做两次 `fsync` 开销很大。MySQL 引入 **Group Commit（组提交）**，把同一时刻并发提交的多个事务攒成一组，**合并成一次 `fsync` 刷盘**，在保住“双 1”安全性的同时大幅提升并发吞吐量。

---

## 常见面试追问与坑点

1. **为什么一条几十字节的 Redo Log 能还原 16KB 整页？**
   - 因为 Redo Log 不是凭空变出整页，而是在磁盘**原有 16KB 旧页**的基础上“打补丁”：恢复时先从磁盘读出旧页，再按 Redo Log 里的页号与偏移量覆盖修改那几个字节即可。
2. **两阶段提交中，Redo Log 和 Binlog 谁先刷盘？**
   - 在 `PREPARE` 阶段 Redo Log 已经刷盘，随后 Binlog 刷盘；`COMMIT` 阶段只是改 Redo Log 的状态标记（通常只需写操作系统的 Page Cache 即可，因为只要 Binlog 落盘了，重启也能自动提交）。

---

## 相关笔记
- [[00-MySQL 知识体系总览]]
- [[07-事务的 ACID 特性与实现机制]]
- [[13-Redo Log、Undo Log 与 Binlog 的区别与作用]]
- [[16-MySQL 主从复制原理与主从延迟解决方案]]
