---

excalidraw-plugin: parsed
tags: [excalidraw]

---
==⚠  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. ⚠==


# Excalidraw Data

## Text Elements
MySQL 三层锁体系（粒度由大到小） ^t01

全局锁（整库只读） ^t02

FTWRL
早期逻辑备份锁全库
InnoDB 已用 --single-transaction
借 MVCC 无锁热备替代 ^t03

表级锁（4 种） ^t04

显式表锁：LOCK TABLES（MyISAM 主力） ^t05

元数据锁 MDL：自动加，防 DDL 撞读写 ^t06

意向锁 IS / IX：表锁 O(1) 感知行锁 ^t07

自增锁：保障 AUTO_INCREMENT 并发安全 ^t08

行级锁（InnoDB 特有） ^t09

按读写权限划分
• 共享锁 S（FOR SHARE）
• 排他锁 X（FOR UPDATE / DML） ^t10

按索引锁定区间划分
• Record Lock（记录锁）
• Gap Lock（间隙锁）
• Next-Key Lock（临键锁） ^t11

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
      "x": 290,
      "y": 20,
      "width": 360,
      "height": 50,
      "angle": 0,
      "strokeColor": "#d9480f",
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
      "x": 298,
      "y": 34.88,
      "width": 344,
      "height": 20.25,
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
      "text": "MySQL 三层锁体系（粒度由大到小）",
      "fontSize": 15,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r01",
      "originalText": "MySQL 三层锁体系（粒度由大到小）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r02",
      "type": "rectangle",
      "x": 24,
      "y": 120,
      "width": 260,
      "height": 52,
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
      "x": 32,
      "y": 136.55,
      "width": 244,
      "height": 18.9,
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
      "seed": 4004,
      "version": 1,
      "versionNonce": 24004,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "全局锁（整库只读）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r02",
      "originalText": "全局锁（整库只读）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r03",
      "type": "rectangle",
      "x": 24,
      "y": 204,
      "width": 260,
      "height": 96,
      "angle": 0,
      "strokeColor": "#c92a2a",
      "backgroundColor": "#fff5f5",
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
      "x": 32,
      "y": 216.9,
      "width": 244,
      "height": 70.2,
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
      "text": "FTWRL\n早期逻辑备份锁全库\nInnoDB 已用 --single-transaction\n借 MVCC 无锁热备替代",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r03",
      "originalText": "FTWRL\n早期逻辑备份锁全库\nInnoDB 已用 --single-transaction\n借 MVCC 无锁热备替代",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r04",
      "type": "rectangle",
      "x": 316,
      "y": 120,
      "width": 300,
      "height": 52,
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
      "x": 324,
      "y": 136.55,
      "width": 284,
      "height": 18.9,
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
      "text": "表级锁（4 种）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r04",
      "originalText": "表级锁（4 种）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r05",
      "type": "rectangle",
      "x": 316,
      "y": 198,
      "width": 300,
      "height": 48,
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
      "x": 324,
      "y": 213.9,
      "width": 284,
      "height": 16.2,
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
      "text": "显式表锁：LOCK TABLES（MyISAM 主力）",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r05",
      "originalText": "显式表锁：LOCK TABLES（MyISAM 主力）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r06",
      "type": "rectangle",
      "x": 316,
      "y": 258,
      "width": 300,
      "height": 48,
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
      "x": 324,
      "y": 273.9,
      "width": 284,
      "height": 16.2,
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
      "text": "元数据锁 MDL：自动加，防 DDL 撞读写",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r06",
      "originalText": "元数据锁 MDL：自动加，防 DDL 撞读写",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r07",
      "type": "rectangle",
      "x": 316,
      "y": 318,
      "width": 300,
      "height": 48,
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
      "x": 324,
      "y": 333.9,
      "width": 284,
      "height": 16.2,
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
      "text": "意向锁 IS / IX：表锁 O(1) 感知行锁",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r07",
      "originalText": "意向锁 IS / IX：表锁 O(1) 感知行锁",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r08",
      "type": "rectangle",
      "x": 316,
      "y": 378,
      "width": 300,
      "height": 40,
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
      "seed": 4015,
      "version": 1,
      "versionNonce": 14015,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t08"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t08",
      "type": "text",
      "x": 324,
      "y": 389.9,
      "width": 284,
      "height": 16.2,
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
      "seed": 4016,
      "version": 1,
      "versionNonce": 24016,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "自增锁：保障 AUTO_INCREMENT 并发安全",
      "fontSize": 12,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r08",
      "originalText": "自增锁：保障 AUTO_INCREMENT 并发安全",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r09",
      "type": "rectangle",
      "x": 648,
      "y": 120,
      "width": 268,
      "height": 52,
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
      "seed": 4017,
      "version": 1,
      "versionNonce": 14017,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t09"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t09",
      "type": "text",
      "x": 656,
      "y": 136.55,
      "width": 252,
      "height": 18.9,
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
      "seed": 4018,
      "version": 1,
      "versionNonce": 24018,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "行级锁（InnoDB 特有）",
      "fontSize": 14,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r09",
      "originalText": "行级锁（InnoDB 特有）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r10",
      "type": "rectangle",
      "x": 648,
      "y": 204,
      "width": 268,
      "height": 84,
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
      "seed": 4019,
      "version": 1,
      "versionNonce": 14019,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t10"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t10",
      "type": "text",
      "x": 656,
      "y": 219.68,
      "width": 252,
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
      "seed": 4020,
      "version": 1,
      "versionNonce": 24020,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "按读写权限划分\n• 共享锁 S（FOR SHARE）\n• 排他锁 X（FOR UPDATE / DML）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r10",
      "originalText": "按读写权限划分\n• 共享锁 S（FOR SHARE）\n• 排他锁 X（FOR UPDATE / DML）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "r11",
      "type": "rectangle",
      "x": 648,
      "y": 314,
      "width": 268,
      "height": 96,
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
      "seed": 4021,
      "version": 1,
      "versionNonce": 14021,
      "isDeleted": false,
      "boundElements": [
        {
          "type": "text",
          "id": "t11"
        }
      ],
      "updated": 1735205000000,
      "link": null,
      "locked": false
    },
    {
      "id": "t11",
      "type": "text",
      "x": 656,
      "y": 326.9,
      "width": 252,
      "height": 70.2,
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
      "seed": 4022,
      "version": 1,
      "versionNonce": 24022,
      "isDeleted": false,
      "boundElements": null,
      "updated": 1735205000000,
      "link": null,
      "locked": false,
      "text": "按索引锁定区间划分\n• Record Lock（记录锁）\n• Gap Lock（间隙锁）\n• Next-Key Lock（临键锁）",
      "fontSize": 13,
      "fontFamily": 2,
      "textAlign": "center",
      "verticalAlign": "middle",
      "containerId": "r11",
      "originalText": "按索引锁定区间划分\n• Record Lock（记录锁）\n• Gap Lock（间隙锁）\n• Next-Key Lock（临键锁）",
      "autoResize": true,
      "lineHeight": 1.35
    },
    {
      "id": "a01",
      "type": "arrow",
      "x": 380,
      "y": 70,
      "width": 226,
      "height": 50,
      "angle": 0,
      "strokeColor": "#c92a2a",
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
          -226,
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
      "id": "a02",
      "type": "arrow",
      "x": 470,
      "y": 70,
      "width": 4,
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
      "seed": 4024,
      "version": 1,
      "versionNonce": 34024,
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
          -4,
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
      "id": "a03",
      "type": "arrow",
      "x": 560,
      "y": 70,
      "width": 222,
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
      "seed": 4025,
      "version": 1,
      "versionNonce": 34025,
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
          222,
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
      "id": "a04",
      "type": "arrow",
      "x": 154,
      "y": 172,
      "width": 0,
      "height": 32,
      "angle": 0,
      "strokeColor": "#c92a2a",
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
      "seed": 4026,
      "version": 1,
      "versionNonce": 34026,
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
          32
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
      "x": 466,
      "y": 172,
      "width": 0,
      "height": 26,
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
      "seed": 4027,
      "version": 1,
      "versionNonce": 34027,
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
          26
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
      "x": 782,
      "y": 172,
      "width": 0,
      "height": 32,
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
      "seed": 4028,
      "version": 1,
      "versionNonce": 34028,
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
          32
        ]
      ],
      "lastCommittedPoint": null,
      "startBinding": null,
      "endBinding": null,
      "startArrowhead": null,
      "endArrowhead": "arrow"
    },
    {
      "id": "a07",
      "type": "arrow",
      "x": 782,
      "y": 288,
      "width": 0,
      "height": 26,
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
      "seed": 4029,
      "version": 1,
      "versionNonce": 34029,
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
          26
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
