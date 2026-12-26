---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
① 业务写事务提交
完成两阶段提交（2PC） ^t01

Binlog（归档日志）
Server 层按 ROW 格式顺序追加 ^t02

Binlog Dump 线程
监听 Binlog 变更并推送给从库 ^t03

② I/O 线程
拉取主库 Binlog 事件（半同步返回 ACK） ^t04

Relay Log（中继日志）
从库本地顺序落盘缓冲 ^t05

③ SQL 线程（并行复制）
按 LOGICAL_CLOCK / WRITESET 重放写入 ^t06

主库（Master） ^t07

从库（Slave） ^t08

网络传输 Binlog ^t09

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
      "x": 24,
      "y": 24,
      "width": 380,
      "height": 372,
      "angle": 0,
      "strokeColor": "#1971c2",
      "backgroundColor": "#f8fbff",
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
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 54,
      "y": 72,
      "width": 320,
      "height": 66,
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
      "seed": 4002,
      "version": 1,
      "versionNonce": 14002,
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
      "x": 62,
      "y": 87.45,
      "width": 304,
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
      "seed": 4003,
      "version": 1,
      "versionNonce": 24003,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "① 业务写事务提交\n完成两阶段提交（2PC）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "① 业务写事务提交\n完成两阶段提交（2PC）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 54,
      "y": 178,
      "width": 320,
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
      "seed": 4004,
      "version": 1,
      "versionNonce": 14004,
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
      "x": 62,
      "y": 193.45,
      "width": 304,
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
      "seed": 4005,
      "version": 1,
      "versionNonce": 24005,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "Binlog（归档日志）\nServer 层按 ROW 格式顺序追加",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "Binlog（归档日志）\nServer 层按 ROW 格式顺序追加",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r04",
      "type": "rectangle",
      "x": 54,
      "y": 284,
      "width": 320,
      "height": 66,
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
      "seed": 4006,
      "version": 1,
      "versionNonce": 14006,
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
      "x": 62,
      "y": 299.45,
      "width": 304,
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
      "seed": 4007,
      "version": 1,
      "versionNonce": 24007,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "Binlog Dump 线程\n监听 Binlog 变更并推送给从库",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r04",
      "originalText": "Binlog Dump 线程\n监听 Binlog 变更并推送给从库",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r05",
      "type": "rectangle",
      "x": 556,
      "y": 24,
      "width": 380,
      "height": 372,
      "angle": 0,
      "strokeColor": "#2f9e44",
      "backgroundColor": "#f6fdf7",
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
      "seed": 4008,
      "version": 1,
      "versionNonce": 14008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "r06",
      "type": "rectangle",
      "x": 586,
      "y": 72,
      "width": 320,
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
      "seed": 4009,
      "version": 1,
      "versionNonce": 14009,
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
      "x": 594,
      "y": 87.45,
      "width": 304,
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
      "seed": 4010,
      "version": 1,
      "versionNonce": 24010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "② I/O 线程\n拉取主库 Binlog 事件（半同步返回 ACK）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r06",
      "originalText": "② I/O 线程\n拉取主库 Binlog 事件（半同步返回 ACK）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r07",
      "type": "rectangle",
      "x": 586,
      "y": 178,
      "width": 320,
      "height": 66,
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
      "seed": 4011,
      "version": 1,
      "versionNonce": 14011,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t05"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t05",
      "type": "text",
      "x": 594,
      "y": 193.45,
      "width": 304,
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
      "seed": 4012,
      "version": 1,
      "versionNonce": 24012,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "Relay Log（中继日志）\n从库本地顺序落盘缓冲",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r07",
      "originalText": "Relay Log（中继日志）\n从库本地顺序落盘缓冲",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r08",
      "type": "rectangle",
      "x": 586,
      "y": 284,
      "width": 320,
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
      "seed": 4013,
      "version": 1,
      "versionNonce": 14013,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t06"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t06",
      "type": "text",
      "x": 594,
      "y": 299.45,
      "width": 304,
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
      "seed": 4014,
      "version": 1,
      "versionNonce": 24014,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "③ SQL 线程（并行复制）\n按 LOGICAL_CLOCK / WRITESET 重放写入",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r08",
      "originalText": "③ SQL 线程（并行复制）\n按 LOGICAL_CLOCK / WRITESET 重放写入",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t07",
      "type": "text",
      "x": 44,
      "y": 36,
      "width": 240,
      "height": 24,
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
      "seed": 4015,
      "version": 1,
      "versionNonce": 24015,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "主库（Master）",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "主库（Master）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t08",
      "type": "text",
      "x": 576,
      "y": 36,
      "width": 240,
      "height": 24,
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
      "seed": 4016,
      "version": 1,
      "versionNonce": 24016,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "从库（Slave）",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "从库（Slave）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a01",
      "type": "arrow",
      "x": 214,
      "y": 138,
      "width": 0,
      "height": 40,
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
      "seed": 4017,
      "version": 1,
      "versionNonce": 34017,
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
          40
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
      "x": 214,
      "y": 244,
      "width": 0,
      "height": 40,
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
      "seed": 4018,
      "version": 1,
      "versionNonce": 34018,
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
          40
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
      "x": 374,
      "y": 317,
      "width": 212,
      "height": 212,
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
      "seed": 4019,
      "version": 1,
      "versionNonce": 34019,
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
          212,
          -212
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "t09",
      "type": "text",
      "x": 410.0,
      "y": 183.0,
      "width": 140,
      "height": 20,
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
      "seed": 4020,
      "version": 1,
      "versionNonce": 24020,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "网络传输 Binlog",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "网络传输 Binlog",
      "autoResize": true,
      "lineHeight": 1.3
    },
    {
      "id": "a04",
      "type": "arrow",
      "x": 746,
      "y": 138,
      "width": 0,
      "height": 40,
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
      "seed": 4021,
      "version": 1,
      "versionNonce": 34021,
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
          40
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
      "x": 746,
      "y": 244,
      "width": 0,
      "height": 40,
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
      "seed": 4022,
      "version": 1,
      "versionNonce": 34022,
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
          40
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
