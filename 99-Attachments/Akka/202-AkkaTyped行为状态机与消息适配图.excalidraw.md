---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
Akka Typed：Behavior[T] 状态机与 messageAdapter ^tx000001

Behavior[State1]
收到 Command(replyTo) ^bt000003

返回下一个 Behavior
(State2 / same) ^bt000005

显式 replyTo ! Resp
(编译期类型安全) ^bt000007

函数式切换 ^tx000009

外部 Actor B
返回 B.Response ^bt000012

context.messageAdapter
转换为 A.Command ^bt000014

投递回 A Mailbox
(线程安全) ^bt000016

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
      "x": 190,
      "y": 15,
      "width": 570.7999999999996,
      "height": 25.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 58,
      "version": 1,
      "versionNonce": 86,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "Akka Typed：Behavior[T] 状态机与 messageAdapter",
      "rawText": "Akka Typed：Behavior[T] 状态机与 messageAdapter",
      "originalText": "Akka Typed：Behavior[T] 状态机与 messageAdapter",
      "fontSize": 20,
      "fontFamily": 2,
      "textAlign": "left",
      "verticalAlign": "top",
      "containerId": null,
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000002",
      "type": "rectangle",
      "x": 40,
      "y": 90,
      "width": 244.47999999999993,
      "height": 65,
      "angle": 0,
      "strokeColor": "#0284c7",
      "backgroundColor": "#e0f2fe",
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
      "seed": 76,
      "version": 1,
      "versionNonce": 148,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000003"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000003",
      "type": "text",
      "x": 60.0,
      "y": 102.5,
      "width": 204.47999999999993,
      "height": 40.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 92,
      "version": 1,
      "versionNonce": 164,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "Behavior[State1]\n收到 Command(replyTo)",
      "rawText": "Behavior[State1]\n收到 Command(replyTo)",
      "originalText": "Behavior[State1]\n收到 Command(replyTo)",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000002",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000004",
      "type": "rectangle",
      "x": 340,
      "y": 90,
      "width": 218.87999999999994,
      "height": 65,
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
      "seed": 114,
      "version": 1,
      "versionNonce": 222,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000005"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000005",
      "type": "text",
      "x": 360.0,
      "y": 102.5,
      "width": 178.87999999999994,
      "height": 40.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 138,
      "version": 1,
      "versionNonce": 246,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "返回下一个 Behavior\n(State2 / same)",
      "rawText": "返回下一个 Behavior\n(State2 / same)",
      "originalText": "返回下一个 Behavior\n(State2 / same)",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000004",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000006",
      "type": "rectangle",
      "x": 630,
      "y": 90,
      "width": 224.63999999999996,
      "height": 65,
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
      "seed": 152,
      "version": 1,
      "versionNonce": 296,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000007"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000007",
      "type": "text",
      "x": 650.0,
      "y": 102.5,
      "width": 184.63999999999996,
      "height": 40.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 184,
      "version": 1,
      "versionNonce": 328,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "显式 replyTo ! Resp\n(编译期类型安全)",
      "rawText": "显式 replyTo ! Resp\n(编译期类型安全)",
      "originalText": "显式 replyTo ! Resp\n(编译期类型安全)",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000006",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000008",
      "type": "arrow",
      "x": 284.4799999999999,
      "y": 122,
      "width": 55.520000000000095,
      "height": 1,
      "angle": 0,
      "strokeColor": "#0284c7",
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
      "seed": 279,
      "version": 1,
      "versionNonce": 423,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0.0,
          0
        ],
        [
          55.520000000000095,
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
      "id": "tx000009",
      "type": "text",
      "x": 275.8399999999999,
      "y": 104.0,
      "width": 72.80000000000001,
      "height": 16.25,
      "angle": 0,
      "strokeColor": "#0284c7",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 290,
      "version": 1,
      "versionNonce": 430,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "函数式切换",
      "rawText": "函数式切换",
      "originalText": "函数式切换",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000010",
      "type": "arrow",
      "x": 558.8799999999999,
      "y": 122,
      "width": 71.12000000000012,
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
      "seed": 341,
      "version": 1,
      "versionNonce": 517,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0.0,
          0
        ],
        [
          71.12000000000012,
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
      "id": "bx000011",
      "type": "rectangle",
      "x": 40,
      "y": 220,
      "width": 210,
      "height": 64.0,
      "angle": 0,
      "strokeColor": "#ca8a04",
      "backgroundColor": "#fef9c3",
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
      "seed": 247,
      "version": 1,
      "versionNonce": 481,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000012"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000012",
      "type": "text",
      "x": 72.52,
      "y": 232.0,
      "width": 144.96,
      "height": 40.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 299,
      "version": 1,
      "versionNonce": 533,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "外部 Actor B\n返回 B.Response",
      "rawText": "外部 Actor B\n返回 B.Response",
      "originalText": "外部 Actor B\n返回 B.Response",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000011",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000013",
      "type": "rectangle",
      "x": 330,
      "y": 220,
      "width": 258.2399999999999,
      "height": 64.0,
      "angle": 0,
      "strokeColor": "#0284c7",
      "backgroundColor": "#bae6fd",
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
      "seed": 285,
      "version": 1,
      "versionNonce": 555,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000014"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000014",
      "type": "text",
      "x": 350.0,
      "y": 232.0,
      "width": 218.2399999999999,
      "height": 40.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 345,
      "version": 1,
      "versionNonce": 615,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "context.messageAdapter\n转换为 A.Command",
      "rawText": "context.messageAdapter\n转换为 A.Command",
      "originalText": "context.messageAdapter\n转换为 A.Command",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000013",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000015",
      "type": "rectangle",
      "x": 640,
      "y": 220,
      "width": 192.95999999999998,
      "height": 64.0,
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
      "seed": 323,
      "version": 1,
      "versionNonce": 629,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000016"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000016",
      "type": "text",
      "x": 660.0,
      "y": 232.0,
      "width": 152.95999999999998,
      "height": 40.0,
      "angle": 0,
      "strokeColor": "#0f172a",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "solid",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": null,
      "seed": 391,
      "version": 1,
      "versionNonce": 697,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "投递回 A Mailbox\n(线程安全)",
      "rawText": "投递回 A Mailbox\n(线程安全)",
      "originalText": "投递回 A Mailbox\n(线程安全)",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000015",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000017",
      "type": "arrow",
      "x": 250,
      "y": 250,
      "width": 80,
      "height": 1,
      "angle": 0,
      "strokeColor": "#ca8a04",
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
      "seed": 558,
      "version": 1,
      "versionNonce": 846,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0,
          0
        ],
        [
          80,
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
      "id": "ar000018",
      "type": "arrow",
      "x": 588.2399999999999,
      "y": 250,
      "width": 51.760000000000105,
      "height": 1,
      "angle": 0,
      "strokeColor": "#0284c7",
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
      "seed": 589,
      "version": 1,
      "versionNonce": 893,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "points": [
        [
          0.0,
          0
        ],
        [
          51.760000000000105,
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
