---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
MySQL 核心基石：Server 层 + InnoDB 引擎（16KB 页 + 内存缓冲）
核心矛盾：磁盘随机 I/O 极慢 vs 高并发读写与强一致持久化 ^t01

存储架构与索引调优 ^t02

内存缓冲与刷盘防损
Buffer Pool 冷热 LRU · Change Buffer · 双写缓冲 ^t03

B+ 树与聚簇索引
3~4 层高扇出 · 页分裂 · 聚簇 vs 二级索引 ^t04

回表消除与最左前缀
索引覆盖 · 索引下推 ICP · 联合索引排序 ^t05

执行计划与慢 SQL 治理
EXPLAIN 关键字段 · 深分页（游标 / 延迟关联） ^t06

事务并发与锁机制 ^t07

ACID 事务与隔离级别
A+I+D → C · RU / RC / RR（默认）/ Serializable ^t08

无锁快照读：MVCC
隐藏列 + Undo 版本链 + ReadView 可见性 ^t09

写写互斥：多粒度锁体系
MDL 锁 · 意向锁 · Record / Gap / Next-Key 锁 ^t10

死锁检测与并发治理
等待图 vs 超时 · Gap 死锁 · INNODB STATUS ^t11

日志系统与高可用架构 ^t12

Redo Log（WAL）
物理循环写 · 崩溃恢复 ^t13

Binlog（归档）
ROW 追加写 · 主从复制 ^t14

两阶段提交（2PC）+ Group Commit
保证双日志一致 · 撑起“双 1”高吞吐 ^t15

主从复制与并行回放
Dump / IO / SQL 三线程 · 半同步 · GTID ^t16

自动选主与水平分片
Orchestrator / MGR · 读写分离 · 分库分表 ^t17

工程实战与线上治理 ^t18

表结构与主键设计
紧凑类型 · utf8mb4 · 大字段拆分 · 自增 vs 雪花 ^t19

线上偶发抖动根因
Redo 写满 · Buffer Pool 刷脏 · io_capacity 调优 ^t20

Online DDL 无锁改表
COPY / INPLACE / INSTANT · gh-ost 防 MDL 雪崩 ^t21

高频故障急救链路
MDL 阻塞 · 长事务 Undo 膨胀 · CPU 与连接排查 ^t22

图例：实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块因果（B+ 树承载行锁 / ACID 依赖 Redo+2PC / Redo 写满致抖动 / Binlog 支撑 gh-ost） ^t23

