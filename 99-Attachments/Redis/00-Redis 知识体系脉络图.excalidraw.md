---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
Redis 核心基石：纯内存 + 单线程事件循环 + IO 多路复用
（Redis 6.0+ 可选多线程网络 IO，命令执行仍单线程） ^t01

高效存储与原子执行 ^t02

动态编码切换（省内存 → 保性能）
redisObject · SDS · intset · listpack · quicklist ^t03

高性能检索与平滑扩容
全局哈希表（渐进式 Rehash）· 跳表 SkipList ^t04

高压缩场景扩展结构
Bitmap · HyperLogLog · GEO · Stream ^t05

降低 RTT 与服务端原子执行
Pipeline · 事务（MULTI+WATCH）· Lua 脚本 ^t06

持久化与内存治理 ^t07

AOF 写命令日志
刷盘策略 · 重写缓冲 ^t08

RDB 内存快照
BGSAVE · fork+COW ^t09

混合持久化
RDB 二进制全量头 + AOF 增量写命令尾 ^t10

过期清理与容量上限兜底
惰性+定期删除 · 8种淘汰策略（LRU / LFU） ^t11

线上稳定性治理
大 Key 拆分（UNLINK）· 热 Key 打散 · 延迟排查 ^t12

高可用与水平扩展 ^t13

主从复制（读写分离与备份）
全量 RDB 同步 + 增量续传
（区分 replication buffer 与 backlog） ^t14

哨兵（Sentinel）自动故障转移
SDOWN → ODOWN → Raft 选主 · 防脑裂 ^t15

Redis Cluster 水平分片集群
16384 哈希槽 + Hash Tag
Gossip 通信 + MOVED / ASK 重定向 ^t16

缓存架构与分布式实战 ^t17

分布式锁演进与 Redisson
SET NX + Lua → 看门狗续期 & Hash 可重入
主从丢锁风险（Redlock 争议 / ZK·etcd） ^t18

缓存异常防护
穿透（布隆/空值）· 击穿（互斥/逻辑过期）· 雪崩 ^t19

缓存与 DB 双写一致性
Cache-Aside · 延迟双删 · Canal 订阅 Binlog
弱一致兜底 + 过期时间防脏数据 ^t20

