---
domain: MySQL
module: 工程实战与线上治理
status: 已整理
interview: true
---

# 502-MySQL 线上抖动与典型故障排查实战

前面四个模块拆解了 MySQL 的内存、索引、事务、锁、日志与高可用机制；到了真正的高级面试和线上值班，面试官最喜欢问的往往是一道综合故障题：**“一条平时 2ms 的 SQL 突然慢到 5 秒，或者数据库周期性卡顿一下，你怎么一步步定位根因？”** 本篇把前面学过的底层原理串成一套可落地的排障手册。

---

## 为什么 MySQL 平时很快、偶尔“抖”一下

单条 SQL 平时毫秒级返回、偶尔突然飙升到几秒后又自行恢复，**最经典的底层根因是 InnoDB 触发了同步刷脏页（Flush）**。平时写操作靠 [[308-WAL 机制与两阶段提交#WAL 预写日志：随机写变顺序写的性能基石|WAL 机制]] 只改内存和顺序写日志，把随机刷盘欠账留给了后台；一旦触发以下四种边界条件，欠账就得当场结清：

| 触发场景 | 底层机制 | 表现特征与调优方向 |
| :--- | :--- | :--- |
| **1. Redo Log 写满** | [[307-Redo Log、Undo Log 与 Binlog 的区别与作用#Redo Log、Undo Log 与 Binlog 底层机制拆解\|Redo Log]] 是固定大小的循环日志，`write pos` 追上 `checkpoint` 时，**所有更新全部暂停**，强制刷脏页推进 `checkpoint` | **最严重（整个系统写能力跌为 0）**；调大 Redo Log 总容量（8.0.30+ 为 `innodb_redo_log_capacity`） |
| **2. Buffer Pool 内存不足** | 读新数据页时 [[103-InnoDB 核心内存与磁盘结构（Buffer Pool 等）#Buffer Pool 改进版 LRU：如何防全表扫描污染\|LRU 链表]] 淘汰到了脏页，必须先刷盘再腾出空闲页；若一次淘汰过多脏页，查询就会明显卡顿 | 调大 `innodb_buffer_pool_size`，控制脏页比例上限 `innodb_max_dirty_pages_pct`（默认 75%~90%） |
| **3. 磁盘 I/O 能力配低（“刷脏慢”）** | `innodb_io_capacity` 设得远低于实际 SSD 能力，导致后台平时刷脏太佛系，攒到阈值被迫猛刷 | 用 `fio` 测出磁盘真实随机 IOPS，将 `innodb_io_capacity` 对齐到真实磁盘能力 |
| **4. 刷脏“连坐”机制** | 刷一个脏页时，若它旁边的邻居页也是脏页，InnoDB 会顺带一起刷（机械硬盘时代合并随机 I/O 的优化，SSD 时代反而拉长单次抖动） | SSD 环境直接设置 **`innodb_flush_neighbors = 0`**（MySQL 8.0 已默认设为 `0`） |

> 除此以外，**单条慢查询刚好撞上了行锁/MDL 锁等待**、或**大查询/长连接引发操作系统 Swap 交换内存**，也是偶发抖动的常见诱因。

---

## 四大高频线上故障排查链路

### 1. 故障一：业务全部超时、连接数瞬间打满 → 查 MDL 锁雪崩
- **典型诱因**：存在未提交长事务 + 此时有人执行了 `ALTER TABLE` / 表结构查询，导致 [[304-MySQL 锁分类：表锁、行锁与意向锁#表级锁拆解：MDL 锁、意向锁与自增锁|MDL 写锁阻塞]] 后方全部读写请求。
- **排查动作**：执行 `SHOW PROCESSLIST;`，若看到大量线程卡在 **`Waiting for table metadata lock`**，立刻定位源头长事务（查 `information_schema.innodb_trx`）或直接 `KILL` 掉卡在前面的 DDL 会话，业务秒恢复。

### 2. 故障二：磁盘空间异常暴涨、查询越跑越慢 → 查长事务与 Undo 膨胀
- **典型诱因**：业务代码开启事务后忘了 `COMMIT`（如异常分支漏提交或事务内卡死外部 RPC），导致 [[303-MVCC 底层原理（ReadView 与版本链）#版本链回收与长事务隐患|ReadView 钉死全局水位]]，后台 Purge 线程无法清理 Undo Log，引发 Undo 表空间暴涨、版本链过长。
- **排查动作**：查 `information_schema.innodb_trx` 找出持续时间最长的事务 `trx_started` 和 `trx_mysql_thread_id`，确认业务风险后 `KILL` 释放，并检查 `SHOW ENGINE INNODB STATUS` 里的 `History list length` 是否回落。

### 3. 故障三：CPU 瞬间飙到 100% → 查慢 SQL / 隐式转换 / 死锁检测风暴
- **排查链路**：
  1. 先看 `SHOW PROCESSLIST;` 是否大量活跃线程正在执行同一类 SQL（状态为 `Sending data` / `Creating sort index`）；
  2. 抓出高频 SQL 跑 [[205-EXPLAIN 执行计划关键字段解读#EXPLAIN 5 大核心诊断字段|EXPLAIN]]，重点核查是否漏索引、[[204-常见索引失效场景与 SQL 优化#索引失效的底层本质与 7 大高频场景|隐式类型转换]] 或触发了全表扫描/`Using temporary`；
  3. 若大量线程在更新同一热点行（如秒杀扣库存）且伴随高 CPU，很可能是 [[306-死锁产生的原因与排查方法#InnoDB 死锁处理机制与取舍|死锁检测（Wait-for Graph）]] $O(N^2)$ 遍历把 CPU 打满。

### 4. 故障四：报错 `Too many connections` → 查连接泄漏与慢查询堆积
- **本质**：数据库慢下来导致旧请求释放不了连接，应用连接池又不断建新连接，形成雪崩。
- **排查动作**：查 `SHOW STATUS LIKE 'Threads_connected';` 与 `max_connections`；先止血（排查是否有慢 SQL/锁阻塞拖住连接，或应用端连接池未关闭泄漏），切忌不查根因盲目调大 `max_connections`（过多并发线程会加剧上下文切换与 OOM 风险）。

---

## 线上急救诊断 SQL 速查表

遇到线上告警时，按以下顺序执行这 5 条 SQL，通常 1 分钟内就能锁定现场：

```sql
-- 1. 看当前所有活跃会话（重点盯 State：Waiting for table metadata lock / Sending data / Locked）
SHOW FULL PROCESSLIST;

-- 2. 抓当前正在运行的长事务（按开启时间倒序，揪出钉死 Undo 和 MDL 锁的罪魁祸首）
SELECT trx_id, trx_state, trx_started, trx_mysql_thread_id, trx_rows_locked, trx_query
FROM information_schema.innodb_trx
ORDER BY trx_started ASC;

-- 3. MySQL 8.0 查精确的行锁等待关系（谁阻塞了谁、各自执行什么 SQL）
SELECT r.trx_id AS waiting_trx_id,
       r.trx_mysql_thread_id AS waiting_thread,
       r.trx_query AS waiting_query,
       b.trx_id AS blocking_trx_id,
       b.trx_mysql_thread_id AS blocking_thread,
       b.trx_query AS blocking_query
FROM performance_schema.data_lock_waits w
INNER JOIN information_schema.innodb_trx b ON b.trx_id = w.BLOCKING_ENGINE_TRANSACTION_ID
INNER JOIN information_schema.innodb_trx r ON r.trx_id = w.REQUESTING_ENGINE_TRANSACTION_ID;

-- 4. 查最近一次死锁现场、Buffer Pool 命中率与 Undo History list length
SHOW ENGINE INNODB STATUS\G

-- 5. 查当前 Buffer Pool 脏页占比（判断是否正在剧烈刷脏）
SHOW GLOBAL STATUS LIKE 'Innodb_buffer_pool_pages_%';
```

---

## 相关笔记
- [[00-MySQL 知识体系总览]]
- [[103-InnoDB 核心内存与磁盘结构（Buffer Pool 等）]]
- [[206-慢查询排查与深分页优化]]
- [[303-MVCC 底层原理（ReadView 与版本链）]]
- [[304-MySQL 锁分类：表锁、行锁与意向锁]]
- [[306-死锁产生的原因与排查方法]]
- [[307-Redo Log、Undo Log 与 Binlog 的区别与作用]]
- [[501-表结构设计规范与 Online DDL 原理]]
