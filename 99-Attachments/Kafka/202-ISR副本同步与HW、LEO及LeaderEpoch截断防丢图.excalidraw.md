---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Text Elements
ISR 副本同步、HW/LEO 边界与 Leader Epoch 精准截断 ^tx000001

Leader 副本：LEO = 6，HW = 4
[0, 1, 2, 3] (已提交可见) | [4, 5] (未同步) ^tx000002

Follower 1 (ISR)：LEO = 4
已同步 [0, 1, 2, 3]，决定当前 HW = 4 ^tx000003

Follower 2 (OSR)：同步超时被踢出 ISR
不参与 acks=all 与 HW 计算 ^tx000004

Leader Epoch <epoch, startOffset>

1. 副本重启不再盲目按旧 HW 截断
2. 向新 Leader 发 OffsetsForLeaderEpoch
3. 按任期精准截断，消除丢数与不一致 ^tx000005

acks=all & min.isr>=2 ^tx000006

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
      "width": 579,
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
      "text": "ISR 副本同步、HW/LEO 边界与 Leader Epoch 精准截断",
      "rawText": "ISR 副本同步、HW/LEO 边界与 Leader Epoch 精准截断",
      "originalText": "ISR 副本同步、HW/LEO 边界与 Leader Epoch 精准截断",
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
      "width": 447,
      "height": 70,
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
      "x": 58.0,
      "y": 95.0,
      "width": 411,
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
      "text": "Leader 副本：LEO = 6，HW = 4\n[0, 1, 2, 3] (已提交可见) | [4, 5] (未同步)",
      "rawText": "Leader 副本：LEO = 6，HW = 4\n[0, 1, 2, 3] (已提交可见) | [4, 5] (未同步)",
      "originalText": "Leader 副本：LEO = 6，HW = 4\n[0, 1, 2, 3] (已提交可见) | [4, 5] (未同步)",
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
      "x": 40,
      "y": 180,
      "width": 420,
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
      "x": 79.0,
      "y": 192.5,
      "width": 342,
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
      "text": "Follower 1 (ISR)：LEO = 4\n已同步 [0, 1, 2, 3]，决定当前 HW = 4",
      "rawText": "Follower 1 (ISR)：LEO = 4\n已同步 [0, 1, 2, 3]，决定当前 HW = 4",
      "originalText": "Follower 1 (ISR)：LEO = 4\n已同步 [0, 1, 2, 3]，决定当前 HW = 4",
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
      "y": 275,
      "width": 420,
      "height": 65,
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
      "x": 79.0,
      "y": 287.5,
      "width": 342,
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
      "text": "Follower 2 (OSR)：同步超时被踢出 ISR\n不参与 acks=all 与 HW 计算",
      "rawText": "Follower 2 (OSR)：同步超时被踢出 ISR\n不参与 acks=all 与 HW 计算",
      "originalText": "Follower 2 (OSR)：同步超时被踢出 ISR\n不参与 acks=all 与 HW 计算",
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
      "x": 590,
      "y": 110,
      "width": 417,
      "height": 180,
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
      "x": 608.0,
      "y": 150.0,
      "width": 381,
      "height": 100,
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
      "text": "Leader Epoch <epoch, startOffset>\n\n1. 副本重启不再盲目按旧 HW 截断\n2. 向新 Leader 发 OffsetsForLeaderEpoch\n3. 按任期精准截断，消除丢数与不一致",
      "rawText": "Leader Epoch <epoch, startOffset>\n\n1. 副本重启不再盲目按旧 HW 截断\n2. 向新 Leader 发 OffsetsForLeaderEpoch\n3. 按任期精准截断，消除丢数与不一致",
      "originalText": "Leader Epoch <epoch, startOffset>\n\n1. 副本重启不再盲目按旧 HW 截断\n2. 向新 Leader 发 OffsetsForLeaderEpoch\n3. 按任期精准截断，消除丢数与不一致",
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
      "x": 487,
      "y": 115.0,
      "width": 103,
      "height": 55.0,
      "angle": 0,
      "strokeColor": "#2563eb",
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
          103,
          55.0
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
      "x": 454.0,
      "y": 118.5,
      "width": 169,
      "height": 20,
      "angle": 0,
      "strokeColor": "#2563eb",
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
      "text": "acks=all & min.isr>=2",
      "rawText": "acks=all & min.isr>=2",
      "originalText": "acks=all & min.isr>=2",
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
