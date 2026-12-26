---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
Redis 核心基石：纯内存 + 单线程事件循环 + IO 多路复用
（Redis 6.0+ 可选多线程网络 IO，命令执行仍单线程） ^t_root

高效存储与原子执行 ^t_c1_grp

动态编码切换（省内存 → 保性能）
redisObject / SDS / intset / listpack / quicklist ^t_c1_enc

高性能检索与平滑扩容
全局哈希表（渐进式 Rehash） / 跳表 SkipList ^t_c1_idx

高压缩场景扩展结构
Bitmap / HyperLogLog / GEO / Stream ^t_c1_ext

降低 RTT 与服务端原子执行
Pipeline / 事务（MULTI+WATCH） / Lua 脚本 ^t_c1_atom

持久化与内存治理 ^t_c2_grp

AOF 写命令日志
刷盘策略 / 重写缓冲 ^t_c2_aof

RDB 内存快照
BGSAVE / fork+COW ^t_c2_rdb

混合持久化（RDB 全量头 + AOF 增量尾） ^t_c2_mix

过期清理与容量上限兜底
惰性+定期删除 / 8种淘汰策略（近似 LRU·LFU） ^t_c2_exp

线上稳定性治理
大 Key 拆分（UNLINK） / 热 Key 打散 / 延迟排查 ^t_c2_big

高可用与水平扩展 ^t_c3_grp

主从复制（读写分离与备份）
全量 RDB 同步 + 增量续传
（区分 replication buffer 与 backlog） ^t_c3_repl

哨兵（Sentinel）自动故障转移
SDOWN → ODOWN → Raft 选主 / 防脑裂 ^t_c3_sent

Redis Cluster 水平分片集群
16384 哈希槽 + Hash Tag
Gossip 通信 + MOVED / ASK 重定向 ^t_c3_clus

缓存架构与分布式实战 ^t_c4_grp

缓存异常防护
穿透（布隆/空值）·击穿（互斥/逻辑过期）·雪崩 ^t_c4_err

缓存与 DB 双写一致性
Cache-Aside / 延迟双删 / Canal 订阅 Binlog ^t_c4_cons

分布式锁演进与 Redisson
SET NX + Lua → 看门狗续期 & Hash 可重入
主从丢锁风险（Redlock 争议 / ZK·etcd 替代） ^t_c4_lock

