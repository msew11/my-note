---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
trx_id < min_trx_id
早于最小活跃事务
O(1) 判定：已提交，可见 ^t01

min_trx_id <= trx_id < max_trx_id
并发交错区间 → 查 m_ids 列表
在列表中 = 不可见 ｜ 不在 = 可见 ^t02

trx_id >= max_trx_id
晚于快照开启的未来事务
O(1) 判定：不可见 ^t03

最高优先级特例：若 trx_id == creator_trx_id（当前事务自己修改的记录）→ 永远直接可见！ ^t04

ReadView 事务 ID 时间轴与可见性判定区间 ^t05

min_trx_id ^t06

max_trx_id ^t07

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
      "x": 30,
      "y": 86,
      "width": 250,
      "height": 84,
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
      "x": 38,
      "y": 101.67,
      "width": 234,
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
      "seed": 4002,
      "version": 1,
      "versionNonce": 24002,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "trx_id < min_trx_id\n早于最小活跃事务\nO(1) 判定：已提交，可见",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "trx_id < min_trx_id\n早于最小活跃事务\nO(1) 判定：已提交，可见",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 305,
      "y": 86,
      "width": 310,
      "height": 84,
      "angle": 0,
      "strokeColor": "#f08c00",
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
      "x": 313,
      "y": 101.67,
      "width": 294,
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
      "seed": 4004,
      "version": 1,
      "versionNonce": 24004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "min_trx_id <= trx_id < max_trx_id\n并发交错区间 → 查 m_ids 列表\n在列表中 = 不可见 ｜ 不在 = 可见",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "min_trx_id <= trx_id < max_trx_id\n并发交错区间 → 查 m_ids 列表\n在列表中 = 不可见 ｜ 不在 = 可见",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 640,
      "y": 86,
      "width": 250,
      "height": 84,
      "angle": 0,
      "strokeColor": "#c92a2a",
      "backgroundColor": "#ffe3e3",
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
      "x": 648,
      "y": 101.67,
      "width": 234,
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
      "seed": 4006,
      "version": 1,
      "versionNonce": 24006,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "trx_id >= max_trx_id\n晚于快照开启的未来事务\nO(1) 判定：不可见",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "trx_id >= max_trx_id\n晚于快照开启的未来事务\nO(1) 判定：不可见",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r04",
      "type": "rectangle",
      "x": 30,
      "y": 198,
      "width": 860,
      "height": 42,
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
      "seed": 4007,
      "version": 1,
      "versionNonce": 14007,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t04"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t04",
      "type": "text",
      "x": 38,
      "y": 210.22,
      "width": 844,
      "height": 17.55,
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
      "text": "最高优先级特例：若 trx_id == creator_trx_id（当前事务自己修改的记录）→ 永远直接可见！",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r04",
      "originalText": "最高优先级特例：若 trx_id == creator_trx_id（当前事务自己修改的记录）→ 永远直接可见！",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t05",
      "type": "text",
      "x": 30,
      "y": 22,
      "width": 860,
      "height": 24,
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
      "seed": 4009,
      "version": 1,
      "versionNonce": 24009,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "ReadView 事务 ID 时间轴与可见性判定区间",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "ReadView 事务 ID 时间轴与可见性判定区间",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t06",
      "type": "text",
      "x": 250,
      "y": 56,
      "width": 90,
      "height": 22,
      "angle": 0,
      "strokeColor": "#f08c00",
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
      "text": "min_trx_id",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "min_trx_id",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t07",
      "type": "text",
      "x": 585,
      "y": 56,
      "width": 90,
      "height": 22,
      "angle": 0,
      "strokeColor": "#c92a2a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 1,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 4011,
      "version": 1,
      "versionNonce": 24011,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "max_trx_id",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "max_trx_id",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a01",
      "type": "arrow",
      "x": 280,
      "y": 128,
      "width": 25,
      "height": 0,
      "angle": 0,
      "strokeColor": "#868e96",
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
      "seed": 4012,
      "version": 1,
      "versionNonce": 34012,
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
          25,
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
      "id": "a02",
      "type": "arrow",
      "x": 615,
      "y": 128,
      "width": 25,
      "height": 0,
      "angle": 0,
      "strokeColor": "#868e96",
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
      "seed": 4013,
      "version": 1,
      "versionNonce": 34013,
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
          25,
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
