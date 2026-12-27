---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
system
单行系统表 ^t01

const
主键/唯一等值 ^t02

eq_ref
JOIN 唯一关联 ^t03

ref
普通索引等值 ^t04

range
索引范围扫描 ^t05

index
全索引树扫描 ^t06

ALL
全表扫描（禁） ^t07

EXPLAIN type 访问类型性能排序（从左到右由优到劣） ^t08

◀── 生产达标线：核心查询至少达到 range，理想为 ref / const ^t09

大表需重点治理（避免全索引/全表）──▶ ^t10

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
      "x": 22,
      "y": 66,
      "width": 114,
      "height": 74,
      "angle": 0,
      "strokeColor": "#2b8a3e",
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
      "x": 30,
      "y": 85.45,
      "width": 98,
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
      "text": "system\n单行系统表",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "system\n单行系统表",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 156,
      "y": 66,
      "width": 114,
      "height": 74,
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
      "x": 164,
      "y": 85.45,
      "width": 98,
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
      "text": "const\n主键/唯一等值",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "const\n主键/唯一等值",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 290,
      "y": 66,
      "width": 114,
      "height": 74,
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
      "x": 298,
      "y": 85.45,
      "width": 98,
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
      "text": "eq_ref\nJOIN 唯一关联",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "eq_ref\nJOIN 唯一关联",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r04",
      "type": "rectangle",
      "x": 424,
      "y": 66,
      "width": 114,
      "height": 74,
      "angle": 0,
      "strokeColor": "#1c7ed6",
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
      "x": 432,
      "y": 85.45,
      "width": 98,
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
      "seed": 4008,
      "version": 1,
      "versionNonce": 24008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "ref\n普通索引等值",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r04",
      "originalText": "ref\n普通索引等值",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r05",
      "type": "rectangle",
      "x": 558,
      "y": 66,
      "width": 114,
      "height": 74,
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
      "seed": 4009,
      "version": 1,
      "versionNonce": 14009,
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
      "x": 566,
      "y": 85.45,
      "width": 98,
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
      "text": "range\n索引范围扫描",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r05",
      "originalText": "range\n索引范围扫描",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r06",
      "type": "rectangle",
      "x": 692,
      "y": 66,
      "width": 114,
      "height": 74,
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
      "seed": 4011,
      "version": 1,
      "versionNonce": 14011,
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
      "x": 700,
      "y": 85.45,
      "width": 98,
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
      "text": "index\n全索引树扫描",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r06",
      "originalText": "index\n全索引树扫描",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r07",
      "type": "rectangle",
      "x": 826,
      "y": 66,
      "width": 114,
      "height": 74,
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
      "seed": 4013,
      "version": 1,
      "versionNonce": 14013,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t07"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t07",
      "type": "text",
      "x": 834,
      "y": 85.45,
      "width": 98,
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
      "text": "ALL\n全表扫描（禁）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r07",
      "originalText": "ALL\n全表扫描（禁）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t08",
      "type": "text",
      "x": 22,
      "y": 24,
      "width": 916,
      "height": 26,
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
      "seed": 4015,
      "version": 1,
      "versionNonce": 24015,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "EXPLAIN type 访问类型性能排序（从左到右由优到劣）",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "EXPLAIN type 访问类型性能排序（从左到右由优到劣）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t09",
      "type": "text",
      "x": 22,
      "y": 160,
      "width": 520,
      "height": 24,
      "angle": 0,
      "strokeColor": "#2b8a3e",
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
      "text": "◀── 生产达标线：核心查询至少达到 range，理想为 ref / const",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "◀── 生产达标线：核心查询至少达到 range，理想为 ref / const",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t10",
      "type": "text",
      "x": 640,
      "y": 160,
      "width": 298,
      "height": 24,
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
      "seed": 4017,
      "version": 1,
      "versionNonce": 24017,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "大表需重点治理（避免全索引/全表）──▶",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "right",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "大表需重点治理（避免全索引/全表）──▶",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a01",
      "type": "arrow",
      "x": 136,
      "y": 103,
      "width": 20,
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
          20,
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
      "x": 270,
      "y": 103,
      "width": 20,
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
          20,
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
      "id": "a03",
      "type": "arrow",
      "x": 404,
      "y": 103,
      "width": 20,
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
      "seed": 4020,
      "version": 1,
      "versionNonce": 34020,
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
          20,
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
      "id": "a04",
      "type": "arrow",
      "x": 538,
      "y": 103,
      "width": 20,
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
          20,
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
      "id": "a05",
      "type": "arrow",
      "x": 672,
      "y": 103,
      "width": 20,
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
          20,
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
      "id": "a06",
      "type": "arrow",
      "x": 806,
      "y": 103,
      "width": 20,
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
      "seed": 4023,
      "version": 1,
      "versionNonce": 34023,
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
          20,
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
