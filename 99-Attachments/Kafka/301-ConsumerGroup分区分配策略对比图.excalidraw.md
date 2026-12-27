---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Text Elements
Consumer Group 四种分区分配策略对比 ^tx000001

RangeAssignor（按 Topic 均分）
多 Topic 时余数全给 C0，前重后轻 ^tx000002

RoundRobinAssignor（拉平轮询）
订阅一致时极均匀，订阅不同会倾斜 ^tx000003

StickyAssignor（黏性分配）
均匀 + 尽量保留原分配（仍为 Eager STW） ^tx000004

CooperativeStickyAssignor（生产推荐）
黏性 + 渐进式协作，只迁移变动分区 ^tx000005

消除 STW ^tx000006

%%
# Drawing
```json
{
  "type": "excalidraw",
  "version": 2,
  "source": "https://github.com/zsviczian/obsidian-excalidraw-plugin/releases/tag/2.0.0",
  "elements": [
    {
      "id": "tx000001",
      "type": "text",
      "x": 40,
      "y": 20,
      "width": 410,
      "height": 25,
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
      "seed": 401,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "Consumer Group 四种分区分配策略对比",
      "rawText": "Consumer Group 四种分区分配策略对比",
      "originalText": "Consumer Group 四种分区分配策略对比",
      "fontSize": 20,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000001",
      "type": "rectangle",
      "x": 40,
      "y": 80,
      "width": 420,
      "height": 80,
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
      "seed": 201,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "tx000002",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "tx000002",
      "type": "text",
      "x": 102.0,
      "y": 100.0,
      "width": 296,
      "height": 40,
      "angle": 0,
      "strokeColor": "#1e293b",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 302,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "RangeAssignor（按 Topic 均分）\n多 Topic 时余数全给 C0，前重后轻",
      "rawText": "RangeAssignor（按 Topic 均分）\n多 Topic 时余数全给 C0，前重后轻",
      "originalText": "RangeAssignor（按 Topic 均分）\n多 Topic 时余数全给 C0，前重后轻",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000001",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000002",
      "type": "rectangle",
      "x": 490,
      "y": 80,
      "width": 420,
      "height": 80,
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
      "seed": 202,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "tx000003",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "tx000003",
      "type": "text",
      "x": 556.5,
      "y": 100.0,
      "width": 287,
      "height": 40,
      "angle": 0,
      "strokeColor": "#1e293b",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 303,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "RoundRobinAssignor（拉平轮询）\n订阅一致时极均匀，订阅不同会倾斜",
      "rawText": "RoundRobinAssignor（拉平轮询）\n订阅一致时极均匀，订阅不同会倾斜",
      "originalText": "RoundRobinAssignor（拉平轮询）\n订阅一致时极均匀，订阅不同会倾斜",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000002",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000003",
      "type": "rectangle",
      "x": 40,
      "y": 200,
      "width": 420,
      "height": 85,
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
      "seed": 203,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "tx000004",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "tx000004",
      "type": "text",
      "x": 69.0,
      "y": 222.5,
      "width": 362,
      "height": 40,
      "angle": 0,
      "strokeColor": "#1e293b",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 304,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "StickyAssignor（黏性分配）\n均匀 + 尽量保留原分配（仍为 Eager STW）",
      "rawText": "StickyAssignor（黏性分配）\n均匀 + 尽量保留原分配（仍为 Eager STW）",
      "originalText": "StickyAssignor（黏性分配）\n均匀 + 尽量保留原分配（仍为 Eager STW）",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000003",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000004",
      "type": "rectangle",
      "x": 490,
      "y": 200,
      "width": 420,
      "height": 85,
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
      "seed": 204,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": [
        {
          "id": "tx000005",
          "type": "text"
        }
      ],
      "updated": 1,
      "link": null,
      "locked": false
    },
    {
      "id": "tx000005",
      "type": "text",
      "x": 522.0,
      "y": 222.5,
      "width": 356,
      "height": 40,
      "angle": 0,
      "strokeColor": "#1e293b",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 305,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "CooperativeStickyAssignor（生产推荐）\n黏性 + 渐进式协作，只迁移变动分区",
      "rawText": "CooperativeStickyAssignor（生产推荐）\n黏性 + 渐进式协作，只迁移变动分区",
      "originalText": "CooperativeStickyAssignor（生产推荐）\n黏性 + 渐进式协作，只迁移变动分区",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000004",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000001",
      "type": "arrow",
      "x": 460,
      "y": 242.5,
      "width": 30,
      "height": 1,
      "angle": 0,
      "strokeColor": "#16a34a",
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
      "seed": 501,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0.0
        ],
        [
          30,
          0.0
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "tx000006",
      "type": "text",
      "x": 444.5,
      "y": 218.5,
      "width": 61,
      "height": 20,
      "angle": 0,
      "strokeColor": "#16a34a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 1,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 406,
      "version": 1,
      "versionNonce": 1,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1,
      "link": null,
      "locked": false,
      "text": "消除 STW",
      "rawText": "消除 STW",
      "originalText": "消除 STW",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "autoResize": true,
      "lineHeight": 1.25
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
