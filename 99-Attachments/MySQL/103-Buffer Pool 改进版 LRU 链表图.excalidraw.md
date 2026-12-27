---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
Young 区（热区，约占 5/8）
真正的热点业务数据页，淘汰优先级最低 ^t01

Old 区（冷区，约占 3/8）
全表扫描 / 预读页快速从此区尾部淘汰 ^t02

新从磁盘读入的数据页（先放 Old 区头部） ^t03

LRU 链表头部（最热） ^t04

LRU 链表尾部（最先淘汰） ^t05

midpoint（5:3） ^t06

停留 > 1s 后再次访问 → 晋升至 Young 区头部 ^t07

%%
## Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://github.com/zsviczian/obsidian-excalidraw-plugin",
  "elements": [
    {
      "id": "a01",
      "type": "line",
      "x": 498,
      "y": 92,
      "width": 0,
      "height": 114,
      "angle": 0,
      "strokeColor": "#868e96",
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
      "seed": 5001,
      "version": 1,
      "versionNonce": 35001,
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
          114
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": null
    },
    {
      "id": "r01",
      "type": "rectangle",
      "x": 30,
      "y": 106,
      "width": 456,
      "height": 78,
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
      "seed": 5002,
      "version": 1,
      "versionNonce": 15002,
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
      "x": 38,
      "y": 127.45,
      "width": 440,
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
      "seed": 5003,
      "version": 1,
      "versionNonce": 25003,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "Young 区（热区，约占 5/8）\n真正的热点业务数据页，淘汰优先级最低",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "Young 区（热区，约占 5/8）\n真正的热点业务数据页，淘汰优先级最低",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 510,
      "y": 106,
      "width": 340,
      "height": 78,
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
      "seed": 5004,
      "version": 1,
      "versionNonce": 15004,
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
      "x": 518,
      "y": 127.45,
      "width": 324,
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
      "seed": 5005,
      "version": 1,
      "versionNonce": 25005,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "Old 区（冷区，约占 3/8）\n全表扫描 / 预读页快速从此区尾部淘汰",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "Old 区（冷区，约占 3/8）\n全表扫描 / 预读页快速从此区尾部淘汰",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 520,
      "y": 232,
      "width": 310,
      "height": 48,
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
      "seed": 5006,
      "version": 1,
      "versionNonce": 15006,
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
      "x": 528,
      "y": 247.22,
      "width": 294,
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
      "seed": 5007,
      "version": 1,
      "versionNonce": 25007,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "新从磁盘读入的数据页（先放 Old 区头部）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "新从磁盘读入的数据页（先放 Old 区头部）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t04",
      "type": "text",
      "x": 30,
      "y": 76,
      "width": 160,
      "height": 22,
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
      "seed": 5008,
      "version": 1,
      "versionNonce": 25008,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "LRU 链表头部（最热）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "LRU 链表头部（最热）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t05",
      "type": "text",
      "x": 690,
      "y": 76,
      "width": 160,
      "height": 22,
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
      "seed": 5009,
      "version": 1,
      "versionNonce": 25009,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "LRU 链表尾部（最先淘汰）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "right",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "LRU 链表尾部（最先淘汰）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "t06",
      "type": "text",
      "x": 448,
      "y": 210,
      "width": 100,
      "height": 22,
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
      "seed": 5010,
      "version": 1,
      "versionNonce": 25010,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "midpoint（5:3）",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "midpoint（5:3）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a02",
      "type": "arrow",
      "x": 610,
      "y": 106,
      "width": 385,
      "height": 56,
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
      "roundness": null,
      "seed": 5011,
      "version": 1,
      "versionNonce": 35011,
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
          -56
        ],
        [
          -385,
          -56
        ],
        [
          -385,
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
      "id": "t07",
      "type": "text",
      "x": 229.5,
      "y": 18,
      "width": 377,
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
      "seed": 5012,
      "version": 1,
      "versionNonce": 25012,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735210000000,
      "link": null,
      "locked": false,
      "text": "停留 > 1s 后再次访问 → 晋升至 Young 区头部",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "originalText": "停留 > 1s 后再次访问 → 晋升至 Young 区头部",
      "autoResize": true,
      "lineHeight": 1.3
    },
    {
      "id": "a03",
      "type": "arrow",
      "x": 610,
      "y": 232,
      "width": 60,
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
      "seed": 5013,
      "version": 1,
      "versionNonce": 35013,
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
          -60,
          -48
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
