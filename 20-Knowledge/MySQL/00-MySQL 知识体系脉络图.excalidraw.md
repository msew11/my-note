---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
MySQL 核心基石：Server 层 + InnoDB 插件式引擎（磁盘 16KB 页 + 内存缓冲）
核心矛盾：磁盘随机 I/O 极慢 vs 高并发读写与强一致持久化 ^t_root

存储架构与索引调优 ^t_c1_grp

内存缓冲与刷盘防损
Buffer Pool 冷热 LRU · Change Buffer · Doublewrite ^t_c1_mem

B+ 树与聚簇索引
3~4 层高扇出 · 页分裂 · 聚簇 vs 二级索引 ^t_c1_bt

回表消除与最左前缀
索引覆盖 · 索引下推 ICP · 联合索引排序 ^t_c1_opt

执行计划与慢 SQL 治理
EXPLAIN（type/key_len/Extra）· 深分页优化 ^t_c1_sql

事务并发与锁机制 ^t_c2_grp

ACID 事务与隔离级别
A+I+D → C · RU / RC / RR（默认）/ Serializable ^t_c2_acid

无锁快照读：MVCC
隐藏列 + Undo 版本链 + ReadView 可见性 ^t_c2_mvcc

写写互斥：多粒度锁体系
MDL 锁 · 意向锁（IS/IX）· Record/Gap/Next-Key ^t_c2_lock

死锁检测与并发治理
等待图 vs 超时 · Gap Lock 死锁 · INNODB STATUS ^t_c2_dead

日志系统与高可用架构 ^t_c3_grp

Redo Log（WAL）
物理循环写 · 崩溃恢复 ^t_c3_redo

Binlog（归档）
ROW 追加写 · 主从复制 ^t_c3_bin

两阶段提交（2PC）+ Group Commit
保证双日志一致 · 撑起“双 1”高吞吐 ^t_c3_2pc

主从复制与并行回放
Dump/IO/SQL 三线程 · 半同步 AFTER_SYNC · GTID ^t_c3_repl

自动选主与水平分片
Orchestrator / MGR（Paxos）· 读写分离 · 分库分表 ^t_c3_ha

工程实战与线上治理 ^t_c4_grp

表结构与主键设计
紧凑字段 · utf8mb4 · 大字段拆分 · 自增 vs 雪花 ID ^t_c4_sch

线上偶发抖动根因
Redo 写满 · Buffer Pool 刷脏 · io_capacity 调优 ^t_c4_jit

Online DDL 无锁改表
COPY / INPLACE / INSTANT · gh-ost 防 MDL 雪崩 ^t_c4_ddl

高频故障急救链路
MDL 阻塞 · 长事务 Undo 膨胀 · CPU 飙升与连接打满 ^t_c4_ops

图例： 实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（B+ 树索引承载行锁 / ACID 持久性依赖 Redo+2PC / Redo 写满触发刷脏抖动 / Binlog 支撑 gh-ost 无锁改表） ^t_legend

