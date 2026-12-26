---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠== You can decompress Drawing data with a command palette EDITED: Compressed to save space.

# Excalidraw Data

## Text Elements
Redis 分布式锁五代演进路线 ^txt0001

1. SETNX + EXPIRE（存在死锁漏洞） ^btxt0003

2. SET key val NX EX（原子加锁，但可能误删别人锁） ^btxt0005

3. Value 唯一标识 + Lua（原子校验解锁，但业务超时会提前释放） ^btxt0008

4. Redisson（Watchdog 自动续期 + Hash 可重入 + Pub/Sub） ^btxt0011

5. 主从异步复制丢锁难题（Redlock 争议 / 强一致改用 ZK·etcd） ^btxt0014

%%
## Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://github.com/zsviczian/obsidian-excalidraw-plugin",
  "elements": [
    {
      "id": "txt0001",
      "type": "text",
      "x": 40,
      "y": 20,
      "width": 260,
      "height": 29,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1017,
      "version": 1,
      "versionNonce": 1034,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "Redis 分布式锁五代演进路线",
      "fontSize": 18,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "Redis 分布式锁五代演进路线",
      "lineHeight": 1.35,
      "baseline": 16
    },
    {
      "id": "box0002",
      "type": "rectangle",
      "x": 60,
      "y": 70,
      "width": 520,
      "height": 48,
      "angle": 0,
      "strokeColor": "#dc2626",
      "backgroundColor": "#fee2e2",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 1051,
      "version": 1,
      "versionNonce": 1068,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "btxt0003",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "btxt0003",
      "type": "text",
      "x": 72,
      "y": 82.5,
      "width": 278,
      "height": 23,
      "angle": 0,
      "strokeColor": "#7f1d1d",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1085,
      "version": 1,
      "versionNonce": 1102,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "1. SETNX + EXPIRE（存在死锁漏洞）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "middle",
      "containerId": "box0002",
      "originalText": "1. SETNX + EXPIRE（存在死锁漏洞）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "box0004",
      "type": "rectangle",
      "x": 85,
      "y": 145,
      "width": 520,
      "height": 48,
      "angle": 0,
      "strokeColor": "#d97706",
      "backgroundColor": "#fef3c7",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 1119,
      "version": 1,
      "versionNonce": 1136,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "btxt0005",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "btxt0005",
      "type": "text",
      "x": 97,
      "y": 157.5,
      "width": 399,
      "height": 23,
      "angle": 0,
      "strokeColor": "#78350f",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1153,
      "version": 1,
      "versionNonce": 1170,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "2. SET key val NX EX（原子加锁，但可能误删别人锁）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "middle",
      "containerId": "box0004",
      "originalText": "2. SET key val NX EX（原子加锁，但可能误删别人锁）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "arr0006",
      "type": "arrow",
      "x": 100,
      "y": 118,
      "width": 25,
      "height": 27,
      "angle": 0,
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 1187,
      "version": 1,
      "versionNonce": 1204,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          25,
          27
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "box0007",
      "type": "rectangle",
      "x": 110,
      "y": 220,
      "width": 520,
      "height": 48,
      "angle": 0,
      "strokeColor": "#2563eb",
      "backgroundColor": "#dbeafe",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 1221,
      "version": 1,
      "versionNonce": 1238,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "btxt0008",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "btxt0008",
      "type": "text",
      "x": 122,
      "y": 232.5,
      "width": 469,
      "height": 23,
      "angle": 0,
      "strokeColor": "#1e3a8a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1255,
      "version": 1,
      "versionNonce": 1272,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "3. Value 唯一标识 + Lua（原子校验解锁，但业务超时会提前释放）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "middle",
      "containerId": "box0007",
      "originalText": "3. Value 唯一标识 + Lua（原子校验解锁，但业务超时会提前释放）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "arr0009",
      "type": "arrow",
      "x": 125,
      "y": 193,
      "width": 25,
      "height": 27,
      "angle": 0,
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 1289,
      "version": 1,
      "versionNonce": 1306,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          25,
          27
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "box0010",
      "type": "rectangle",
      "x": 135,
      "y": 295,
      "width": 520,
      "height": 48,
      "angle": 0,
      "strokeColor": "#16a34a",
      "backgroundColor": "#dcfce7",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 1323,
      "version": 1,
      "versionNonce": 1340,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "btxt0011",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "btxt0011",
      "type": "text",
      "x": 147,
      "y": 307.5,
      "width": 454,
      "height": 23,
      "angle": 0,
      "strokeColor": "#14532d",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1357,
      "version": 1,
      "versionNonce": 1374,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "4. Redisson（Watchdog 自动续期 + Hash 可重入 + Pub/Sub）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "middle",
      "containerId": "box0010",
      "originalText": "4. Redisson（Watchdog 自动续期 + Hash 可重入 + Pub/Sub）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "arr0012",
      "type": "arrow",
      "x": 150,
      "y": 268,
      "width": 25,
      "height": 27,
      "angle": 0,
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 1391,
      "version": 1,
      "versionNonce": 1408,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          25,
          27
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "box0013",
      "type": "rectangle",
      "x": 160,
      "y": 370,
      "width": 520,
      "height": 48,
      "angle": 0,
      "strokeColor": "#9333ea",
      "backgroundColor": "#f3e8ff",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 3
      },
      "seed": 1425,
      "version": 1,
      "versionNonce": 1442,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "btxt0014",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "btxt0014",
      "type": "text",
      "x": 172,
      "y": 382.5,
      "width": 475,
      "height": 23,
      "angle": 0,
      "strokeColor": "#581c87",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1459,
      "version": 1,
      "versionNonce": 1476,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "5. 主从异步复制丢锁难题（Redlock 争议 / 强一致改用 ZK·etcd）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "middle",
      "containerId": "box0013",
      "originalText": "5. 主从异步复制丢锁难题（Redlock 争议 / 强一致改用 ZK·etcd）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "arr0015",
      "type": "arrow",
      "x": 175,
      "y": 343,
      "width": 25,
      "height": 27,
      "angle": 0,
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 1493,
      "version": 1,
      "versionNonce": 1510,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          25,
          27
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
