---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠== You can decompress Drawing data with a command palette EDITED: Compressed to save space.

# Excalidraw Data

## Text Elements
基于 Canal + MQ 的异步缓存最终一致架构 ^txt0001

业务服务 → 只管更新 MySQL（代码零侵入） ^btxt0003

Canal（伪装成 MySQL 从库实时拉取 Binlog） ^btxt0005

缓存同步消费者 → 执行 DEL key（失败重试至 ACK） ^btxt0007

产生 Binlog 日志 ^txt0009

投递变更事件到 MQ ^txt0011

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
      "width": 383,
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
      "text": "基于 Canal + MQ 的异步缓存最终一致架构",
      "fontSize": 18,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "基于 Canal + MQ 的异步缓存最终一致架构",
      "lineHeight": 1.35,
      "baseline": 16
    },
    {
      "id": "box0002",
      "type": "rectangle",
      "x": 60,
      "y": 70,
      "width": 336,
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
      "x": 72.0,
      "y": 82.5,
      "width": 312,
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
      "seed": 1085,
      "version": 1,
      "versionNonce": 1102,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "业务服务 → 只管更新 MySQL（代码零侵入）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "box0002",
      "originalText": "业务服务 → 只管更新 MySQL（代码零侵入）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "box0004",
      "type": "rectangle",
      "x": 60,
      "y": 165,
      "width": 355,
      "height": 48,
      "angle": 0,
      "strokeColor": "#0891b2",
      "backgroundColor": "#cffafe",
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
      "x": 72.0,
      "y": 177.5,
      "width": 331,
      "height": 23,
      "angle": 0,
      "strokeColor": "#164e63",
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
      "text": "Canal（伪装成 MySQL 从库实时拉取 Binlog）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "box0004",
      "originalText": "Canal（伪装成 MySQL 从库实时拉取 Binlog）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "box0006",
      "type": "rectangle",
      "x": 60,
      "y": 260,
      "width": 402,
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
      "seed": 1187,
      "version": 1,
      "versionNonce": 1204,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "btxt0007",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "btxt0007",
      "type": "text",
      "x": 72.0,
      "y": 272.5,
      "width": 378,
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
      "seed": 1221,
      "version": 1,
      "versionNonce": 1238,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "缓存同步消费者 → 执行 DEL key（失败重试至 ACK）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "box0006",
      "originalText": "缓存同步消费者 → 执行 DEL key（失败重试至 ACK）",
      "lineHeight": 1.35,
      "baseline": 12
    },
    {
      "id": "arr0008",
      "type": "arrow",
      "x": 228.0,
      "y": 118,
      "width": 9.5,
      "height": 47,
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
      "seed": 1255,
      "version": 1,
      "versionNonce": 1272,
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
          9.5,
          47
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "txt0009",
      "type": "text",
      "x": 261.25,
      "y": 131.5,
      "width": 123,
      "height": 22,
      "angle": 0,
      "strokeColor": "#334155",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 1289,
      "version": 1,
      "versionNonce": 1306,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "产生 Binlog 日志",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "产生 Binlog 日志",
      "lineHeight": 1.35,
      "baseline": 11
    },
    {
      "id": "arr0010",
      "type": "arrow",
      "x": 237.5,
      "y": 213,
      "width": 23.5,
      "height": 47,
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
      "seed": 1323,
      "version": 1,
      "versionNonce": 1340,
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
          23.5,
          47
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "txt0011",
      "type": "text",
      "x": 280.75,
      "y": 226.5,
      "width": 127,
      "height": 22,
      "angle": 0,
      "strokeColor": "#334155",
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
      "text": "投递变更事件到 MQ",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "投递变更事件到 MQ",
      "lineHeight": 1.35,
      "baseline": 11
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
