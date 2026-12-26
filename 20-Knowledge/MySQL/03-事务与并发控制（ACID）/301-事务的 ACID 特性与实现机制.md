---
domain: MySQL
module: 事务与并发控制（ACID）
status: 已整理
interview: true
---

# 301-事务的 ACID 特性与实现机制

事务是数据库并发执行的最小逻辑工作单元（如转账里的“扣款 + 入账”）。谈到事务，面试官最常问 ACID 分别靠什么实现——真正答出彩的关键在于看清 **A、I、D 是 InnoDB 提供的底层技术手段，而 C（一致性）是三者叠加业务约束后共同达成的最终目标**。

![[301-事务与并发控制知识脉络.excalidraw.md]]

---

## ACID 的因果关系：A、I、D 是手段，C 是目的

如果原子性被破坏（扣了钱没加钱）、隔离性被破坏（并发读到脏数据算出错误余额）、或持久性被破坏（提交后断电丢失），数据都会陷入不一致。因此，InnoDB 通过三大底层机制分别兜底 A、I、D，最终共同守住 C：

| 特性 | 通俗含义 | InnoDB 底层实现机制 |
| :--- | :--- | :--- |
| **A - 原子性（Atomicity）** | 要么全成功，要么全部回滚到初始态，绝不留“半成品” | [[307-Redo Log、Undo Log 与 Binlog 的区别与作用#Redo Log、Undo Log 与 Binlog 底层机制拆解\|Undo Log（回滚日志）]]：记录每步修改的逻辑逆操作，失败或 `ROLLBACK` 时逐条逆向还原 |
| **I - 隔离性（Isolation）** | 并发事务彼此隔绝，互不干扰计算结果 | **写写互斥靠 [[305-InnoDB 行锁：Record Lock、Gap Lock 与 Next-Key Lock#三种行锁的锁定区间与底层依附原理\|行锁与临键锁]]，读写并发靠 [[303-MVCC 底层原理（ReadView 与版本链）#MVCC 三大核心组件：隐藏列、Undo 版本链与 ReadView\|MVCC]]** |
| **D - 持久性（Durability）** | 一旦 `COMMIT` 返回成功，即使立刻断电数据也不丢失 | [[307-Redo Log、Undo Log 与 Binlog 的区别与作用#Redo Log、Undo Log 与 Binlog 底层机制拆解\|Redo Log]] + [[308-WAL 机制与两阶段提交#WAL 预写日志：随机写变顺序写的性能基石\|WAL 预写日志]] + [[103-InnoDB 核心内存与磁盘结构（Buffer Pool 等）#脏页落盘保障：Checkpoint 与 Doublewrite Buffer\|Doublewrite Buffer]] |
| **C - 一致性（Consistency）** | 事务前后，数据始终满足业务规则与完整性约束（如总金额守恒） | **A + I + D 共同支撑** + 数据库约束（主键、唯一索引、外键） + 应用层业务校验 |

> [!NOTE] 趣味冷知识
> **为什么叫 ACID 而不叫 AIDC？** 1983 年计算机科学家 Theo Härder 和 Andreas Reuter 在论文中正式命名这四个特性时，为了凑成一个好记、响亮的英文单词 **ACID**（意为“酸”），刻意把 C 放到了第二位。但在理解底层因果与面试作答时，按 **A + I + D → C** 的逻辑展开会更清晰。

---

## 一条事务的完整生命周期

MySQL 默认开启 `autocommit = 1`（单条 SQL 自动封装为一个事务）；显式多语句事务通过 `BEGIN` / `START TRANSACTION` 开启，整个过程串联了内存、锁和三份日志：

```text
BEGIN（开启事务）
  │
  ▼
执行读写 SQL
  ├─ 写操作加行锁（并先在表级挂意向锁 IX）
  ├─ 写 Undo Log（记录旧值，用于回滚与 MVCC 版本链）
  ├─ 修改 Buffer Pool 内存页（标记为脏页）
  └─ 写 Redo Log Buffer（记录物理页增量补丁）
  │
  ├── 异常 / ROLLBACK ──► 按 Undo Log 逆向回滚 → 释放行锁
  │
  └── COMMIT（提交）
        ├─ 执行两阶段提交（Redo Log PREPARE → 写 Binlog → Redo Log COMMIT）
        ├─ 按“双 1”策略刷盘，保证崩溃不丢
        └─ 释放持有的行锁（Undo Log 不立即删，待无活跃 ReadView 引用后由 Purge 线程清理）
```

---

## 高频追问与事务使用边界

1. **为什么事务提交后 Undo Log 不能立刻删除？**
   - 因为提交的只是当前事务，系统中可能还有更早开启的并发事务正在通过 [[303-MVCC 底层原理（ReadView 与版本链）#版本链回收与长事务隐患|MVCC ReadView]] 读取这些旧版本。必须等到没有任何活跃快照再引用时，后台 **Purge 线程** 才会异步回收。
2. **线上为什么严禁“大事务”和“长事务”？**
   - **锁持有时间长**：行锁要等到 `COMMIT` 或 `ROLLBACK` 才释放（两阶段锁协议），在事务里掺杂外部 RPC、HTTP 调用会把热点行锁死，引发连锁超时和 [[306-死锁产生的原因与排查方法#死锁产生的三大高频场景|死锁]]；
   - **Undo 膨胀与主从延迟**：长事务会卡住 Purge 线程导致 Undo 表空间暴涨（见 [[502-MySQL 线上抖动与典型故障排查实战#四大高频线上故障排查链路|长事务故障排查]]），大事务的巨量 Binlog 提交后还会拉大 [[401-MySQL 主从复制原理与主从延迟解决方案#主从延迟的根因剖析与治理方案|主从复制延迟]]。
3. **只有 InnoDB 支持事务吗？**
   - 常用存储引擎中，[[102-MySQL 常见存储引擎对比与选型#插件式存储引擎全景与适用场景|MyISAM 和 Memory 均不支持事务]]；生产需要 ACID 事务必须使用 InnoDB。

---

## 相关笔记
- [[00-MySQL 知识体系总览]]
- [[102-MySQL 常见存储引擎对比与选型]]
- [[302-四种事务隔离级别与并发问题]]
- [[303-MVCC 底层原理（ReadView 与版本链）]]
- [[304-MySQL 锁分类：表锁、行锁与意向锁]]
- [[307-Redo Log、Undo Log 与 Binlog 的区别与作用]]
- [[308-WAL 机制与两阶段提交]]
