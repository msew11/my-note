---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Excalidraw Data

## Text Elements
基于 Canal + MQ 的异步缓存最终一致架构 ^tx000001

业务服务 → 只管更新 MySQL（代码零侵入） ^bt000003

Canal（伪装成 MySQL 从库实时拉取 Binlog） ^bt000005

缓存同步消费者 → 执行 DEL key（失败重试至 ACK） ^bt000007

产生 Binlog 日志 ^tx000009

投递变更事件到 MQ ^tx000011

%%
## Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://github.com/zsviczian/obsidian-excalidraw-plugin",
  "elements": [
    {
      "id": "tx000001",
      "type": "text",
      "x": 40,
      "y": 20,
      "width": 415,
      "height": 27,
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
      "rawText": "基于 Canal + MQ 的异步缓存最终一致架构",
      "originalText": "基于 Canal + MQ 的异步缓存最终一致架构",
      "autoResize": true,
      "fontSize": 18,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "lineHeight": 1.25,
      "baseline": 16
    },
    {
      "id": "bo000002",
      "type": "rectangle",
      "x": 60,
      "y": 70,
      "width": 436,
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
          "id": "bt000003",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000003",
      "type": "text",
      "x": 110.0,
      "y": 83.0,
      "width": 336,
      "height": 22,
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
      "rawText": "业务服务 → 只管更新 MySQL（代码零侵入）",
      "originalText": "业务服务 → 只管更新 MySQL（代码零侵入）",
      "autoResize": true,
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bo000002",
      "lineHeight": 1.25,
      "baseline": 12
    },
    {
      "id": "bo000004",
      "type": "rectangle",
      "x": 60,
      "y": 165,
      "width": 436,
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
          "id": "bt000005",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000005",
      "type": "text",
      "x": 98.0,
      "y": 178.0,
      "width": 360,
      "height": 22,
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
      "rawText": "Canal（伪装成 MySQL 从库实时拉取 Binlog）",
      "originalText": "Canal（伪装成 MySQL 从库实时拉取 Binlog）",
      "autoResize": true,
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bo000004",
      "lineHeight": 1.25,
      "baseline": 12
    },
    {
      "id": "bo000006",
      "type": "rectangle",
      "x": 60,
      "y": 260,
      "width": 444,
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
          "id": "bt000007",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000007",
      "type": "text",
      "x": 78.0,
      "y": 273.0,
      "width": 408,
      "height": 22,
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
      "rawText": "缓存同步消费者 → 执行 DEL key（失败重试至 ACK）",
      "originalText": "缓存同步消费者 → 执行 DEL key（失败重试至 ACK）",
      "autoResize": true,
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bo000006",
      "lineHeight": 1.25,
      "baseline": 12
    },
    {
      "id": "ar000008",
      "type": "arrow",
      "x": 278.0,
      "y": 118,
      "width": 0.0,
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
          0.0,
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
      "id": "tx000009",
      "type": "text",
      "x": 294.0,
      "y": 131.5,
      "width": 135,
      "height": 21,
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
      "rawText": "产生 Binlog 日志",
      "originalText": "产生 Binlog 日志",
      "autoResize": true,
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "lineHeight": 1.25,
      "baseline": 11
    },
    {
      "id": "ar000010",
      "type": "arrow",
      "x": 278.0,
      "y": 213,
      "width": 0.0,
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
          0.0,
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
      "id": "tx000011",
      "type": "text",
      "x": 294.0,
      "y": 226.5,
      "width": 138,
      "height": 21,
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
      "rawText": "投递变更事件到 MQ",
      "originalText": "投递变更事件到 MQ",
      "autoResize": true,
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "lineHeight": 1.25,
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