图例：实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（RDB 支撑主从全量同步 / 主从异步致锁丢失 / 高可用防雪崩 / 单线程防卡顿） ^t21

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
      "seed": 5001,
      "version": 1,
      "versionNonce": 15001,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t01"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5002,
      "version": 1,
      "versionNonce": 25002,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "Redis 核心基石：纯内存 + 单线程事件循环 + IO 多路复用\n（Redis 6.0+ 可选多线程网络 IO，命令执行仍单线程）",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "Redis 核心基石：纯内存 + 单线程事件循环 + IO 多路复用\n（Redis 6.0+ 可选多线程网络 IO，命令执行仍单线程）",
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
      "seed": 5003,
      "version": 1,
      "versionNonce": 15003,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t02"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5004,
      "version": 1,
      "versionNonce": 25004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "高效存储与原子执行",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "高效存储与原子执行",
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
      "seed": 5005,
      "version": 1,
      "versionNonce": 15005,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t03"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5006,
      "version": 1,
      "versionNonce": 25006,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "动态编码切换（省内存 → 保性能）\nredisObject · SDS · intset · listpack · quicklist",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "动态编码切换（省内存 → 保性能）\nredisObject · SDS · intset · listpack · quicklist",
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
      "seed": 5007,
      "version": 1,
      "versionNonce": 15007,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t04"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5008,
      "version": 1,
      "versionNonce": 25008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "高性能检索与平滑扩容\n全局哈希表（渐进式 Rehash）· 跳表 SkipList",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r04",
      "originalText": "高性能检索与平滑扩容\n全局哈希表（渐进式 Rehash）· 跳表 SkipList",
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
      "seed": 5009,
      "version": 1,
      "versionNonce": 15009,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t05"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5010,
      "version": 1,
      "versionNonce": 25010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "高压缩场景扩展结构\nBitmap · HyperLogLog · GEO · Stream",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r05",
      "originalText": "高压缩场景扩展结构\nBitmap · HyperLogLog · GEO · Stream",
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
      "seed": 5011,
      "version": 1,
      "versionNonce": 15011,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t06"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5012,
      "version": 1,
      "versionNonce": 25012,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "降低 RTT 与服务端原子执行\nPipeline · 事务（MULTI+WATCH）· Lua 脚本",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r06",
      "originalText": "降低 RTT 与服务端原子执行\nPipeline · 事务（MULTI+WATCH）· Lua 脚本",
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
      "seed": 5013,
      "version": 1,
      "versionNonce": 15013,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t07"
        }
      ],
      "updated": 1735210000000,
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
      "seed": 5014,
      "version": 1,
      "versionNonce": 25014,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "持久化与内存治理",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r07",
      "originalText": "持久化与内存治理",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r08",
      "type": "rectangle",
      "x": 420,
      "y": 214,
      "width": 174,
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
      "seed": 5015,
      "version": 1,
      "versionNonce": 15015,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t08"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t08",
      "type": "text",
      "x": 428,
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
      "seed": 5016,
      "version": 1,
      "versionNonce": 25016,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "AOF 写命令日志\n刷盘策略 · 重写缓冲",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r08",
      "originalText": "AOF 写命令日志\n刷盘策略 · 重写缓冲",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r09",
      "type": "rectangle",
      "x": 606,
      "y": 214,
      "width": 174,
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
      "seed": 5017,
      "version": 1,
      "versionNonce": 15017,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t09"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t09",
      "type": "text",
      "x": 614,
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
      "seed": 5018,
      "version": 1,
      "versionNonce": 25018,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "RDB 内存快照\nBGSAVE · fork+COW",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r09",
      "originalText": "RDB 内存快照\nBGSAVE · fork+COW",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r10",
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
      "seed": 5019,
      "version": 1,
      "versionNonce": 15019,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t10"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t10",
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
      "seed": 5020,
      "version": 1,
      "versionNonce": 25020,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "混合持久化\nRDB 二进制全量头 + AOF 增量写命令尾",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r10",
      "originalText": "混合持久化\nRDB 二进制全量头 + AOF 增量写命令尾",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r11",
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
      "seed": 5021,
      "version": 1,
      "versionNonce": 15021,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t11"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t11",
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
      "seed": 5022,
      "version": 1,
      "versionNonce": 25022,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "过期清理与容量上限兜底\n惰性+定期删除 · 8种淘汰策略（LRU / LFU）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r11",
      "originalText": "过期清理与容量上限兜底\n惰性+定期删除 · 8种淘汰策略（LRU / LFU）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r12",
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
      "seed": 5023,
      "version": 1,
      "versionNonce": 15023,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t12"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t12",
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
      "seed": 5024,
      "version": 1,
      "versionNonce": 25024,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "线上稳定性治理\n大 Key 拆分（UNLINK）· 热 Key 打散 · 延迟排查",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r12",
      "originalText": "线上稳定性治理\n大 Key 拆分（UNLINK）· 热 Key 打散 · 延迟排查",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r13",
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
      "seed": 5025,
      "version": 1,
      "versionNonce": 15025,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t13"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t13",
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
      "seed": 5026,
      "version": 1,
      "versionNonce": 25026,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "高可用与水平扩展",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r13",
      "originalText": "高可用与水平扩展",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r14",
      "type": "rectangle",
      "x": 820,
      "y": 214,
      "width": 360,
      "height": 82,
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
      "seed": 5027,
      "version": 1,
      "versionNonce": 15027,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t14"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t14",
      "type": "text",
      "x": 828,
      "y": 228.68,
      "width": 344,
      "height": 52.65,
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
      "seed": 5028,
      "version": 1,
      "versionNonce": 25028,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "主从复制（读写分离与备份）\n全量 RDB 同步 + 增量续传\n（区分 replication buffer 与 backlog）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r14",
      "originalText": "主从复制（读写分离与备份）\n全量 RDB 同步 + 增量续传\n（区分 replication buffer 与 backlog）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r15",
      "type": "rectangle",
      "x": 820,
      "y": 338,
      "width": 360,
      "height": 76,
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
      "seed": 5029,
      "version": 1,
      "versionNonce": 15029,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t15"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t15",
      "type": "text",
      "x": 828,
      "y": 358.45,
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
      "seed": 5030,
      "version": 1,
      "versionNonce": 25030,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "哨兵（Sentinel）自动故障转移\nSDOWN → ODOWN → Raft 选主 · 防脑裂",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r15",
      "originalText": "哨兵（Sentinel）自动故障转移\nSDOWN → ODOWN → Raft 选主 · 防脑裂",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r16",
      "type": "rectangle",
      "x": 820,
      "y": 456,
      "width": 360,
      "height": 82,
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
      "seed": 5031,
      "version": 1,
      "versionNonce": 15031,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t16"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t16",
      "type": "text",
      "x": 828,
      "y": 470.68,
      "width": 344,
      "height": 52.65,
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
      "seed": 5032,
      "version": 1,
      "versionNonce": 25032,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "Redis Cluster 水平分片集群\n16384 哈希槽 + Hash Tag\nGossip 通信 + MOVED / ASK 重定向",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r16",
      "originalText": "Redis Cluster 水平分片集群\n16384 哈希槽 + Hash Tag\nGossip 通信 + MOVED / ASK 重定向",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r17",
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
      "seed": 5033,
      "version": 1,
      "versionNonce": 15033,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t17"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t17",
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
      "seed": 5034,
      "version": 1,
      "versionNonce": 25034,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "缓存架构与分布式实战",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r17",
      "originalText": "缓存架构与分布式实战",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r18",
      "type": "rectangle",
      "x": 1220,
      "y": 214,
      "width": 360,
      "height": 82,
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
      "seed": 5035,
      "version": 1,
      "versionNonce": 15035,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t18"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t18",
      "type": "text",
      "x": 1228,
      "y": 228.68,
      "width": 344,
      "height": 52.65,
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
      "seed": 5036,
      "version": 1,
      "versionNonce": 25036,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "分布式锁演进与 Redisson\nSET NX + Lua → 看门狗续期 & Hash 可重入\n主从丢锁风险（Redlock 争议 / ZK·etcd）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r18",
      "originalText": "分布式锁演进与 Redisson\nSET NX + Lua → 看门狗续期 & Hash 可重入\n主从丢锁风险（Redlock 争议 / ZK·etcd）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r19",
      "type": "rectangle",
      "x": 1220,
      "y": 338,
      "width": 360,
      "height": 76,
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
      "seed": 5037,
      "version": 1,
      "versionNonce": 15037,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t19"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t19",
      "type": "text",
      "x": 1228,
      "y": 358.45,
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
      "seed": 5038,
      "version": 1,
      "versionNonce": 25038,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "缓存异常防护\n穿透（布隆/空值）· 击穿（互斥/逻辑过期）· 雪崩",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r19",
      "originalText": "缓存异常防护\n穿透（布隆/空值）· 击穿（互斥/逻辑过期）· 雪崩",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r20",
      "type": "rectangle",
      "x": 1220,
      "y": 456,
      "width": 360,
      "height": 82,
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
      "seed": 5039,
      "version": 1,
      "versionNonce": 15039,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t20"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t20",
      "type": "text",
      "x": 1228,
      "y": 470.68,
      "width": 344,
      "height": 52.65,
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
      "seed": 5040,
      "version": 1,
      "versionNonce": 25040,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "缓存与 DB 双写一致性\nCache-Aside · 延迟双删 · Canal 订阅 Binlog\n弱一致兜底 + 过期时间防脏数据",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r20",
      "originalText": "缓存与 DB 双写一致性\nCache-Aside · 延迟双删 · Canal 订阅 Binlog\n弱一致兜底 + 过期时间防脏数据",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r21",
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
      "seed": 5041,
      "version": 1,
      "versionNonce": 15041,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t21"
        }
      ],
      "updated": 1735210000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t21",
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
      "seed": 5042,
      "version": 1,
      "versionNonce": 25042,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "图例：实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（RDB 支撑主从全量同步 / 主从异步致锁丢失 / 高可用防雪崩 / 单线程防卡顿）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r21",
      "originalText": "图例：实线箭头 = 模块内演进与支撑     虚线箭头 = 跨模块核心因果（RDB 支撑主从全量同步 / 主从异步致锁丢失 / 高可用防雪崩 / 单线程防卡顿）",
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
      "seed": 5043,
      "version": 1,
      "versionNonce": 35043,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5044,
      "version": 1,
      "versionNonce": 35044,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5045,
      "version": 1,
      "versionNonce": 35045,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5046,
      "version": 1,
      "versionNonce": 35046,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5047,
      "version": 1,
      "versionNonce": 35047,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5048,
      "version": 1,
      "versionNonce": 35048,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5049,
      "version": 1,
      "versionNonce": 35049,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "seed": 5050,
      "version": 1,
      "versionNonce": 35050,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "x": 545,
      "y": 178,
      "width": 38,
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
      "seed": 5051,
      "version": 1,
      "versionNonce": 35051,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a10",
      "type": "arrow",
      "x": 655,
      "y": 178,
      "width": 38,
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
      "seed": 5052,
      "version": 1,
      "versionNonce": 35052,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a11",
      "type": "arrow",
      "x": 507,
      "y": 284,
      "width": 38,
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
      "seed": 5053,
      "version": 1,
      "versionNonce": 35053,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a12",
      "type": "arrow",
      "x": 693,
      "y": 284,
      "width": 38,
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
      "seed": 5054,
      "version": 1,
      "versionNonce": 35054,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a13",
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
      "seed": 5055,
      "version": 1,
      "versionNonce": 35055,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a14",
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
      "seed": 5056,
      "version": 1,
      "versionNonce": 35056,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a15",
      "type": "arrow",
      "x": 1000,
      "y": 178,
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
      "seed": 5057,
      "version": 1,
      "versionNonce": 35057,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a16",
      "type": "arrow",
      "x": 1000,
      "y": 296,
      "width": 0,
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
      "seed": 5058,
      "version": 1,
      "versionNonce": 35058,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a17",
      "type": "arrow",
      "x": 1000,
      "y": 414,
      "width": 0,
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
      "seed": 5059,
      "version": 1,
      "versionNonce": 35059,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a18",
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
      "seed": 5060,
      "version": 1,
      "versionNonce": 35060,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "y": 296,
      "width": 0,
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
      "seed": 5061,
      "version": 1,
      "versionNonce": 35061,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a20",
      "type": "arrow",
      "x": 1400,
      "y": 414,
      "width": 0,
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
      "seed": 5062,
      "version": 1,
      "versionNonce": 35062,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a21",
      "type": "arrow",
      "x": 380,
      "y": 355,
      "width": 40,
      "height": 212,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 5063,
      "version": 1,
      "versionNonce": 35063,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          40,
          212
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
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 5064,
      "version": 1,
      "versionNonce": 35064,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a23",
      "type": "arrow",
      "x": 1180,
      "y": 255,
      "width": 40,
      "height": 0,
      "angle": 0,
      "strokeColor": "#e8590c",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 5065,
      "version": 1,
      "versionNonce": 35065,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
      "id": "a24",
      "type": "arrow",
      "x": 1180,
      "y": 376,
      "width": 40,
      "height": 0,
      "angle": 0,
      "strokeColor": "#6741d9",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 5066,
      "version": 1,
      "versionNonce": 35066,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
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
