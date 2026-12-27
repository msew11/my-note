---
domain: MySQL
module: 架构与存储引擎
status: 已整理
interview: true
---

# 103-InnoDB 核心内存与磁盘结构（Buffer Pool 等）

磁盘随机读写比内存慢几个数量级，InnoDB 之所以既能扛住高并发读写、又能在断电后零丢失已提交数据，核心靠一套**“内存缓冲 + 延迟合并写 + 顺序日志 + 双写防损坏”**的协同体系。理解这一篇，就把磁盘页、索引、日志和线上抖动全部串起来了。

---

## 内存结构：Buffer Pool、Change Buffer 与 AHI

![[103-InnoDB 核心内存结构图.excalidraw.md]]

1. **Buffer Pool（缓冲池）**
   - InnoDB 最核心的内存区域，按 **16KB 页**缓存表数据页、索引页，同时也缓存 Undo 页（支撑 [[303-MVCC 底层原理（ReadView 与版本链）#MVCC 三大核心组件：隐藏列、Undo 版本链与 ReadView|MVCC]] 与回滚）、锁信息、Change Buffer 和 AHI。
   - **读路径**：先查 Buffer Pool，命中直接内存返回；未命中才从磁盘读取整页加载进 Buffer Pool。
   - **写路径**：直接修改 Buffer Pool 中的内存页（此时内存页与磁盘页不一致，称为**脏页 Dirty Page**），同步按 [[308-WAL 机制与两阶段提交#WAL 预写日志：随机写变顺序写的性能基石|WAL 机制]] 顺序写 Redo Log，脏页由后台线程异步刷盘。
2. **Change Buffer（写缓冲）**
   - **解决什么问题**：更新一个**非唯一二级索引**（见 [[202-聚簇索引与非聚簇索引（回表与索引覆盖）#聚簇索引与二级索引的底层差异|二级索引]]）时，如果目标索引页不在 Buffer Pool 里，直接从磁盘读页再改会产生昂贵的随机读 I/O。
   - **做法**：先把对二级索引的增删改操作暂存在内存的 Change Buffer 中（同样会写 Redo Log 保证不丢）；等后续有查询真正读取该页（或后台定期合并）时，再一次性 **Merge** 到数据页里，把多次随机磁盘写合并为一次。
   - **为什么不能用于唯一索引？** 唯一索引写入前必须校验值是否重复，校验就必须把索引页读入内存，既然页已经在内存里了，直接修改即可，再用 Change Buffer 反而多此一举。
3. **Adaptive Hash Index（自适应哈希索引，AHI）**
   - InnoDB 后台监控 B+ 树索引页的访问模式，若发现某类**等值查询**（`=`）极高频，会在内存中自动基于现有 B+ 树派生一张哈希表（`Key` 为 `(index_id, 索引键值)`，`Value` 为内存页地址指针），将高频等值查找从 $O(\log N)$ 优化到 $O(1)$。
   - 它**不替代** B+ 树，仅作为内存里的加速旁路；范围查询仍走 B+ 树，原页淘汰时对应哈希项自动失效。
4. **Log Buffer（日志缓冲）**
   - 暂存即将写入磁盘的 [[307-Redo Log、Undo Log 与 Binlog 的区别与作用#Redo Log、Undo Log 与 Binlog 底层机制拆解|Redo Log]]，大小由 `innodb_log_buffer_size` 控制（默认 16MB），刷盘策略由 `innodb_flush_log_at_trx_commit` 决定。

---

## 磁盘逻辑结构与 16KB 页的黄金折中

InnoDB 的磁盘表空间（`.ibd`）采用 5 层逻辑结构组织：
**表空间（Tablespace） → 段（Segment） → 区（Extent，1MB = 64 个连续页） → 页（Page，默认 16KB） → 行（Row）**。

- **为什么按“页”读写？** 磁盘 I/O 开销大，不能按单行读取；借用操作系统分页思想，每次以 16KB 为最小 I/O 单位批量加载，利用空间局部性减少后续磁盘寻道。
- **为什么默认页大小选 16KB（而不是 4KB 或 64KB）？** 这是 **B+ 树高度与单次 I/O 吞吐的折中**：
  - **太小（如 4KB）**：单个非叶子节点能放的键值指针变少，[[201-为什么 MySQL 索引选择 B+ 树#磁盘 I/O 约束与 B+ 树三大特征|B+ 树]] 更容易增高，查一行需多做磁盘 I/O；
  - **太大（如 64KB+）**：单次只查 1 行却拖入大片无用数据，浪费磁盘带宽、Buffer Pool 内存及 Doublewrite 刷盘开销；
  - **16KB**：刚好是操作系统 4KB 页的 4 倍（磁盘对齐友好），同时保证 3 层 B+ 树即可轻松支撑两千万级数据。

---

## 脏页落盘保障：Checkpoint 与 Doublewrite Buffer

内存脏页不能永远不落盘，落盘过程需要同时解决**“恢复太慢/日志写满”**和**“写到一半断电页损坏”**两个问题：

1. **Checkpoint（检查点）机制**
   - 每次后台线程把一批脏页刷回 `.ibd` 磁盘文件后，InnoDB 会推进一个安全存档点——记录“在这个 **LSN（Log Sequence Number，单调递增的日志总字节序号）** 之前的所有修改均已安全落盘”。
   - **两大作用**：① 宕机恢复时只需从**最近一次 Checkpoint 之后**重放 Redo Log，大幅缩短恢复时间；② Checkpoint 之前的循环 Redo Log 空间可被安全覆盖复用（若脏页积压导致 Checkpoint 推进不及，就会引发 [[502-MySQL 线上抖动与典型故障排查实战#为什么 MySQL 平时很快、偶尔“抖”一下|刷脏页抖动]]）。
2. **Doublewrite Buffer（双写缓冲）**
   - **痛点（部分页写入 / Torn Page）**：操作系统最小刷盘单位通常为 4KB，而 InnoDB 一页是 16KB。如果刷一个 16KB 脏页只写了 8KB 就突然断电，磁盘上这个页就处于“半新半旧”的损坏状态——此时 **Redo Log 也救不了**，因为 Redo Log 记录的是“对完整物理页某偏移量的修改”，前提是原页未损坏。
   - **解法**：刷脏页前，先将 16KB 完整页**顺序写入**磁盘上的共享 Doublewrite 区域（顺序写很快），写完后再写入真正的 `.ibd` 表空间。若写 `.ibd` 中途宕机，重启时先从 Doublewrite 拷贝完整页副本修复损坏页，再重放 Redo Log。

---

## Buffer Pool 改进版 LRU：如何防全表扫描污染

Buffer Pool 容量有限，装满后必须淘汰旧页。如果直接用**普通 LRU（最近最少使用）**，把新读入的页全放链表头部，一旦遇到**全表扫描**或 InnoDB 的**预读机制（Read-Ahead）**，大量只读一次的冷数据就会把真正的热点业务页全部挤出内存（**Buffer Pool 污染**）。

**InnoDB 的解法——分代冷热 LRU 链表**：
![[103-Buffer Pool 改进版 LRU 链表图.excalidraw.md]]
1. 新从磁盘读入的页**不直接放链表头部**，而是插入 **Old 区头部**（约 5/8 处的 `midpoint`）；
2. 如果只是全表扫描顺带读一次，它很快就会从 Old 区尾部被淘汰，**完全碰不到 Young 区的核心热数据**；
3. 只有当该页在 Old 区停留超过 `innodb_old_blocks_time`（默认 **1000ms**）后**再次被访问**，才会被晋升到 Young 区头部，真正认定为热点页。

---

## 高频追问与参数调优

1. **有了 Redo Log，为什么还需要 Doublewrite Buffer？**
   - Redo Log 解决的是“内存脏页还没刷盘就宕机”的恢复问题，前提是磁盘原页完整；Doublewrite 解决的是“刷 16KB 脏页写到一半宕机导致页断裂”的修复问题，两者缺一不可。
2. **生产环境 `innodb_buffer_pool_size` 怎么设？**
   - 专用 MySQL 服务器通常设为物理内存的 **60% ~ 80%**，剩余内存留给操作系统 Page Cache、连接线程缓冲（Sort Buffer / Join Buffer）及监控进程。
3. **写密集场景下，Change Buffer 越大越好吗？**
   - **不是**。如果业务是“写完立刻就被查询读取”（比如订单写入后马上查），Change Buffer 刚写进去立刻就要触发 Merge，反而增加了维护成本；且宕机恢复时过大的 Change Buffer 会拉长合并时间。它最适合**写多读少**（如日志、账单流水表）且含大量非唯一二级索引的场景（可通过 `innodb_change_buffer_max_size` 控制占 Buffer Pool 比例，默认 25%）。