图例： 实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（RDB 支撑主从全量同步 / 主从异步复制引发分布式锁丢锁 / 高可用防雪崩 / 单线程防卡顿约束） ^t_legend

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
      "x": 440,
      "y": 20,
      "width": 580,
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
      "seed": 1001,
      "version": 1,
      "versionNonce": 11001,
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
      "x": 450,
      "y": 30.75,
      "width": 560,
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
      "seed": 1002,
      "version": 1,
      "versionNonce": 21002,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "Redis 核心基石：纯内存 + 单线程事件循环 + IO 多路复用\n（Redis 6.0+ 可选多线程网络 IO，命令执行仍单线程）",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "root",
      "originalText": "Redis 核心基石：纯内存 + 单线程事件循环 + IO 多路复用\n（Redis 6.0+ 可选多线程网络 IO，命令执行仍单线程）",
      "lineHeight": 1.35
    },
    {
      "id": "c1_grp",
      "type": "rectangle",
      "x": 20,
      "y": 130,
      "width": 320,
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
      "seed": 1003,
      "version": 1,
      "versionNonce": 11003,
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
      "width": 300,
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
      "seed": 1004,
      "version": 1,
      "versionNonce": 21004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "高效存储与原子执行",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_grp",
      "originalText": "高效存储与原子执行",
      "lineHeight": 1.35
    },
    {
      "id": "c1_enc",
      "type": "rectangle",
      "x": 20,
      "y": 205,
      "width": 320,
      "height": 56,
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
      "seed": 1005,
      "version": 1,
      "versionNonce": 11005,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_enc"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_enc",
      "type": "text",
      "x": 30,
      "y": 215.45,
      "width": 300,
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
      "seed": 1006,
      "version": 1,
      "versionNonce": 21006,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "动态编码切换（省内存 → 保性能）\nredisObject / SDS / intset / listpack / quicklist",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_enc",
      "originalText": "动态编码切换（省内存 → 保性能）\nredisObject / SDS / intset / listpack / quicklist",
      "lineHeight": 1.35
    },
    {
      "id": "c1_idx",
      "type": "rectangle",
      "x": 20,
      "y": 295,
      "width": 320,
      "height": 56,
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
      "seed": 1007,
      "version": 1,
      "versionNonce": 11007,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_idx"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_idx",
      "type": "text",
      "x": 30,
      "y": 305.45,
      "width": 300,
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
      "seed": 1008,
      "version": 1,
      "versionNonce": 21008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "高性能检索与平滑扩容\n全局哈希表（渐进式 Rehash） / 跳表 SkipList",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_idx",
      "originalText": "高性能检索与平滑扩容\n全局哈希表（渐进式 Rehash） / 跳表 SkipList",
      "lineHeight": 1.35
    },
    {
      "id": "c1_ext",
      "type": "rectangle",
      "x": 20,
      "y": 385,
      "width": 320,
      "height": 52,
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
      "seed": 1009,
      "version": 1,
      "versionNonce": 11009,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_ext"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_ext",
      "type": "text",
      "x": 30,
      "y": 393.45,
      "width": 300,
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
      "seed": 1010,
      "version": 1,
      "versionNonce": 21010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "高压缩场景扩展结构\nBitmap / HyperLogLog / GEO / Stream",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_ext",
      "originalText": "高压缩场景扩展结构\nBitmap / HyperLogLog / GEO / Stream",
      "lineHeight": 1.35
    },
    {
      "id": "c1_atom",
      "type": "rectangle",
      "x": 20,
      "y": 470,
      "width": 320,
      "height": 56,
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
      "seed": 1011,
      "version": 1,
      "versionNonce": 11011,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c1_atom"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c1_atom",
      "type": "text",
      "x": 30,
      "y": 480.45,
      "width": 300,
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
      "seed": 1012,
      "version": 1,
      "versionNonce": 21012,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "降低 RTT 与服务端原子执行\nPipeline / 事务（MULTI+WATCH） / Lua 脚本",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c1_atom",
      "originalText": "降低 RTT 与服务端原子执行\nPipeline / 事务（MULTI+WATCH） / Lua 脚本",
      "lineHeight": 1.35
    },
    {
      "id": "c2_grp",
      "type": "rectangle",
      "x": 380,
      "y": 130,
      "width": 330,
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
      "seed": 1013,
      "version": 1,
      "versionNonce": 11013,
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
      "x": 390,
      "y": 141.875,
      "width": 310,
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
      "seed": 1014,
      "version": 1,
      "versionNonce": 21014,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "持久化与内存治理",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_grp",
      "originalText": "持久化与内存治理",
      "lineHeight": 1.35
    },
    {
      "id": "c2_aof",
      "type": "rectangle",
      "x": 380,
      "y": 205,
      "width": 155,
      "height": 56,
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
      "seed": 1015,
      "version": 1,
      "versionNonce": 11015,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_aof"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_aof",
      "type": "text",
      "x": 390,
      "y": 215.45,
      "width": 135,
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
      "seed": 1016,
      "version": 1,
      "versionNonce": 21016,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "AOF 写命令日志\n刷盘策略 / 重写缓冲",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_aof",
      "originalText": "AOF 写命令日志\n刷盘策略 / 重写缓冲",
      "lineHeight": 1.35
    },
    {
      "id": "c2_rdb",
      "type": "rectangle",
      "x": 555,
      "y": 205,
      "width": 155,
      "height": 56,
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
      "seed": 1017,
      "version": 1,
      "versionNonce": 11017,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_rdb"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_rdb",
      "type": "text",
      "x": 565,
      "y": 215.45,
      "width": 135,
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
      "seed": 1018,
      "version": 1,
      "versionNonce": 21018,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "RDB 内存快照\nBGSAVE / fork+COW",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_rdb",
      "originalText": "RDB 内存快照\nBGSAVE / fork+COW",
      "lineHeight": 1.35
    },
    {
      "id": "c2_mix",
      "type": "rectangle",
      "x": 380,
      "y": 295,
      "width": 330,
      "height": 48,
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
      "seed": 1019,
      "version": 1,
      "versionNonce": 11019,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_mix"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_mix",
      "type": "text",
      "x": 390,
      "y": 310.225,
      "width": 310,
      "height": 17.55,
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
      "seed": 1020,
      "version": 1,
      "versionNonce": 21020,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "混合持久化（RDB 全量头 + AOF 增量尾）",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_mix",
      "originalText": "混合持久化（RDB 全量头 + AOF 增量尾）",
      "lineHeight": 1.35
    },
    {
      "id": "c2_exp",
      "type": "rectangle",
      "x": 380,
      "y": 385,
      "width": 330,
      "height": 56,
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
      "seed": 1021,
      "version": 1,
      "versionNonce": 11021,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_exp"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_exp",
      "type": "text",
      "x": 390,
      "y": 395.45,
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
      "seed": 1022,
      "version": 1,
      "versionNonce": 21022,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "过期清理与容量上限兜底\n惰性+定期删除 / 8种淘汰策略（近似 LRU·LFU）",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_exp",
      "originalText": "过期清理与容量上限兜底\n惰性+定期删除 / 8种淘汰策略（近似 LRU·LFU）",
      "lineHeight": 1.35
    },
    {
      "id": "c2_big",
      "type": "rectangle",
      "x": 380,
      "y": 470,
      "width": 330,
      "height": 56,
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
      "seed": 1023,
      "version": 1,
      "versionNonce": 11023,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c2_big"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c2_big",
      "type": "text",
      "x": 390,
      "y": 480.45,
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
      "seed": 1024,
      "version": 1,
      "versionNonce": 21024,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "线上稳定性治理\n大 Key 拆分（UNLINK） / 热 Key 打散 / 延迟排查",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c2_big",
      "originalText": "线上稳定性治理\n大 Key 拆分（UNLINK） / 热 Key 打散 / 延迟排查",
      "lineHeight": 1.35
    },
    {
      "id": "c3_grp",
      "type": "rectangle",
      "x": 750,
      "y": 130,
      "width": 330,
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
      "seed": 1025,
      "version": 1,
      "versionNonce": 11025,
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
      "x": 760,
      "y": 141.875,
      "width": 310,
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
      "seed": 1026,
      "version": 1,
      "versionNonce": 21026,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "高可用与水平扩展",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_grp",
      "originalText": "高可用与水平扩展",
      "lineHeight": 1.35
    },
    {
      "id": "c3_repl",
      "type": "rectangle",
      "x": 750,
      "y": 205,
      "width": 330,
      "height": 62,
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
      "seed": 1027,
      "version": 1,
      "versionNonce": 11027,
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
      "x": 760,
      "y": 209.675,
      "width": 310,
      "height": 52.650000000000006,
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
      "seed": 1028,
      "version": 1,
      "versionNonce": 21028,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "主从复制（读写分离与备份）\n全量 RDB 同步 + 增量续传\n（区分 replication buffer 与 backlog）",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_repl",
      "originalText": "主从复制（读写分离与备份）\n全量 RDB 同步 + 增量续传\n（区分 replication buffer 与 backlog）",
      "lineHeight": 1.35
    },
    {
      "id": "c3_sent",
      "type": "rectangle",
      "x": 750,
      "y": 305,
      "width": 330,
      "height": 56,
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
      "seed": 1029,
      "version": 1,
      "versionNonce": 11029,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_sent"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_sent",
      "type": "text",
      "x": 760,
      "y": 315.45,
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
      "seed": 1030,
      "version": 1,
      "versionNonce": 21030,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "哨兵（Sentinel）自动故障转移\nSDOWN → ODOWN → Raft 选主 / 防脑裂",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_sent",
      "originalText": "哨兵（Sentinel）自动故障转移\nSDOWN → ODOWN → Raft 选主 / 防脑裂",
      "lineHeight": 1.35
    },
    {
      "id": "c3_clus",
      "type": "rectangle",
      "x": 750,
      "y": 395,
      "width": 330,
      "height": 62,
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
      "seed": 1031,
      "version": 1,
      "versionNonce": 11031,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c3_clus"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c3_clus",
      "type": "text",
      "x": 760,
      "y": 399.675,
      "width": 310,
      "height": 52.650000000000006,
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
      "seed": 1032,
      "version": 1,
      "versionNonce": 21032,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "Redis Cluster 水平分片集群\n16384 哈希槽 + Hash Tag\nGossip 通信 + MOVED / ASK 重定向",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c3_clus",
      "originalText": "Redis Cluster 水平分片集群\n16384 哈希槽 + Hash Tag\nGossip 通信 + MOVED / ASK 重定向",
      "lineHeight": 1.35
    },
    {
      "id": "c4_grp",
      "type": "rectangle",
      "x": 1120,
      "y": 130,
      "width": 335,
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
      "seed": 1033,
      "version": 1,
      "versionNonce": 11033,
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
      "x": 1130,
      "y": 141.875,
      "width": 315,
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
      "seed": 1034,
      "version": 1,
      "versionNonce": 21034,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "缓存架构与分布式实战",
      "fontSize": 15,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_grp",
      "originalText": "缓存架构与分布式实战",
      "lineHeight": 1.35
    },
    {
      "id": "c4_err",
      "type": "rectangle",
      "x": 1120,
      "y": 205,
      "width": 335,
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
      "seed": 1035,
      "version": 1,
      "versionNonce": 11035,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_err"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_err",
      "type": "text",
      "x": 1130,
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
      "seed": 1036,
      "version": 1,
      "versionNonce": 21036,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "缓存异常防护\n穿透（布隆/空值）·击穿（互斥/逻辑过期）·雪崩",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_err",
      "originalText": "缓存异常防护\n穿透（布隆/空值）·击穿（互斥/逻辑过期）·雪崩",
      "lineHeight": 1.35
    },
    {
      "id": "c4_cons",
      "type": "rectangle",
      "x": 1120,
      "y": 300,
      "width": 335,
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
      "seed": 1037,
      "version": 1,
      "versionNonce": 11037,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_cons"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_cons",
      "type": "text",
      "x": 1130,
      "y": 311.45,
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
      "seed": 1038,
      "version": 1,
      "versionNonce": 21038,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "缓存与 DB 双写一致性\nCache-Aside / 延迟双删 / Canal 订阅 Binlog",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_cons",
      "originalText": "缓存与 DB 双写一致性\nCache-Aside / 延迟双删 / Canal 订阅 Binlog",
      "lineHeight": 1.35
    },
    {
      "id": "c4_lock",
      "type": "rectangle",
      "x": 1120,
      "y": 395,
      "width": 335,
      "height": 62,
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
      "seed": 1039,
      "version": 1,
      "versionNonce": 11039,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t_c4_lock"
        }
      ],
      "updated": 1735171200000,
      "link": null,
      "locked": false
    },
    {
      "id": "t_c4_lock",
      "type": "text",
      "x": 1130,
      "y": 399.675,
      "width": 315,
      "height": 52.650000000000006,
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
      "seed": 1040,
      "version": 1,
      "versionNonce": 21040,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "分布式锁演进与 Redisson\nSET NX + Lua → 看门狗续期 & Hash 可重入\n主从丢锁风险（Redlock 争议 / ZK·etcd 替代）",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "c4_lock",
      "originalText": "分布式锁演进与 Redisson\nSET NX + Lua → 看门狗续期 & Hash 可重入\n主从丢锁风险（Redlock 争议 / ZK·etcd 替代）",
      "lineHeight": 1.35
    },
    {
      "id": "legend",
      "type": "rectangle",
      "x": 20,
      "y": 558,
      "width": 1435,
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
      "seed": 1041,
      "version": 1,
      "versionNonce": 11041,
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
      "y": 571.225,
      "width": 1415,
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
      "seed": 1042,
      "version": 1,
      "versionNonce": 21042,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735171200000,
      "link": null,
      "locked": false,
      "text": "图例： 实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（RDB 支撑主从全量同步 / 主从异步复制引发分布式锁丢锁 / 高可用防雪崩 / 单线程防卡顿约束）",
      "fontSize": 13,
      "fontFamily": 1,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "legend",
      "originalText": "图例： 实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（RDB 支撑主从全量同步 / 主从异步复制引发分布式锁丢锁 / 高可用防雪崩 / 单线程防卡顿约束）",
      "lineHeight": 1.35
    },
    {
      "id": "e_r1",
      "type": "arrow",
      "x": 560,
      "y": 82,
      "width": 380,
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
      "seed": 1043,
      "version": 1,
      "versionNonce": 31043,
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
          -380,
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
      "x": 670,
      "y": 82,
      "width": 125,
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
      "seed": 1044,
      "version": 1,
      "versionNonce": 31044,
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
          -125,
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
      "x": 790,
      "y": 82,
      "width": 125,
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
      "seed": 1045,
      "version": 1,
      "versionNonce": 31045,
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
          125,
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
      "x": 900,
      "y": 82,
      "width": 387,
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
      "seed": 1046,
      "version": 1,
      "versionNonce": 31046,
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
          387,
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
      "id": "e_1_1",
      "type": "arrow",
      "x": 180,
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
      "seed": 1047,
      "version": 1,
      "versionNonce": 31047,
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
      "id": "e_1_2",
      "type": "arrow",
      "x": 180,
      "y": 261,
      "width": 0,
      "height": 34,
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
      "seed": 1048,
      "version": 1,
      "versionNonce": 31048,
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
          34
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_1_3",
      "type": "arrow",
      "x": 180,
      "y": 351,
      "width": 0,
      "height": 34,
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
      "seed": 1049,
      "version": 1,
      "versionNonce": 31049,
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
          34
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_1_4",
      "type": "arrow",
      "x": 180,
      "y": 437,
      "width": 0,
      "height": 33,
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
      "seed": 1050,
      "version": 1,
      "versionNonce": 31050,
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
          33
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_2_1",
      "type": "arrow",
      "x": 495,
      "y": 174,
      "width": 38,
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
      "seed": 1051,
      "version": 1,
      "versionNonce": 31051,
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
      "id": "e_2_2",
      "type": "arrow",
      "x": 595,
      "y": 174,
      "width": 37,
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
      "seed": 1052,
      "version": 1,
      "versionNonce": 31052,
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
      "id": "e_2_3",
      "type": "arrow",
      "x": 457,
      "y": 261,
      "width": 38,
      "height": 34,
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
      "seed": 1053,
      "version": 1,
      "versionNonce": 31053,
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
          34
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_2_4",
      "type": "arrow",
      "x": 632,
      "y": 261,
      "width": 37,
      "height": 34,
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
      "seed": 1054,
      "version": 1,
      "versionNonce": 31054,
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
          34
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_2_5",
      "type": "arrow",
      "x": 545,
      "y": 343,
      "width": 0,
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
      "seed": 1055,
      "version": 1,
      "versionNonce": 31055,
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
      "id": "e_2_6",
      "type": "arrow",
      "x": 545,
      "y": 441,
      "width": 0,
      "height": 29,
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
      "seed": 1056,
      "version": 1,
      "versionNonce": 31056,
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
          29
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_3_1",
      "type": "arrow",
      "x": 915,
      "y": 174,
      "width": 0,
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
      "seed": 1057,
      "version": 1,
      "versionNonce": 31057,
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
      "id": "e_3_2",
      "type": "arrow",
      "x": 915,
      "y": 267,
      "width": 0,
      "height": 38,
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
      "seed": 1058,
      "version": 1,
      "versionNonce": 31058,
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
          38
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_3_3",
      "type": "arrow",
      "x": 915,
      "y": 361,
      "width": 0,
      "height": 34,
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
      "seed": 1059,
      "version": 1,
      "versionNonce": 31059,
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
          34
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_4_1",
      "type": "arrow",
      "x": 1287,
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
      "seed": 1060,
      "version": 1,
      "versionNonce": 31060,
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
      "id": "e_4_2",
      "type": "arrow",
      "x": 1287,
      "y": 263,
      "width": 0,
      "height": 37,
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
      "seed": 1061,
      "version": 1,
      "versionNonce": 31061,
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
          37
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "e_4_3",
      "type": "arrow",
      "x": 1287,
      "y": 358,
      "width": 0,
      "height": 37,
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
      "seed": 1062,
      "version": 1,
      "versionNonce": 31062,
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
          37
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
      "x": 340,
      "y": 323,
      "width": 40,
      "height": 172,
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
      "seed": 1063,
      "version": 1,
      "versionNonce": 31063,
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
          172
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
      "x": 710,
      "y": 233,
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
      "seed": 1064,
      "version": 1,
      "versionNonce": 31064,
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
      "x": 1080,
      "y": 322,
      "width": 40,
      "height": 77,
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
      "seed": 1065,
      "version": 1,
      "versionNonce": 31065,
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
          -77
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
      "x": 1080,
      "y": 250,
      "width": 40,
      "height": 165,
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
      "seed": 1066,
      "version": 1,
      "versionNonce": 31066,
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
          165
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