%%
## Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://github.com/zsviczian/obsidian-excalidraw-plugin",
  "elements": [
    {
      "id": "r01",
      "type": "rectangle",
      "x": 430,
      "y": 20,
      "width": 740,
      "height": 70,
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
      "seed": 3001,
      "version": 1,
      "versionNonce": 13001,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t01"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t01",
      "type": "text",
      "x": 438,
      "y": 34.75,
      "width": 724,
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
      "seed": 3002,
      "version": 1,
      "versionNonce": 23002,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "MySQL 核心基石：Server 层 + InnoDB 引擎（16KB 页 + 内存缓冲）\n核心矛盾：磁盘随机 I/O 极慢 vs 高并发读写与强一致持久化",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "MySQL 核心基石：Server 层 + InnoDB 引擎（16KB 页 + 内存缓冲）\n核心矛盾：磁盘随机 I/O 极慢 vs 高并发读写与强一致持久化",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 20,
      "y": 132,
      "width": 360,
      "height": 46,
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
      "seed": 3003,
      "version": 1,
      "versionNonce": 13003,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t02"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t02",
      "type": "text",
      "x": 28,
      "y": 144.88,
      "width": 344,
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
      "seed": 3004,
      "version": 1,
      "versionNonce": 23004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "存储架构与索引调优",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "存储架构与索引调优",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 20,
      "y": 214,
      "width": 360,
      "height": 70,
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
      "seed": 3005,
      "version": 1,
      "versionNonce": 13005,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t03"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t03",
      "type": "text",
      "x": 28,
      "y": 231.45,
      "width": 344,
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
      "seed": 3006,
      "version": 1,
      "versionNonce": 23006,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "内存缓冲与刷盘防损\nBuffer Pool 冷热 LRU · Change Buffer · 双写缓冲",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "内存缓冲与刷盘防损\nBuffer Pool 冷热 LRU · Change Buffer · 双写缓冲",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r04",
      "type": "rectangle",
      "x": 20,
      "y": 320,
      "width": 360,
      "height": 70,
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
      "seed": 3007,
      "version": 1,
      "versionNonce": 13007,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t04"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t04",
      "type": "text",
      "x": 28,
      "y": 337.45,
      "width": 344,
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
      "seed": 3008,
      "version": 1,
      "versionNonce": 23008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "B+ 树与聚簇索引\n3~4 层高扇出 · 页分裂 · 聚簇 vs 二级索引",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r04",
      "originalText": "B+ 树与聚簇索引\n3~4 层高扇出 · 页分裂 · 聚簇 vs 二级索引",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r05",
      "type": "rectangle",
      "x": 20,
      "y": 426,
      "width": 360,
      "height": 70,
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
      "seed": 3009,
      "version": 1,
      "versionNonce": 13009,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t05"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t05",
      "type": "text",
      "x": 28,
      "y": 443.45,
      "width": 344,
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
      "seed": 3010,
      "version": 1,
      "versionNonce": 23010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "回表消除与最左前缀\n索引覆盖 · 索引下推 ICP · 联合索引排序",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r05",
      "originalText": "回表消除与最左前缀\n索引覆盖 · 索引下推 ICP · 联合索引排序",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r06",
      "type": "rectangle",
      "x": 20,
      "y": 532,
      "width": 360,
      "height": 70,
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
      "seed": 3011,
      "version": 1,
      "versionNonce": 13011,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t06"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t06",
      "type": "text",
      "x": 28,
      "y": 549.45,
      "width": 344,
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
      "seed": 3012,
      "version": 1,
      "versionNonce": 23012,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "执行计划与慢 SQL 治理\nEXPLAIN 关键字段 · 深分页（游标 / 延迟关联）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r06",
      "originalText": "执行计划与慢 SQL 治理\nEXPLAIN 关键字段 · 深分页（游标 / 延迟关联）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r07",
      "type": "rectangle",
      "x": 420,
      "y": 132,
      "width": 360,
      "height": 46,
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
      "seed": 3013,
      "version": 1,
      "versionNonce": 13013,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t07"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t07",
      "type": "text",
      "x": 428,
      "y": 144.88,
      "width": 344,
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
      "seed": 3014,
      "version": 1,
      "versionNonce": 23014,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "事务并发与锁机制",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r07",
      "originalText": "事务并发与锁机制",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r08",
      "type": "rectangle",
      "x": 420,
      "y": 214,
      "width": 360,
      "height": 70,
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
      "seed": 3015,
      "version": 1,
      "versionNonce": 13015,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t08"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t08",
      "type": "text",
      "x": 428,
      "y": 231.45,
      "width": 344,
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
      "seed": 3016,
      "version": 1,
      "versionNonce": 23016,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "ACID 事务与隔离级别\nA+I+D → C · RU / RC / RR（默认）/ Serializable",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r08",
      "originalText": "ACID 事务与隔离级别\nA+I+D → C · RU / RC / RR（默认）/ Serializable",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r09",
      "type": "rectangle",
      "x": 420,
      "y": 320,
      "width": 360,
      "height": 70,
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
      "seed": 3017,
      "version": 1,
      "versionNonce": 13017,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t09"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t09",
      "type": "text",
      "x": 428,
      "y": 337.45,
      "width": 344,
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
      "seed": 3018,
      "version": 1,
      "versionNonce": 23018,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "无锁快照读：MVCC\n隐藏列 + Undo 版本链 + ReadView 可见性",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r09",
      "originalText": "无锁快照读：MVCC\n隐藏列 + Undo 版本链 + ReadView 可见性",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r10",
      "type": "rectangle",
      "x": 420,
      "y": 426,
      "width": 360,
      "height": 70,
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
      "seed": 3019,
      "version": 1,
      "versionNonce": 13019,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t10"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t10",
      "type": "text",
      "x": 428,
      "y": 443.45,
      "width": 344,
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
      "seed": 3020,
      "version": 1,
      "versionNonce": 23020,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "写写互斥：多粒度锁体系\nMDL 锁 · 意向锁 · Record / Gap / Next-Key 锁",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r10",
      "originalText": "写写互斥：多粒度锁体系\nMDL 锁 · 意向锁 · Record / Gap / Next-Key 锁",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r11",
      "type": "rectangle",
      "x": 420,
      "y": 532,
      "width": 360,
      "height": 70,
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
      "seed": 3021,
      "version": 1,
      "versionNonce": 13021,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t11"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t11",
      "type": "text",
      "x": 428,
      "y": 549.45,
      "width": 344,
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
      "seed": 3022,
      "version": 1,
      "versionNonce": 23022,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "死锁检测与并发治理\n等待图 vs 超时 · Gap 死锁 · INNODB STATUS",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r11",
      "originalText": "死锁检测与并发治理\n等待图 vs 超时 · Gap 死锁 · INNODB STATUS",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r12",
      "type": "rectangle",
      "x": 820,
      "y": 132,
      "width": 360,
      "height": 46,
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
      "seed": 3023,
      "version": 1,
      "versionNonce": 13023,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t12"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t12",
      "type": "text",
      "x": 828,
      "y": 144.88,
      "width": 344,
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
      "seed": 3024,
      "version": 1,
      "versionNonce": 23024,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "日志系统与高可用架构",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r12",
      "originalText": "日志系统与高可用架构",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r13",
      "type": "rectangle",
      "x": 820,
      "y": 214,
      "width": 174,
      "height": 70,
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
      "seed": 3025,
      "version": 1,
      "versionNonce": 13025,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t13"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t13",
      "type": "text",
      "x": 828,
      "y": 231.45,
      "width": 158,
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
      "seed": 3026,
      "version": 1,
      "versionNonce": 23026,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "Redo Log（WAL）\n物理循环写 · 崩溃恢复",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r13",
      "originalText": "Redo Log（WAL）\n物理循环写 · 崩溃恢复",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r14",
      "type": "rectangle",
      "x": 1006,
      "y": 214,
      "width": 174,
      "height": 70,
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
      "seed": 3027,
      "version": 1,
      "versionNonce": 13027,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t14"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t14",
      "type": "text",
      "x": 1014,
      "y": 231.45,
      "width": 158,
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
      "seed": 3028,
      "version": 1,
      "versionNonce": 23028,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "Binlog（归档）\nROW 追加写 · 主从复制",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r14",
      "originalText": "Binlog（归档）\nROW 追加写 · 主从复制",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r15",
      "type": "rectangle",
      "x": 820,
      "y": 320,
      "width": 360,
      "height": 70,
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
      "seed": 3029,
      "version": 1,
      "versionNonce": 13029,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t15"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t15",
      "type": "text",
      "x": 828,
      "y": 337.45,
      "width": 344,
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
      "seed": 3030,
      "version": 1,
      "versionNonce": 23030,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "两阶段提交（2PC）+ Group Commit\n保证双日志一致 · 撑起“双 1”高吞吐",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r15",
      "originalText": "两阶段提交（2PC）+ Group Commit\n保证双日志一致 · 撑起“双 1”高吞吐",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r16",
      "type": "rectangle",
      "x": 820,
      "y": 426,
      "width": 360,
      "height": 70,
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
      "seed": 3031,
      "version": 1,
      "versionNonce": 13031,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t16"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t16",
      "type": "text",
      "x": 828,
      "y": 443.45,
      "width": 344,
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
      "seed": 3032,
      "version": 1,
      "versionNonce": 23032,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "主从复制与并行回放\nDump / IO / SQL 三线程 · 半同步 · GTID",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r16",
      "originalText": "主从复制与并行回放\nDump / IO / SQL 三线程 · 半同步 · GTID",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r17",
      "type": "rectangle",
      "x": 820,
      "y": 532,
      "width": 360,
      "height": 70,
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
      "seed": 3033,
      "version": 1,
      "versionNonce": 13033,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t17"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t17",
      "type": "text",
      "x": 828,
      "y": 549.45,
      "width": 344,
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
      "seed": 3034,
      "version": 1,
      "versionNonce": 23034,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "自动选主与水平分片\nOrchestrator / MGR · 读写分离 · 分库分表",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r17",
      "originalText": "自动选主与水平分片\nOrchestrator / MGR · 读写分离 · 分库分表",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r18",
      "type": "rectangle",
      "x": 1220,
      "y": 132,
      "width": 360,
      "height": 46,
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
      "seed": 3035,
      "version": 1,
      "versionNonce": 13035,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t18"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t18",
      "type": "text",
      "x": 1228,
      "y": 144.88,
      "width": 344,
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
      "seed": 3036,
      "version": 1,
      "versionNonce": 23036,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "工程实战与线上治理",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r18",
      "originalText": "工程实战与线上治理",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r19",
      "type": "rectangle",
      "x": 1220,
      "y": 214,
      "width": 360,
      "height": 70,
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
      "seed": 3037,
      "version": 1,
      "versionNonce": 13037,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t19"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t19",
      "type": "text",
      "x": 1228,
      "y": 231.45,
      "width": 344,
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
      "seed": 3038,
      "version": 1,
      "versionNonce": 23038,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "表结构与主键设计\n紧凑类型 · utf8mb4 · 大字段拆分 · 自增 vs 雪花",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r19",
      "originalText": "表结构与主键设计\n紧凑类型 · utf8mb4 · 大字段拆分 · 自增 vs 雪花",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r20",
      "type": "rectangle",
      "x": 1220,
      "y": 320,
      "width": 360,
      "height": 70,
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
      "seed": 3039,
      "version": 1,
      "versionNonce": 13039,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t20"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t20",
      "type": "text",
      "x": 1228,
      "y": 337.45,
      "width": 344,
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
      "seed": 3040,
      "version": 1,
      "versionNonce": 23040,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "线上偶发抖动根因\nRedo 写满 · Buffer Pool 刷脏 · io_capacity 调优",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r20",
      "originalText": "线上偶发抖动根因\nRedo 写满 · Buffer Pool 刷脏 · io_capacity 调优",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r21",
      "type": "rectangle",
      "x": 1220,
      "y": 426,
      "width": 360,
      "height": 70,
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
      "seed": 3041,
      "version": 1,
      "versionNonce": 13041,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t21"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t21",
      "type": "text",
      "x": 1228,
      "y": 443.45,
      "width": 344,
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
      "seed": 3042,
      "version": 1,
      "versionNonce": 23042,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "Online DDL 无锁改表\nCOPY / INPLACE / INSTANT · gh-ost 防 MDL 雪崩",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r21",
      "originalText": "Online DDL 无锁改表\nCOPY / INPLACE / INSTANT · gh-ost 防 MDL 雪崩",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r22",
      "type": "rectangle",
      "x": 1220,
      "y": 532,
      "width": 360,
      "height": 70,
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
      "seed": 3043,
      "version": 1,
      "versionNonce": 13043,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t22"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t22",
      "type": "text",
      "x": 1228,
      "y": 549.45,
      "width": 344,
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
      "seed": 3044,
      "version": 1,
      "versionNonce": 23044,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "高频故障急救链路\nMDL 阻塞 · 长事务 Undo 膨胀 · CPU 与连接排查",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r22",
      "originalText": "高频故障急救链路\nMDL 阻塞 · 长事务 Undo 膨胀 · CPU 与连接排查",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r23",
      "type": "rectangle",
      "x": 20,
      "y": 636,
      "width": 1560,
      "height": 46,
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
      "seed": 3045,
      "version": 1,
      "versionNonce": 13045,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t23"
        }
      ],
      "updated": 1735200000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t23",
      "type": "text",
      "x": 28,
      "y": 650.23,
      "width": 1544,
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
      "seed": 3046,
      "version": 1,
      "versionNonce": 23046,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "text": "图例：实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块因果（B+ 树承载行锁 / ACID 依赖 Redo+2PC / Redo 写满致抖动 / Binlog 支撑 gh-ost）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r23",
      "originalText": "图例：实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块因果（B+ 树承载行锁 / ACID 依赖 Redo+2PC / Redo 写满致抖动 / Binlog 支撑 gh-ost）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a01",
      "type": "arrow",
      "x": 590,
      "y": 90,
      "width": 390,
      "height": 42,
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
      "seed": 3047,
      "version": 1,
      "versionNonce": 33047,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -390,
          42
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a02",
      "type": "arrow",
      "x": 730,
      "y": 90,
      "width": 130,
      "height": 42,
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
      "seed": 3048,
      "version": 1,
      "versionNonce": 33048,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -130,
          42
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a03",
      "type": "arrow",
      "x": 870,
      "y": 90,
      "width": 130,
      "height": 42,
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
      "seed": 3049,
      "version": 1,
      "versionNonce": 33049,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          130,
          42
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a04",
      "type": "arrow",
      "x": 1010,
      "y": 90,
      "width": 390,
      "height": 42,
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
      "seed": 3050,
      "version": 1,
      "versionNonce": 33050,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          390,
          42
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a05",
      "type": "arrow",
      "x": 200,
      "y": 178,
      "width": 0,
      "height": 36,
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
      "seed": 3051,
      "version": 1,
      "versionNonce": 33051,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a06",
      "type": "arrow",
      "x": 200,
      "y": 284,
      "width": 0,
      "height": 36,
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
      "seed": 3052,
      "version": 1,
      "versionNonce": 33052,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a07",
      "type": "arrow",
      "x": 200,
      "y": 390,
      "width": 0,
      "height": 36,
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
      "seed": 3053,
      "version": 1,
      "versionNonce": 33053,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a08",
      "type": "arrow",
      "x": 200,
      "y": 496,
      "width": 0,
      "height": 36,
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
      "seed": 3054,
      "version": 1,
      "versionNonce": 33054,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a09",
      "type": "arrow",
      "x": 600,
      "y": 178,
      "width": 0,
      "height": 36,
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
      "seed": 3055,
      "version": 1,
      "versionNonce": 33055,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a10",
      "type": "arrow",
      "x": 600,
      "y": 284,
      "width": 0,
      "height": 36,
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
      "seed": 3056,
      "version": 1,
      "versionNonce": 33056,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a11",
      "type": "arrow",
      "x": 600,
      "y": 390,
      "width": 0,
      "height": 36,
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
      "seed": 3057,
      "version": 1,
      "versionNonce": 33057,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a12",
      "type": "arrow",
      "x": 600,
      "y": 496,
      "width": 0,
      "height": 36,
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
      "seed": 3058,
      "version": 1,
      "versionNonce": 33058,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a13",
      "type": "arrow",
      "x": 945,
      "y": 178,
      "width": 38,
      "height": 36,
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
      "seed": 3059,
      "version": 1,
      "versionNonce": 33059,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -38,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a14",
      "type": "arrow",
      "x": 1055,
      "y": 178,
      "width": 38,
      "height": 36,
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
      "seed": 3060,
      "version": 1,
      "versionNonce": 33060,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          38,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a15",
      "type": "arrow",
      "x": 907,
      "y": 284,
      "width": 38,
      "height": 36,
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
      "seed": 3061,
      "version": 1,
      "versionNonce": 33061,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          38,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a16",
      "type": "arrow",
      "x": 1093,
      "y": 284,
      "width": 38,
      "height": 36,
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
      "seed": 3062,
      "version": 1,
      "versionNonce": 33062,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          -38,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a17",
      "type": "arrow",
      "x": 1000,
      "y": 390,
      "width": 0,
      "height": 36,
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
      "seed": 3063,
      "version": 1,
      "versionNonce": 33063,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a18",
      "type": "arrow",
      "x": 1000,
      "y": 496,
      "width": 0,
      "height": 36,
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
      "seed": 3064,
      "version": 1,
      "versionNonce": 33064,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a19",
      "type": "arrow",
      "x": 1400,
      "y": 178,
      "width": 0,
      "height": 36,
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
      "seed": 3065,
      "version": 1,
      "versionNonce": 33065,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a20",
      "type": "arrow",
      "x": 1400,
      "y": 284,
      "width": 0,
      "height": 36,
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
      "seed": 3066,
      "version": 1,
      "versionNonce": 33066,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a21",
      "type": "arrow",
      "x": 1400,
      "y": 390,
      "width": 0,
      "height": 36,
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
      "seed": 3067,
      "version": 1,
      "versionNonce": 33067,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a22",
      "type": "arrow",
      "x": 1400,
      "y": 496,
      "width": 0,
      "height": 36,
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
      "seed": 3068,
      "version": 1,
      "versionNonce": 33068,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          36
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a23",
      "type": "arrow",
      "x": 380,
      "y": 355,
      "width": 40,
      "height": 106,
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
      "seed": 3069,
      "version": 1,
      "versionNonce": 33069,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          106
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a24",
      "type": "arrow",
      "x": 780,
      "y": 249,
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
      "seed": 3070,
      "version": 1,
      "versionNonce": 33070,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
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
      "id": "a25",
      "type": "arrow",
      "x": 1180,
      "y": 355,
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
      "seed": 3071,
      "version": 1,
      "versionNonce": 33071,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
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
      "id": "a26",
      "type": "arrow",
      "x": 1180,
      "y": 461,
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
      "seed": 3072,
      "version": 1,
      "versionNonce": 33072,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735200000000,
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