%%
## Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://github.com/zsviczian/obsidian-excalidraw-plugin",
  "elements": [
    {
      "id": "root",
      "type": "rectangle",
      "x": 410,
      "y": 20,
      "width": 695,
      "height": 62,
      "angle": 0,
      "strokeColor": "#d9480f",
      "backgroundColor": "#fff3bf",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2001,
      "version": 1,
      "versionNonce": 12001,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_root"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_root",
      "type": "text",
      "x": 420,
      "y": 30.75,
      "width": 675,
      "height": 40.5,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2002,
      "version": 1,
      "versionNonce": 22002,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "MySQL 核心基石：Server 层 + InnoDB 插件式引擎（磁盘 16KB 页 + 内存缓冲）\n核心矛盾：磁盘随机 I/O 极慢 vs 高并发读写与强一致持久化",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "root",
      "originalText": "MySQL 核心基石：Server 层 + InnoDB 插件式引擎（磁盘 16KB 页 + 内存缓冲）\n核心矛盾：磁盘随机 I/O 极慢 vs 高并发读写与强一致持久化",
      "lineHeight": 1.35
    },
    {
      "id": "c1_grp",
      "type": "rectangle",
      "x": 20,
      "y": 130,
      "width": 330,
      "height": 44,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "#e7f5ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2003,
      "version": 1,
      "versionNonce": 12003,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_grp"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_grp",
      "type": "text",
      "x": 30,
      "y": 141.875,
      "width": 310,
      "height": 20.25,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2004,
      "version": 1,
      "versionNonce": 22004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "存储架构与索引调优",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_grp",
      "originalText": "存储架构与索引调优",
      "lineHeight": 1.35
    },
    {
      "id": "c1_mem",
      "type": "rectangle",
      "x": 20,
      "y": 205,
      "width": 330,
      "height": 58,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "#e7f5ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2005,
      "version": 1,
      "versionNonce": 12005,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_mem"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_mem",
      "type": "text",
      "x": 30,
      "y": 216.45,
      "width": 310,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2006,
      "version": 1,
      "versionNonce": 22006,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "内存缓冲与刷盘防损\nBuffer Pool 冷热 LRU · Change Buffer · Doublewrite",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_mem",
      "originalText": "内存缓冲与刷盘防损\nBuffer Pool 冷热 LRU · Change Buffer · Doublewrite",
      "lineHeight": 1.35
    },
    {
      "id": "c1_bt",
      "type": "rectangle",
      "x": 20,
      "y": 295,
      "width": 330,
      "height": 58,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "#d0ebff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2007,
      "version": 1,
      "versionNonce": 12007,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_bt"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_bt",
      "type": "text",
      "x": 30,
      "y": 306.45,
      "width": 310,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2008,
      "version": 1,
      "versionNonce": 22008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "B+ 树与聚簇索引\n3~4 层高扇出 · 页分裂 · 聚簇 vs 二级索引",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_bt",
      "originalText": "B+ 树与聚簇索引\n3~4 层高扇出 · 页分裂 · 聚簇 vs 二级索引",
      "lineHeight": 1.35
    },
    {
      "id": "c1_opt",
      "type": "rectangle",
      "x": 20,
      "y": 385,
      "width": 330,
      "height": 58,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "#e7f5ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2009,
      "version": 1,
      "versionNonce": 12009,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_opt"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_opt",
      "type": "text",
      "x": 30,
      "y": 396.45,
      "width": 310,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2010,
      "version": 1,
      "versionNonce": 22010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "回表消除与最左前缀\n索引覆盖 · 索引下推 ICP · 联合索引排序",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_opt",
      "originalText": "回表消除与最左前缀\n索引覆盖 · 索引下推 ICP · 联合索引排序",
      "lineHeight": 1.35
    },
    {
      "id": "c1_sql",
      "type": "rectangle",
      "x": 20,
      "y": 475,
      "width": 330,
      "height": 58,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "#e7f5ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2011,
      "version": 1,
      "versionNonce": 12011,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_sql"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_sql",
      "type": "text",
      "x": 30,
      "y": 486.45,
      "width": 310,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2012,
      "version": 1,
      "versionNonce": 22012,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "执行计划与慢 SQL 治理\nEXPLAIN（type/key_len/Extra）· 深分页优化",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_sql",
      "originalText": "执行计划与慢 SQL 治理\nEXPLAIN（type/key_len/Extra）· 深分页优化",
      "lineHeight": 1.35
    },
    {
      "id": "c2_grp",
      "type": "rectangle",
      "x": 390,
      "y": 130,
      "width": 335,
      "height": 44,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "#ebfbee",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2013,
      "version": 1,
      "versionNonce": 12013,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_grp"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_grp",
      "type": "text",
      "x": 400,
      "y": 141.875,
      "width": 315,
      "height": 20.25,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2014,
      "version": 1,
      "versionNonce": 22014,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "事务并发与锁机制",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_grp",
      "originalText": "事务并发与锁机制",
      "lineHeight": 1.35
    },
    {
      "id": "c2_acid",
      "type": "rectangle",
      "x": 390,
      "y": 205,
      "width": 335,
      "height": 58,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "#ebfbee",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2015,
      "version": 1,
      "versionNonce": 12015,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_acid"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_acid",
      "type": "text",
      "x": 400,
      "y": 216.45,
      "width": 315,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2016,
      "version": 1,
      "versionNonce": 22016,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "ACID 事务与隔离级别\nA+I+D → C · RU / RC / RR（默认）/ Serializable",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_acid",
      "originalText": "ACID 事务与隔离级别\nA+I+D → C · RU / RC / RR（默认）/ Serializable",
      "lineHeight": 1.35
    },
    {
      "id": "c2_mvcc",
      "type": "rectangle",
      "x": 390,
      "y": 295,
      "width": 335,
      "height": 58,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "#d3f9d8",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2017,
      "version": 1,
      "versionNonce": 12017,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_mvcc"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_mvcc",
      "type": "text",
      "x": 400,
      "y": 306.45,
      "width": 315,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2018,
      "version": 1,
      "versionNonce": 22018,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "无锁快照读：MVCC\n隐藏列 + Undo 版本链 + ReadView 可见性",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_mvcc",
      "originalText": "无锁快照读：MVCC\n隐藏列 + Undo 版本链 + ReadView 可见性",
      "lineHeight": 1.35
    },
    {
      "id": "c2_lock",
      "type": "rectangle",
      "x": 390,
      "y": 385,
      "width": 335,
      "height": 58,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "#ebfbee",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2019,
      "version": 1,
      "versionNonce": 12019,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_lock"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_lock",
      "type": "text",
      "x": 400,
      "y": 396.45,
      "width": 315,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2020,
      "version": 1,
      "versionNonce": 22020,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "写写互斥：多粒度锁体系\nMDL 锁 · 意向锁（IS/IX）· Record/Gap/Next-Key",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_lock",
      "originalText": "写写互斥：多粒度锁体系\nMDL 锁 · 意向锁（IS/IX）· Record/Gap/Next-Key",
      "lineHeight": 1.35
    },
    {
      "id": "c2_dead",
      "type": "rectangle",
      "x": 390,
      "y": 475,
      "width": 335,
      "height": 58,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "#ebfbee",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2021,
      "version": 1,
      "versionNonce": 12021,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_dead"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_dead",
      "type": "text",
      "x": 400,
      "y": 486.45,
      "width": 315,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2022,
      "version": 1,
      "versionNonce": 22022,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "死锁检测与并发治理\n等待图 vs 超时 · Gap Lock 死锁 · INNODB STATUS",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_dead",
      "originalText": "死锁检测与并发治理\n等待图 vs 超时 · Gap Lock 死锁 · INNODB STATUS",
      "lineHeight": 1.35
    },
    {
      "id": "c3_grp",
      "type": "rectangle",
      "x": 765,
      "y": 130,
      "width": 345,
      "height": 44,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "#f3f0ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2023,
      "version": 1,
      "versionNonce": 12023,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_grp"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_grp",
      "type": "text",
      "x": 775,
      "y": 141.875,
      "width": 325,
      "height": 20.25,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2024,
      "version": 1,
      "versionNonce": 22024,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "日志系统与高可用架构",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_grp",
      "originalText": "日志系统与高可用架构",
      "lineHeight": 1.35
    },
    {
      "id": "c3_redo",
      "type": "rectangle",
      "x": 765,
      "y": 205,
      "width": 165,
      "height": 58,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "#f3f0ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2025,
      "version": 1,
      "versionNonce": 12025,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_redo"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_redo",
      "type": "text",
      "x": 775,
      "y": 216.45,
      "width": 145,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2026,
      "version": 1,
      "versionNonce": 22026,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "Redo Log（WAL）\n物理循环写 · 崩溃恢复",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_redo",
      "originalText": "Redo Log（WAL）\n物理循环写 · 崩溃恢复",
      "lineHeight": 1.35
    },
    {
      "id": "c3_bin",
      "type": "rectangle",
      "x": 945,
      "y": 205,
      "width": 165,
      "height": 58,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "#f3f0ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2027,
      "version": 1,
      "versionNonce": 12027,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_bin"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_bin",
      "type": "text",
      "x": 955,
      "y": 216.45,
      "width": 145,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2028,
      "version": 1,
      "versionNonce": 22028,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "Binlog（归档）\nROW 追加写 · 主从复制",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_bin",
      "originalText": "Binlog（归档）\nROW 追加写 · 主从复制",
      "lineHeight": 1.35
    },
    {
      "id": "c3_2pc",
      "type": "rectangle",
      "x": 765,
      "y": 295,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "#e5dbff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2029,
      "version": 1,
      "versionNonce": 12029,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_2pc"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_2pc",
      "type": "text",
      "x": 775,
      "y": 306.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2030,
      "version": 1,
      "versionNonce": 22030,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "两阶段提交（2PC）+ Group Commit\n保证双日志一致 · 撑起“双 1”高吞吐",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_2pc",
      "originalText": "两阶段提交（2PC）+ Group Commit\n保证双日志一致 · 撑起“双 1”高吞吐",
      "lineHeight": 1.35
    },
    {
      "id": "c3_repl",
      "type": "rectangle",
      "x": 765,
      "y": 385,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "#f3f0ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2031,
      "version": 1,
      "versionNonce": 12031,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_repl"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_repl",
      "type": "text",
      "x": 775,
      "y": 396.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2032,
      "version": 1,
      "versionNonce": 22032,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "主从复制与并行回放\nDump/IO/SQL 三线程 · 半同步 AFTER_SYNC · GTID",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_repl",
      "originalText": "主从复制与并行回放\nDump/IO/SQL 三线程 · 半同步 AFTER_SYNC · GTID",
      "lineHeight": 1.35
    },
    {
      "id": "c3_ha",
      "type": "rectangle",
      "x": 765,
      "y": 475,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "#f3f0ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2033,
      "version": 1,
      "versionNonce": 12033,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_ha"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_ha",
      "type": "text",
      "x": 775,
      "y": 486.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2034,
      "version": 1,
      "versionNonce": 22034,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "自动选主与水平分片\nOrchestrator / MGR（Paxos）· 读写分离 · 分库分表",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_ha",
      "originalText": "自动选主与水平分片\nOrchestrator / MGR（Paxos）· 读写分离 · 分库分表",
      "lineHeight": 1.35
    },
    {
      "id": "c4_grp",
      "type": "rectangle",
      "x": 1150,
      "y": 130,
      "width": 345,
      "height": 44,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "#fff4e6",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2035,
      "version": 1,
      "versionNonce": 12035,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_grp"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_grp",
      "type": "text",
      "x": 1160,
      "y": 141.875,
      "width": 325,
      "height": 20.25,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2036,
      "version": 1,
      "versionNonce": 22036,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "工程实战与线上治理",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_grp",
      "originalText": "工程实战与线上治理",
      "lineHeight": 1.35
    },
    {
      "id": "c4_sch",
      "type": "rectangle",
      "x": 1150,
      "y": 205,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "#fff4e6",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2037,
      "version": 1,
      "versionNonce": 12037,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_sch"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_sch",
      "type": "text",
      "x": 1160,
      "y": 216.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2038,
      "version": 1,
      "versionNonce": 22038,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "表结构与主键设计\n紧凑字段 · utf8mb4 · 大字段拆分 · 自增 vs 雪花 ID",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_sch",
      "originalText": "表结构与主键设计\n紧凑字段 · utf8mb4 · 大字段拆分 · 自增 vs 雪花 ID",
      "lineHeight": 1.35
    },
    {
      "id": "c4_jit",
      "type": "rectangle",
      "x": 1150,
      "y": 295,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "#ffe8cc",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2039,
      "version": 1,
      "versionNonce": 12039,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_jit"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_jit",
      "type": "text",
      "x": 1160,
      "y": 306.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2040,
      "version": 1,
      "versionNonce": 22040,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "线上偶发抖动根因\nRedo 写满 · Buffer Pool 刷脏 · io_capacity 调优",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_jit",
      "originalText": "线上偶发抖动根因\nRedo 写满 · Buffer Pool 刷脏 · io_capacity 调优",
      "lineHeight": 1.35
    },
    {
      "id": "c4_ddl",
      "type": "rectangle",
      "x": 1150,
      "y": 385,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "#fff4e6",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2041,
      "version": 1,
      "versionNonce": 12041,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_ddl"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_ddl",
      "type": "text",
      "x": 1160,
      "y": 396.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2042,
      "version": 1,
      "versionNonce": 22042,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "Online DDL 无锁改表\nCOPY / INPLACE / INSTANT · gh-ost 防 MDL 雪崩",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_ddl",
      "originalText": "Online DDL 无锁改表\nCOPY / INPLACE / INSTANT · gh-ost 防 MDL 雪崩",
      "lineHeight": 1.35
    },
    {
      "id": "c4_ops",
      "type": "rectangle",
      "x": 1150,
      "y": 475,
      "width": 345,
      "height": 58,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "#fff4e6",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2043,
      "version": 1,
      "versionNonce": 12043,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_ops"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_ops",
      "type": "text",
      "x": 1160,
      "y": 486.45,
      "width": 325,
      "height": 35.1,
      "angle": 0,
      "strokeColor": "#1e1e1e",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2044,
      "version": 1,
      "versionNonce": 22044,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "高频故障急救链路\nMDL 阻塞 · 长事务 Undo 膨胀 · CPU 飙升与连接打满",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_ops",
      "originalText": "高频故障急救链路\nMDL 阻塞 · 长事务 Undo 膨胀 · CPU 飙升与连接打满",
      "lineHeight": 1.35
    },
    {
      "id": "legend",
      "type": "rectangle",
      "x": 20,
      "y": 566,
      "width": 1475,
      "height": 44,
      "angle": 0,
      "strokeColor": "#868e96",
      "backgroundColor": "#f8f9fa",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 2045,
      "version": 1,
      "versionNonce": 12045,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_legend"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_legend",
      "type": "text",
      "x": 30,
      "y": 579.225,
      "width": 1455,
      "height": 17.55,
      "angle": 0,
      "strokeColor": "#495057",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 2046,
      "version": 1,
      "versionNonce": 22046,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "图例： 实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（B+ 树索引承载行锁 / ACID 持久性依赖 Redo+2PC / Redo 写满触发刷脏抖动 / Binlog 支撑 gh-ost 无锁改表）",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "legend",
      "originalText": "图例： 实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（B+ 树索引承载行锁 / ACID 持久性依赖 Redo+2PC / Redo 写满触发刷脏抖动 / Binlog 支撑 gh-ost 无锁改表）",
      "lineHeight": 1.35
    },
    {
      "id": "e_r1",
      "type": "arrow",
      "x": 560,
      "y": 82,
      "width": 375,
      "height": 48,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2047,
      "version": 1,
      "versionNonce": 32047,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -375,
          48
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_r2",
      "type": "arrow",
      "x": 690,
      "y": 82,
      "width": 133,
      "height": 48,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2048,
      "version": 1,
      "versionNonce": 32048,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -133,
          48
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_r3",
      "type": "arrow",
      "x": 825,
      "y": 82,
      "width": 112,
      "height": 48,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2049,
      "version": 1,
      "versionNonce": 32049,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          112,
          48
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_r4",
      "type": "arrow",
      "x": 955,
      "y": 82,
      "width": 367,
      "height": 48,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2050,
      "version": 1,
      "versionNonce": 32050,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          367,
          48
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_11",
      "type": "arrow",
      "x": 185,
      "y": 174,
      "width": 0,
      "height": 31,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2051,
      "version": 1,
      "versionNonce": 32051,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          31
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_12",
      "type": "arrow",
      "x": 185,
      "y": 263,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2052,
      "version": 1,
      "versionNonce": 32052,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_13",
      "type": "arrow",
      "x": 185,
      "y": 353,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2053,
      "version": 1,
      "versionNonce": 32053,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_14",
      "type": "arrow",
      "x": 185,
      "y": 443,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2054,
      "version": 1,
      "versionNonce": 32054,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_21",
      "type": "arrow",
      "x": 557,
      "y": 174,
      "width": 0,
      "height": 31,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2055,
      "version": 1,
      "versionNonce": 32055,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          31
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_22",
      "type": "arrow",
      "x": 557,
      "y": 263,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2056,
      "version": 1,
      "versionNonce": 32056,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_23",
      "type": "arrow",
      "x": 557,
      "y": 353,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2057,
      "version": 1,
      "versionNonce": 32057,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_24",
      "type": "arrow",
      "x": 557,
      "y": 443,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2058,
      "version": 1,
      "versionNonce": 32058,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_31a",
      "type": "arrow",
      "x": 885,
      "y": 174,
      "width": 38,
      "height": 31,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2059,
      "version": 1,
      "versionNonce": 32059,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -38,
          31
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_31b",
      "type": "arrow",
      "x": 990,
      "y": 174,
      "width": 37,
      "height": 31,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2060,
      "version": 1,
      "versionNonce": 32060,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          37,
          31
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_32a",
      "type": "arrow",
      "x": 847,
      "y": 263,
      "width": 38,
      "height": 32,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2061,
      "version": 1,
      "versionNonce": 32061,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          38,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_32b",
      "type": "arrow",
      "x": 1027,
      "y": 263,
      "width": 37,
      "height": 32,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2062,
      "version": 1,
      "versionNonce": 32062,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -37,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_33",
      "type": "arrow",
      "x": 937,
      "y": 353,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2063,
      "version": 1,
      "versionNonce": 32063,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_34",
      "type": "arrow",
      "x": 937,
      "y": 443,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2064,
      "version": 1,
      "versionNonce": 32064,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_41",
      "type": "arrow",
      "x": 1322,
      "y": 174,
      "width": 0,
      "height": 31,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2065,
      "version": 1,
      "versionNonce": 32065,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          31
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_42",
      "type": "arrow",
      "x": 1322,
      "y": 263,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2066,
      "version": 1,
      "versionNonce": 32066,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_43",
      "type": "arrow",
      "x": 1322,
      "y": 353,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2067,
      "version": 1,
      "versionNonce": 32067,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_44",
      "type": "arrow",
      "x": 1322,
      "y": 443,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2068,
      "version": 1,
      "versionNonce": 32068,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_x1",
      "type": "arrow",
      "x": 350,
      "y": 324,
      "width": 40,
      "height": 90,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 90,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2069,
      "version": 1,
      "versionNonce": 32069,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          90
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_x2",
      "type": "arrow",
      "x": 725,
      "y": 234,
      "width": 40,
      "height": 0,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 90,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2070,
      "version": 1,
      "versionNonce": 32070,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          0
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_x3",
      "type": "arrow",
      "x": 1110,
      "y": 324,
      "width": 40,
      "height": 0,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 90,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2071,
      "version": 1,
      "versionNonce": 32071,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          0
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_x4",
      "type": "arrow",
      "x": 1110,
      "y": 414,
      "width": 40,
      "height": 0,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 90,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 2072,
      "version": 1,
      "versionNonce": 32072,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          0
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    }
  ],
  "appState": {
    "gridSize": null,
    "viewBackgroundColor": "#ffffff"
  },
  "files": {}
}
```
%%
