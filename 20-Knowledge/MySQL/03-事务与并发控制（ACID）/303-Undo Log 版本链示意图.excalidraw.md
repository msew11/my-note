---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
聚簇索引当前行（最新版本）
name = "王五"  |  DB_TRX_ID = 103  |  DB_ROLL_PTR ──► 指向旧版 ^t01

Undo Log 历史版本 1
name = "李四"  |  DB_TRX_ID = 102  |  DB_ROLL_PTR ──► 指向更旧版 ^t02

Undo Log 历史版本 2（链尾）
name = "张三"  |  DB_TRX_ID = 100  |  DB_ROLL_PTR = NULL ^t03

DB_ROLL_PTR 回滚指针 ^t04

DB_ROLL_PTR 回滚指针 ^t05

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
      "x": 110,
      "y": 24,
      "width": 540,
      "height": 66,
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
      "seed": 4001,
      "version": 1,
      "versionNonce": 14001,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t01"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t01",
      "type": "text",
      "x": 118,
      "y": 39.45,
      "width": 524,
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
      "seed": 4002,
      "version": 1,
      "versionNonce": 24002,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "聚簇索引当前行（最新版本）\nname = \"王五\"  |  DB_TRX_ID = 103  |  DB_ROLL_PTR ──► 指向旧版",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "聚簇索引当前行（最新版本）\nname = \"王五\"  |  DB_TRX_ID = 103  |  DB_ROLL_PTR ──► 指向旧版",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 110,
      "y": 140,
      "width": 540,
      "height": 66,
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
      "seed": 4003,
      "version": 1,
      "versionNonce": 14003,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t02"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t02",
      "type": "text",
      "x": 118,
      "y": 155.45,
      "width": 524,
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
      "seed": 4004,
      "version": 1,
      "versionNonce": 24004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "Undo Log 历史版本 1\nname = \"李四\"  |  DB_TRX_ID = 102  |  DB_ROLL_PTR ──► 指向更旧版",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "Undo Log 历史版本 1\nname = \"李四\"  |  DB_TRX_ID = 102  |  DB_ROLL_PTR ──► 指向更旧版",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 110,
      "y": 256,
      "width": 540,
      "height": 66,
      "angle": 0,
      "strokeColor": "#868e96",
      "backgroundColor": "#f8f9fa",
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
      "seed": 4005,
      "version": 1,
      "versionNonce": 14005,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t03"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t03",
      "type": "text",
      "x": 118,
      "y": 271.45,
      "width": 524,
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
      "seed": 4006,
      "version": 1,
      "versionNonce": 24006,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "Undo Log 历史版本 2（链尾）\nname = \"张三\"  |  DB_TRX_ID = 100  |  DB_ROLL_PTR = NULL",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "Undo Log 历史版本 2（链尾）\nname = \"张三\"  |  DB_TRX_ID = 100  |  DB_ROLL_PTR = NULL",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a01",
      "type": "arrow",
      "x": 380,
      "y": 90,
      "width": 0,
      "height": 50,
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
      "seed": 4007,
      "version": 1,
      "versionNonce": 34007,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          50
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t04",
      "type": "text",
      "x": 376.0,
      "y": 105.0,
      "width": 192,
      "height": 20,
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
      "seed": 4008,
      "version": 1,
      "versionNonce": 24008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "DB_ROLL_PTR 回滚指针",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "DB_ROLL_PTR 回滚指针",
      "autoResize": true,
      "lineHeight": 1.3
    },
    {
      "id": "a02",
      "type": "arrow",
      "x": 380,
      "y": 206,
      "width": 0,
      "height": 50,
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
      "seed": 4009,
      "version": 1,
      "versionNonce": 34009,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          0,
          50
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t05",
      "type": "text",
      "x": 376.0,
      "y": 221.0,
      "width": 192,
      "height": 20,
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
      "seed": 4010,
      "version": 1,
      "versionNonce": 24010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "DB_ROLL_PTR 回滚指针",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "DB_ROLL_PTR 回滚指针",
      "autoResize": true,
      "lineHeight": 1.3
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
