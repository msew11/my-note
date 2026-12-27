---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==

# Text Elements
Dispatcher 解耦调度与 ForkJoinPool 工作窃取 ^tx000001

Actor Mailbox
(作为 Runnable 入队) ^bt000003

Worker 线程 1 Deque
[MB-1, MB-2, MB-3] ^bt000005

Worker 线程 2 Deque
[ 空闲 ] ^bt000007

执行 Actor.receive()
最多 throughput=5 条
CAS 建立 Happens-Before ^bt000009

注册调度 ^tx000011

从尾部窃取 Mailbox ^tx000013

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
      "x": 180,
      "y": 15,
      "width": 511.5999999999997,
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
      "text": "Dispatcher 解耦调度与 ForkJoinPool 工作窃取",
      "rawText": "Dispatcher 解耦调度与 ForkJoinPool 工作窃取",
      "originalText": "Dispatcher 解耦调度与 ForkJoinPool 工作窃取",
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
      "x": 30,
      "y": 90,
      "width": 230.72,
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
      "x": 50.0,
      "y": 102.5,
      "width": 190.72,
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
      "text": "Actor Mailbox\n(作为 Runnable 入队)",
      "rawText": "Actor Mailbox\n(作为 Runnable 入队)",
      "originalText": "Actor Mailbox\n(作为 Runnable 入队)",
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
      "x": 320,
      "y": 70,
      "width": 224.63999999999993,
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
      "x": 340.0,
      "y": 82.5,
      "width": 184.63999999999993,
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
      "text": "Worker 线程 1 Deque\n[MB-1, MB-2, MB-3]",
      "rawText": "Worker 线程 1 Deque\n[MB-1, MB-2, MB-3]",
      "originalText": "Worker 线程 1 Deque\n[MB-1, MB-2, MB-3]",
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
      "x": 320,
      "y": 175,
      "width": 224.63999999999993,
      "height": 65,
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
      "x": 340.0,
      "y": 187.5,
      "width": 184.63999999999993,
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
      "text": "Worker 线程 2 Deque\n[ 空闲 ]",
      "rawText": "Worker 线程 2 Deque\n[ 空闲 ]",
      "originalText": "Worker 线程 2 Deque\n[ 空闲 ]",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000006",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "bx000008",
      "type": "rectangle",
      "x": 620,
      "y": 115,
      "width": 264.31999999999994,
      "height": 84.0,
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
      "seed": 190,
      "version": 1,
      "versionNonce": 370,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "bt000009"
        }
      ],
      "updated": 1700000000000,
      "link": null,
      "locked": false
    },
    {
      "id": "bt000009",
      "type": "text",
      "x": 640.0,
      "y": 127.0,
      "width": 224.3199999999999,
      "height": 60.0,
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
      "seed": 230,
      "version": 1,
      "versionNonce": 410,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "执行 Actor.receive()\n最多 throughput=5 条\nCAS 建立 Happens-Before",
      "rawText": "执行 Actor.receive()\n最多 throughput=5 条\nCAS 建立 Happens-Before",
      "originalText": "执行 Actor.receive()\n最多 throughput=5 条\nCAS 建立 Happens-Before",
      "fontSize": 16,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "bx000008",
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000010",
      "type": "arrow",
      "x": 260.72,
      "y": 122,
      "width": 59.27999999999997,
      "height": 20,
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
          59.27999999999997,
          -20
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
      "x": 261.24,
      "y": 94.0,
      "width": 58.24000000000001,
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
      "seed": 348,
      "version": 1,
      "versionNonce": 516,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "注册调度",
      "rawText": "注册调度",
      "originalText": "注册调度",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000012",
      "type": "arrow",
      "x": 430,
      "y": 175,
      "width": 1,
      "height": 40,
      "angle": 0,
      "strokeColor": "#ca8a04",
      "backgroundColor": "transparent",
      "fillStyle": "solid",
      "strokeWidth": 2,
      "strokeStyle": "dashed",
      "roughness": 0,
      "opacity": 100,
      "groupIds": [],
      "frameId": null,
      "roundness": {
        "type": 2
      },
      "seed": 403,
      "version": 1,
      "versionNonce": 611,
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
          0,
          -40
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "tx000013",
      "type": "text",
      "x": 436.36,
      "y": 150.0,
      "width": 137.28000000000003,
      "height": 16.25,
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
      "roundness": null,
      "seed": 406,
      "version": 1,
      "versionNonce": 602,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1700000000000,
      "link": null,
      "locked": false,
      "text": "从尾部窃取 Mailbox",
      "rawText": "从尾部窃取 Mailbox",
      "originalText": "从尾部窃取 Mailbox",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "top",
      "containerId": null,
      "autoResize": true,
      "lineHeight": 1.25
    },
    {
      "id": "ar000014",
      "type": "arrow",
      "x": 544.6399999999999,
      "y": 102,
      "width": 75.36000000000013,
      "height": 45,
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
      "seed": 465,
      "version": 1,
      "versionNonce": 705,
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
          75.36000000000013,
          45
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "ar000015",
      "type": "arrow",
      "x": 544.6399999999999,
      "y": 207,
      "width": 75.36000000000013,
      "height": 37,
      "angle": 0,
      "strokeColor": "#9333ea",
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
      "seed": 496,
      "version": 1,
      "versionNonce": 752,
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
          75.36000000000013,
          -37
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
