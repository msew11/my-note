#!/usr/bin/env node
/**
 * Generate a razor-sharp, true-3D perspective rotating vector SVG of the my-note
 * Knowledge Galaxy directly from Quartz's contentIndex.json (zero npm dependencies).
 *
 * Uses 3D spherical force layout + perspective projection across K keyframes around
 * a tilted Y-axis:
 *   - Nodes & hub labels animate (px, py), perspective scale, and depth opacity via SMIL
 *   - All graph edges are batched per domain into synchronized SMIL <path d> morphs
 *   - Background micro-stars & hub halos animate via lightweight CSS @keyframes
 *   - 100% compatible with GitHub README <img> rendering (no <script>, no <foreignObject>)
 *
 * Usage examples:
 *   # In CI (after Quartz build):
 *   node .github/scripts/generate-galaxy-svg.mjs \
 *     --content-index quartz-site/public/static/contentIndex.json \
 *     --output profile-repo/assets/knowledge-galaxy.svg
 *
 *   # Local preview using live contentIndex.json:
 *   node .github/scripts/generate-galaxy-svg.mjs --output knowledge-galaxy.svg
 */

import fsp from "node:fs/promises";
import path from "node:path";

const PRESET_DOMAINS = [
  { key: "MySQL", label: "MySQL", color: "#89b4fa", rgb: [137, 180, 250] },
  { key: "Redis", label: "Redis", color: "#f38ba8", rgb: [243, 139, 168] },
  { key: "Kafka", label: "Kafka", color: "#cba6f7", rgb: [203, 166, 247] },
  { key: "Netty", label: "Netty", color: "#a6e3a1", rgb: [166, 227, 161] },
  { key: "Akka", label: "Akka", color: "#fab387", rgb: [250, 179, 135] },
  { key: "计算机基础", label: "计算机基础", color: "#f9e2af", rgb: [249, 226, 175] },
];

const DYNAMIC_PALETTE = [
  { color: "#94e2d5", rgb: [148, 226, 213] }, // Teal
  { color: "#f5c2e7", rgb: [245, 194, 231] }, // Pink
  { color: "#89dceb", rgb: [137, 220, 235] }, // Sky
  { color: "#eba0ac", rgb: [235, 160, 172] }, // Maroon
  { color: "#b4befe", rgb: [180, 190, 254] }, // Lavender
  { color: "#74c7ec", rgb: [116, 199, 236] }, // Sapphire
  { color: "#f2cdcd", rgb: [242, 205, 205] }, // Flamingo
  { color: "#f5e0dc", rgb: [245, 224, 220] }, // Rosewater
];

const PRESET_BY_LOWER = new Map(
  PRESET_DOMAINS.map((d, idx) => [d.key.toLowerCase(), { ...d, order: idx }]),
);
const DEFAULT_DOMAIN = {
  key: "未分类",
  label: "未分类",
  color: "#cba6f7",
  rgb: [203, 166, 247],
  anchor: [0, 0, 0],
};

function parseArgs(argv) {
  const opts = {
    contentIndex: "https://msew11.github.io/my-note/static/contentIndex.json",
    output: path.resolve(process.cwd(), "knowledge-galaxy.svg"),
    width: 840,
    height: 440,
    orbitSeconds: 24,
    keyframes: 24,
    tiltDeg: 18,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    switch (arg) {
      case "--content-index":
      case "-i":
        opts.contentIndex = next();
        break;
      case "--output":
      case "-o":
        opts.output = path.resolve(next());
        break;
      case "--width":
        opts.width = Number.parseInt(next(), 10);
        break;
      case "--height":
        opts.height = Number.parseInt(next(), 10);
        break;
      case "--orbit-seconds":
        opts.orbitSeconds = Number.parseFloat(next());
        break;
      case "--keyframes":
        opts.keyframes = Number.parseInt(next(), 10);
        break;
      case "--tilt-deg":
        opts.tiltDeg = Number.parseFloat(next());
        break;
      case "--help":
      case "-h":
        console.log(`Usage: node generate-galaxy-svg.mjs [options]
  --content-index, -i <src>  Local path or URL to contentIndex.json
  --output, -o <file>        Output SVG file path (default: ./knowledge-galaxy.svg)
  --width <px>               SVG viewBox width (default: 840)
  --height <px>              SVG viewBox height (default: 440)
  --orbit-seconds <sec>      Full 360-degree 3D Y-axis rotation period (default: 24)
  --keyframes <n>            Number of 3D projection keyframes (default: 24)
  --tilt-deg <deg>           Camera X-axis tilt angle in degrees (default: 18)`);
        process.exit(0);
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function createSeededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function decodeEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function f1(n) {
  const v = Math.round(n * 10) / 10;
  return Object.is(v, -0) ? "0" : String(v);
}

function f2(n) {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? "0" : String(v);
}

function fInt(n) {
  return String(Math.round(n));
}

function estimateTextWidth(text, fontSize = 11.5) {
  let units = 0;
  for (const ch of String(text)) {
    if (/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch)) {
      units += 1.02;
    } else if (/[A-Z]/.test(ch)) {
      units += 0.68;
    } else if (ch === " " || ch === "·") {
      units += 0.36;
    } else {
      units += 0.56;
    }
  }
  return units * fontSize;
}

function computeSphereAnchors(count, radius = 195) {
  if (count <= 0) return [];
  if (count === 1) return [[0, 0, 0]];
  const anchors = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - ((i + 0.5) / count) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + 0.55;
    anchors.push([
      Math.round(Math.cos(theta) * r * radius),
      Math.round(y * radius * 0.85),
      Math.round(Math.sin(theta) * r * radius),
    ]);
  }
  return anchors;
}

function extractDomainFromEntry(slug, meta) {
  if (!slug || !slug.toLowerCase().startsWith("20-knowledge/") || slug.endsWith("/index")) {
    return null;
  }
  const parts = slug.split("/").filter(Boolean);
  if (parts.length < 3) return null;

  let slugSeg = parts[1];
  try {
    slugSeg = decodeURIComponent(slugSeg);
  } catch {}

  const fpParts = (meta && meta.filePath ? String(meta.filePath) : "")
    .replace(/^content\//i, "")
    .replace(/\.md$/i, "")
    .split("/")
    .filter(Boolean);
  const rawLabel = decodeEntities((fpParts.length >= 3 ? fpParts[1] : slugSeg) || slugSeg).trim();
  if (!rawLabel) return null;

  const preset =
    PRESET_BY_LOWER.get(slugSeg.toLowerCase()) ||
    PRESET_BY_LOWER.get(rawLabel.toLowerCase());
  if (preset) {
    return { normKey: preset.key.toLowerCase(), key: preset.key, label: preset.label, preset };
  }
  return { normKey: slugSeg.toLowerCase(), key: rawLabel, label: rawLabel, preset: null };
}

function makeShortLabel(title, domain, isHub) {
  const t = decodeEntities(title || "");
  if (isHub) return domain === "计算机基础" ? "计算机基础" : `${domain} 总览`;
  let s = t.replace(/^\d+[-_\s]*/, "").replace(/（[^）]*）|\([^)]*\)/g, "").trim();
  if (s.length > 15) s = `${s.slice(0, 14)}…`;
  return s || t;
}

function buildGraph(data) {
  const rawEntries = Object.entries(data);
  const discovered = new Map();
  for (const [slug, meta] of rawEntries) {
    const info = extractDomainFromEntry(slug, meta);
    if (info && !discovered.has(info.normKey)) {
      discovered.set(info.normKey, info);
    }
  }

  const presetList = [];
  const extraList = [];
  for (const info of discovered.values()) {
    if (info.preset) presetList.push(info);
    else extraList.push(info);
  }
  presetList.sort((a, b) => a.preset.order - b.preset.order);
  extraList.sort((a, b) => a.label.localeCompare(b.label, "zh-CN", { numeric: true, sensitivity: "base" }));

  const ordered = [...presetList, ...extraList];
  const anchors = computeSphereAnchors(ordered.length, 195);

  const domains = [];
  const domainMap = new Map();
  const domainKeyByNorm = new Map();
  let paletteIdx = 0;

  for (let i = 0; i < ordered.length; i++) {
    const info = ordered[i];
    const style = info.preset || DYNAMIC_PALETTE[paletteIdx++ % DYNAMIC_PALETTE.length];
    const domainObj = {
      idx: i,
      key: info.key,
      label: info.label,
      color: style.color,
      rgb: style.rgb,
      anchor: anchors[i],
    };
    domains.push(domainObj);
    domainMap.set(domainObj.key, domainObj);
    domainKeyByNorm.set(info.normKey, domainObj.key);
  }

  const rand = createSeededRandom(20261227);
  const nodes = [];
  const nodeById = new Map();

  for (const [slug, meta] of rawEntries) {
    const info = extractDomainFromEntry(slug, meta);
    if (!info) continue;
    const domain = domainKeyByNorm.get(info.normKey);
    if (!domain || !domainMap.has(domain)) continue;
    const parts = slug.split("/");
    const title = decodeEntities(meta.title || parts[parts.length - 1]);
    const isHub = /^00-/.test(parts[parts.length - 1]) || title.includes("知识体系总览");
    const node = {
      id: slug,
      domain,
      title,
      shortLabel: makeShortLabel(title, domain, isHub),
      isHub,
      degree: 0,
      pulseOffset: rand(),
      x: 0,
      y: 0,
      z: 0,
    };
    nodes.push(node);
    nodeById.set(slug, node);
  }

  const edges = [];
  const edgeKeySet = new Set();
  for (const [slug, meta] of rawEntries) {
    const src = nodeById.get(slug);
    if (!src || !Array.isArray(meta.links)) continue;
    for (const targetSlug of meta.links) {
      const dst = nodeById.get(targetSlug);
      if (!dst || dst.id === src.id) continue;
      const k = src.id < dst.id ? `${src.id}::${dst.id}` : `${dst.id}::${src.id}`;
      if (edgeKeySet.has(k)) continue;
      edgeKeySet.add(k);
      edges.push({ source: src, target: dst });
      src.degree++;
      dst.degree++;
    }
  }

  // Deterministic 3D force-directed layout matching quartz-galaxy/index.html
  const N = nodes.length;
  if (N > 0) {
    const lRand = createSeededRandom(952711);
    for (const n of nodes) {
      const dom = domainMap.get(n.domain) || domains[0] || DEFAULT_DOMAIN;
      const [ax, ay, az] = dom.anchor;
      if (n.isHub) {
        n.x = ax;
        n.y = ay;
        n.z = az;
      } else {
        const r = 42 + lRand() * 68;
        const u = lRand() * 2 - 1;
        const theta = lRand() * Math.PI * 2;
        const f = Math.sqrt(1 - u * u);
        n.x = ax + r * f * Math.cos(theta);
        n.y = ay + r * u;
        n.z = az + r * f * Math.sin(theta);
      }
      n.vx = 0;
      n.vy = 0;
      n.vz = 0;
    }

    const STEPS = 140;
    for (let step = 0; step < STEPS; step++) {
      const cooling = 1 - step / (STEPS + 20);
      for (let i = 0; i < N; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < N; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dz = a.z - b.z;
          const d2 = dx * dx + dy * dy + dz * dz + 16;
          const d = Math.sqrt(d2);
          const repulse = (a.domain === b.domain ? 2100 : 1200) / d2;
          const fx = (dx / d) * repulse;
          const fy = (dy / d) * repulse;
          const fz = (dz / d) * repulse;
          a.vx += fx; a.vy += fy; a.vz += fz;
          b.vx -= fx; b.vy -= fy; b.vz -= fz;
        }
      }

      for (const e of edges) {
        const a = e.source;
        const b = e.target;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const rest = a.isHub || b.isHub ? 72 : 60;
        const force = (d - rest) * 0.032;
        const fx = (dx / d) * force;
        const fy = (dy / d) * force;
        const fz = (dz / d) * force;
        a.vx += fx; a.vy += fy; a.vz += fz;
        b.vx -= fx; b.vy -= fy; b.vz -= fz;
      }

      for (const n of nodes) {
        const dom = domainMap.get(n.domain) || domains[0] || DEFAULT_DOMAIN;
        const [ax, ay, az] = dom.anchor;
        const pull = n.isHub ? 0.14 : 0.042;
        n.vx += (ax - n.x) * pull;
        n.vy += (ay - n.y) * pull;
        n.vz += (az - n.z) * pull;
        n.vx *= 0.82; n.vy *= 0.82; n.vz *= 0.82;
        n.x += n.vx * cooling;
        n.y += n.vy * cooling;
        n.z += n.vz * cooling;
      }
    }

    let cx = 0, cy = 0, cz = 0;
    for (const n of nodes) { cx += n.x; cy += n.y; cz += n.z; }
    cx /= N; cy /= N; cz /= N;

    let maxR = 1;
    for (const n of nodes) {
      n.x -= cx; n.y -= cy; n.z -= cz;
      const r = Math.hypot(n.x, n.y, n.z);
      if (r > maxR) maxR = r;
    }
    const scale = 286 / maxR;
    for (const n of nodes) {
      // Gently widen XZ slightly so the 3D galaxy fills the 840x440 widescreen frame nicely
      n.x *= scale * 1.12;
      n.y *= scale * 0.88;
      n.z *= scale * 1.12;
    }
  }

  return { domains, domainMap, nodes, edges };
}

function project3D(x, y, z, rotY, cosX, sinX, fov) {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  const s = fov / (fov + z2);
  return { px: x1 * s, py: y2 * s, z: z2, s };
}

function build3DRingPath(radius, tiltZ, cosX, sinX, fov, fitScale, cx, cy, segs = 96) {
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const rx = Math.cos(a) * radius;
    const ry = Math.sin(a) * radius * tiltZ;
    const rz = Math.sin(a) * radius;
    const p = project3D(rx, ry, rz, 0, cosX, sinX, fov);
    const sx = cx + p.px * fitScale;
    const sy = cy + p.py * fitScale;
    pts.push(`${i === 0 ? "M" : "L"}${f1(sx)} ${f1(sy)}`);
  }
  return pts.join("");
}

function layoutDomainLegend(activeDomains, width, height) {
  const fontSize = 11;
  const dotR = 3.3;
  const dotToText = 7.5;
  const itemGap = 13;
  const padX = 14;
  const sideMargin = 14;
  const bottomMargin = 12;
  const maxBarW = Math.max(220, width - sideMargin * 2);
  const innerMaxW = maxBarW - padX * 2;

  const items = activeDomains.map((domain) => {
    const textW = estimateTextWidth(domain.label, fontSize);
    return { domain, width: dotR + dotToText + textW };
  });

  if (items.length === 0) {
    return {
      rows: [],
      barX: width * 0.5,
      barY: height - bottomMargin,
      barW: 0,
      barH: 0,
      rx: 15,
    };
  }

  const rowWidthOf = (arr) =>
    arr.reduce((sum, it) => sum + it.width, 0) + itemGap * Math.max(0, arr.length - 1);

  const totalSingleW = rowWidthOf(items);
  let rows;

  if (totalSingleW <= innerMaxW) {
    rows = [items];
  } else {
    let minRows = 1;
    let curW = 0;
    for (const it of items) {
      const add = curW === 0 ? it.width : itemGap + it.width;
      if (curW > 0 && curW + add > innerMaxW) {
        minRows++;
        curW = it.width;
      } else {
        curW += add;
      }
    }

    const n = items.length;
    const prefix = [0];
    for (const it of items) prefix.push(prefix[prefix.length - 1] + it.width);
    const spanW = (start, end) =>
      prefix[end] - prefix[start] + itemGap * Math.max(0, end - start - 1);
    const avgW = (totalSingleW - itemGap * (minRows - 1)) / minRows;

    const dp = Array.from({ length: minRows + 1 }, () => Array(n + 1).fill(Infinity));
    const prev = Array.from({ length: minRows + 1 }, () => Array(n + 1).fill(-1));
    dp[0][0] = 0;

    for (let r = 1; r <= minRows; r++) {
      for (let i = r; i <= n; i++) {
        for (let j = r - 1; j < i; j++) {
          if (!Number.isFinite(dp[r - 1][j])) continue;
          const rw = spanW(j, i);
          if (rw > innerMaxW && i - j > 1) continue;
          const diff = rw - avgW;
          const cost = dp[r - 1][j] + diff * diff;
          if (cost < dp[r][i]) {
            dp[r][i] = cost;
            prev[r][i] = j;
          }
        }
      }
    }

    rows = [];
    if (Number.isFinite(dp[minRows][n])) {
      let idx = n;
      for (let r = minRows; r >= 1; r--) {
        const start = prev[r][idx];
        rows.unshift(items.slice(start, idx));
        idx = start;
      }
    } else {
      let current = [];
      let w = 0;
      for (const it of items) {
        const add = current.length === 0 ? it.width : itemGap + it.width;
        if (current.length > 0 && w + add > innerMaxW) {
          rows.push(current);
          current = [it];
          w = it.width;
        } else {
          current.push(it);
          w += add;
        }
      }
      if (current.length) rows.push(current);
    }
  }

  const rowWidths = rows.map(rowWidthOf);
  const maxRowW = Math.max(...rowWidths);
  const barW = Math.min(maxBarW, maxRowW + padX * 2);
  const barX = (width - barW) / 2;

  const isMultiRow = rows.length > 1;
  const rowH = 21;
  const padY = 7;
  const barH = isMultiRow ? padY * 2 + rows.length * rowH : 30;
  const rx = isMultiRow ? 14 : 15;
  const barY = height - bottomMargin - barH;

  const positionedRows = rows.map((row, rIdx) => {
    const rw = rowWidths[rIdx];
    const centerY = isMultiRow ? barY + padY + rowH * (rIdx + 0.5) : barY + barH * 0.5;
    let cursorX = barX + (barW - rw) / 2;
    return row.map((it) => {
      const dotCx = cursorX + dotR;
      const textX = dotCx + dotToText;
      const textY = centerY + 3.8;
      cursorX += it.width + itemGap;
      return { domain: it.domain, dotCx, dotCy: centerY, textX, textY };
    });
  });

  return {
    rows: positionedRows,
    barX,
    barY,
    barW,
    barH,
    rx,
  };
}

function renderSvg({ domains, domainMap, nodes, edges }, opts) {
  const { width, height, orbitSeconds, keyframes, tiltDeg } = opts;
  const K = Math.max(12, Math.min(36, keyframes));
  const activeDomains = domains.filter((d) => nodes.some((n) => n.domain === d.key));
  const legend = layoutDomainLegend(activeDomains, width, height);

  const topSafe = 60;
  const botSafe = legend.barH > 0 ? height - legend.barY + 20 : 28;
  const cx = width * 0.5;
  const cy = (topSafe + (height - botSafe)) * 0.5 + 4;
  const fov = 780;
  const rotX = (tiltDeg * Math.PI) / 180;
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  // Pick optimal starting phase rotY0 so frame 0 (static preview / initial load) has clean hub separation
  const hubs = nodes.filter((n) => n.isHub);
  let startRotY = -0.35;
  let bestMinDist = -1;
  for (let k = 0; k < 36; k++) {
    const candY = (k / 36) * Math.PI * 2;
    const pts = hubs.map((n) => project3D(n.x, n.y, n.z, candY, cosX, sinX, fov));
    let minDist = Infinity;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i].px - pts[j].px, pts[i].py - pts[j].py);
        if (d < minDist) minDist = d;
      }
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      startRotY = candY;
    }
  }

  // Precompute 3D perspective projections for all nodes across K+1 keyframes (frame K === frame 0)
  const frames = [];
  let maxAbsX = 1;
  let maxTopY = 1;
  let maxBotY = 1;

  for (let f = 0; f <= K; f++) {
    const angle = startRotY + ((f % K) / K) * Math.PI * 2;
    const frameMap = new Map();
    for (const n of nodes) {
      const p = project3D(n.x, n.y, n.z, angle, cosX, sinX, fov);
      frameMap.set(n.id, p);
      if (Math.abs(p.px) > maxAbsX) maxAbsX = Math.abs(p.px);
      if (-p.py > maxTopY) maxTopY = -p.py;
      if (p.py > maxBotY) maxBotY = p.py;
    }
    frames.push(frameMap);
  }

  // Fit scale so no star or hub label clips HUD or viewport borders at any point during 360° 3D rotation
  const availX = width * 0.5 - 58;
  const availTop = cy - topSafe;
  const availBot = height - botSafe - cy;
  const fitScale = Math.min(availX / maxAbsX, availTop / maxTopY, availBot / maxBotY);

  // Depth opacity mapping: front (z < 0) bright ~1.0, back (z > 0) dim ~0.34
  const depthOpacity = (z, isHub) => {
    const norm = Math.max(-1, Math.min(1, z / 320)); // -1 = closest front, +1 = farthest back
    const base = 0.72 - norm * 0.36; // ~1.08 front -> ~0.36 back
    return Math.max(isHub ? 0.52 : 0.32, Math.min(1, base));
  };

  // Scale mapping: true perspective near-big / far-small
  const depthScale = (s) => Math.max(0.62, Math.min(1.42, s));

  // Background twinkling micro-stars across full viewport
  const bgRand = createSeededRandom(20261229);
  const bgPalette = ["#cdd6f4", "#cba6f7", "#b4befe", "#89b4fa", "#a6adc8", "#f5c2e7"];
  const bgStars = [];
  for (let i = 0; i < 140; i++) {
    const x = 10 + bgRand() * (width - 20);
    const y = 10 + bgRand() * (height - 20);
    const r = 0.55 + bgRand() * 1.1;
    const baseOpacity = 0.2 + bgRand() * 0.55;
    const color = bgPalette[Math.floor(bgRand() * bgPalette.length)];
    const cls = `tw-${(i % 4) + 1}`;
    const delay = -Number((bgRand() * 6).toFixed(1));
    bgStars.push({ x, y, r, baseOpacity, color, cls, delay });
  }

  // Domain glow radial gradients
  const glowDefs = domains
    .map((d) => {
      const [r, g, b] = d.rgb;
      return `    <radialGradient id="g${d.idx}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgb(${r},${g},${b})" stop-opacity="0.72"/>
      <stop offset="44%" stop-color="rgb(${r},${g},${b})" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="rgb(${r},${g},${b})" stop-opacity="0"/>
    </radialGradient>`;
    })
    .join("\n");

  const dur = `${orbitSeconds}s`;

  // Group edges by domain -> 1 synchronized SMIL <path> per domain (super compact & 60fps smooth!)
  const edgesByDomain = new Map(domains.map((d) => [d.key, []]));
  for (const e of edges) {
    const list = edgesByDomain.get(e.source.domain);
    if (list) list.push(e);
  }

  const edgePathEls = [];
  for (const d of domains) {
    const domEdges = edgesByDomain.get(d.key) || [];
    if (!domEdges.length) continue;
    const [r, g, b] = d.rgb;
    const framePaths = [];
    for (let f = 0; f <= K; f++) {
      const fm = frames[f];
      const segs = [];
      for (const e of domEdges) {
        const pa = fm.get(e.source.id);
        const pb = fm.get(e.target.id);
        const ax = fInt(cx + pa.px * fitScale);
        const ay = fInt(cy + pa.py * fitScale);
        const bx = fInt(cx + pb.px * fitScale);
        const by = fInt(cy + pb.py * fitScale);
        segs.push(`M${ax} ${ay}L${bx} ${by}`);
      }
      framePaths.push(segs.join(""));
    }
    edgePathEls.push(
      `      <path d="${framePaths[0]}" fill="none" stroke="rgba(${r},${g},${b},0.28)" stroke-width="0.95"><animate attributeName="d" dur="${dur}" repeatCount="indefinite" values="${framePaths.join(";")}"/></path>`,
    );
  }

  // Sort nodes back-to-front at frame 0 (hubs last so hubs paint cleanly on top)
  const sortedNodes = [...nodes].sort((a, b) => {
    if (a.isHub !== b.isHub) return a.isHub ? 1 : -1;
    return frames[0].get(b.id).z - frames[0].get(a.id).z;
  });

  // Animated 3D star nodes (SMIL translate + scale + opacity all locked to the exact same timeline as edges!)
  const nodeEls = [];
  for (const n of sortedNodes) {
    const dom = domainMap.get(n.domain) || domains[0] || DEFAULT_DOMAIN;
    const [r, g, b] = dom.rgb;
    const baseR = n.isHub ? 6.6 : 2.7 + Math.min(2.2, Math.sqrt(n.degree) * 0.55);
    const glowR = f1(baseR * (n.isHub ? 4.2 : 3.1));
    const coreR = f1(baseR);
    const pinR = f1(Math.max(1.0, baseR * 0.42));

    const posVals = [];
    const scaleVals = [];
    const opVals = [];

    for (let f = 0; f <= K; f++) {
      const p = frames[f].get(n.id);
      posVals.push(`${f1(cx + p.px * fitScale)} ${f1(cy + p.py * fitScale)}`);
      scaleVals.push(f2(depthScale(p.s)));
      opVals.push(f2(depthOpacity(p.z, n.isHub)));
    }

    const p0 = posVals[0];
    const s0 = scaleVals[0];
    const o0 = opVals[0];

    const hubHalo = n.isHub
      ? `<g class="hub-pulse" style="animation-delay:${-Number((n.pulseOffset * 3.6).toFixed(2))}s"><circle r="${f1(baseR * 1.45)}" fill="none" stroke="rgba(${r},${g},${b},0.65)" stroke-width="1.2"/></g>`
      : "";

    nodeEls.push(
      `      <g transform="translate(${p0}) scale(${s0})" opacity="${o0}">` +
        `<animateTransform attributeName="transform" type="translate" dur="${dur}" repeatCount="indefinite" values="${posVals.join(";")}"/>` +
        `<animateTransform attributeName="transform" type="scale" additive="sum" dur="${dur}" repeatCount="indefinite" values="${scaleVals.join(";")}"/>` +
        `<animate attributeName="opacity" dur="${dur}" repeatCount="indefinite" values="${opVals.join(";")}"/>` +
        `${hubHalo}<circle r="${glowR}" fill="url(#g${dom.idx})"/><circle r="${coreR}" fill="${dom.color}"/><circle r="${pinR}" fill="#f9f5ff"/></g>`,
    );
  }

  // Animated 3D hub labels (always upright, perspective-scaled & depth-faded right above each hub star)
  const labelEls = [];
  for (const n of hubs) {
    const dom = domainMap.get(n.domain) || domains[0] || DEFAULT_DOMAIN;
    const [r, g, b] = dom.rgb;
    const text = n.shortLabel;
    const fontSize = 11;
    const pillW = f1(estimateTextWidth(text, fontSize) + 16);
    const pillH = 20;
    const halfW = f1(Number(pillW) / 2);

    const posVals = [];
    const scaleVals = [];
    const opVals = [];

    for (let f = 0; f <= K; f++) {
      const p = frames[f].get(n.id);
      const sc = depthScale(p.s);
      const lx = cx + p.px * fitScale;
      const ly = cy + p.py * fitScale - (6.6 * sc + 14);
      posVals.push(`${f1(lx)} ${f1(ly)}`);
      // Gentle label scale so text stays crisp in back and prominent in front
      scaleVals.push(f2(0.82 + (sc - 0.62) * 0.36));
      opVals.push(f2(Math.max(0.45, Math.min(1, 0.78 - (p.z / 320) * 0.34))));
    }

    labelEls.push(
      `      <g transform="translate(${posVals[0]}) scale(${scaleVals[0]})" opacity="${opVals[0]}">` +
        `<animateTransform attributeName="transform" type="translate" dur="${dur}" repeatCount="indefinite" values="${posVals.join(";")}"/>` +
        `<animateTransform attributeName="transform" type="scale" additive="sum" dur="${dur}" repeatCount="indefinite" values="${scaleVals.join(";")}"/>` +
        `<animate attributeName="opacity" dur="${dur}" repeatCount="indefinite" values="${opVals.join(";")}"/>` +
        `<rect x="-${halfW}" y="-10" width="${pillW}" height="${pillH}" rx="10" fill="rgba(17,17,27,0.82)" stroke="rgba(${r},${g},${b},0.48)" stroke-width="1"/>` +
        `<text x="0" y="3.8" text-anchor="middle" fill="#f4eeff" font-size="${fontSize}" font-weight="600">${escapeXml(text)}</text></g>`,
    );
  }

  // Tilted 3D galactic orbital rings (matching quartz-galaxy/index.html)
  const ring1Path = build3DRingPath(335, 0.16, cosX, sinX, fov, fitScale, cx, cy);
  const ring2Path = build3DRingPath(240, -0.14, cosX, sinX, fov, fitScale, cx, cy);

  // Top-left brand pill
  const statsText = `· ${nodes.length} 篇笔记 · ${edges.length} 条关联`;
  const brandPillW = f1(30 + estimateTextWidth("my-note", 12) + 8 + estimateTextWidth(statsText, 11.5) + 14);

  // Bottom-centered adaptive domain legend pill
  const legendSvg = legend.rows
    .flat()
    .map(
      ({ domain, dotCx, dotCy, textX, textY }) =>
        `    <circle cx="${f1(dotCx)}" cy="${f1(dotCy)}" r="3.3" fill="${domain.color}"/>
    <text x="${f1(textX)}" y="${f1(textY)}" fill="#bac2de" font-size="11" font-weight="500">${escapeXml(domain.label)}</text>`,
    )
    .join("\n");
  const legendBlockSvg =
    legend.barW > 0
      ? `
    <!-- Bottom-centered Adaptive Domain Legend Pill -->
    <rect x="${f1(legend.barX)}" y="${f1(legend.barY)}" width="${f1(legend.barW)}" height="${f1(legend.barH)}" rx="${f1(legend.rx)}" fill="rgba(24,24,37,0.74)" stroke="rgba(205,214,244,0.14)" stroke-width="1"/>
${legendSvg}`
      : "";

  const bgStarSvg = bgStars
    .map(
      (s) =>
        `    <circle class="${s.cls}" cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f2(s.r)}" fill="${s.color}" opacity="${f2(s.baseOpacity)}" style="animation-delay:${s.delay}s"/>`,
    )
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="my-note 3D 知识星空宇宙">
  <defs>
    <clipPath id="card-clip">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" ry="16"/>
    </clipPath>
    <radialGradient id="bg-space" cx="50%" cy="46%" r="76%">
      <stop offset="0%" stop-color="#1e1e2e"/>
      <stop offset="55%" stop-color="#181825"/>
      <stop offset="100%" stop-color="#11111b"/>
    </radialGradient>
    <radialGradient id="neb1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#cba6f7" stop-opacity="0.16"/>
      <stop offset="55%" stop-color="#cba6f7" stop-opacity="0.03"/>
      <stop offset="100%" stop-color="#11111b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neb2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#b4befe" stop-opacity="0.12"/>
      <stop offset="55%" stop-color="#b4befe" stop-opacity="0.025"/>
      <stop offset="100%" stop-color="#11111b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neb3" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#89b4fa" stop-opacity="0.10"/>
      <stop offset="55%" stop-color="#89b4fa" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#11111b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="neb4" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f38ba8" stop-opacity="0.08"/>
      <stop offset="55%" stop-color="#f38ba8" stop-opacity="0.015"/>
      <stop offset="100%" stop-color="#11111b" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="brand-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#cba6f7" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#cba6f7" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="#cba6f7" stop-opacity="0"/>
    </radialGradient>
${glowDefs}
  </defs>

  <style>
    text {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
    }
    .ring-flow {
      stroke-dasharray: 6 10;
      animation: dash-flow 18s linear infinite;
    }
    .hub-pulse {
      animation: hub-breathe 3.6s ease-out infinite;
    }
    .center-ripple {
      transform-origin: ${f1(cx)}px ${f1(cy)}px;
      animation: radar-ripple 5.6s cubic-bezier(0.2, 0.6, 0.35, 1) infinite;
    }
    .center-ripple-2 {
      transform-origin: ${f1(cx)}px ${f1(cy)}px;
      animation: radar-ripple 5.6s cubic-bezier(0.2, 0.6, 0.35, 1) -2.8s infinite;
    }
    .tw-1 { animation: twinkle 3.2s ease-in-out infinite; }
    .tw-2 { animation: twinkle 4.4s ease-in-out infinite; }
    .tw-3 { animation: twinkle 5.6s ease-in-out infinite; }
    .tw-4 { animation: twinkle 6.8s ease-in-out infinite; }

    @keyframes dash-flow {
      from { stroke-dashoffset: 0; }
      to { stroke-dashoffset: -160; }
    }
    @keyframes hub-breathe {
      0% { transform: scale(0.95); opacity: 0.72; }
      75% { transform: scale(2.25); opacity: 0.08; }
      100% { transform: scale(2.45); opacity: 0; }
    }
    @keyframes radar-ripple {
      0% { transform: scale(0.35); opacity: 0.24; }
      70% { transform: scale(2.15); opacity: 0.06; }
      100% { transform: scale(2.65); opacity: 0; }
    }
    @keyframes twinkle {
      0%, 100% { opacity: 0.20; }
      50% { opacity: 0.92; }
    }
  </style>

  <g clip-path="url(#card-clip)">
    <!-- Catppuccin Mocha deep cosmic backdrop -->
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bg-space)"/>
    <circle cx="${f1(width * 0.30)}" cy="${f1(height * 0.38)}" r="${f1(width * 0.40)}" fill="url(#neb1)"/>
    <circle cx="${f1(width * 0.70)}" cy="${f1(height * 0.34)}" r="${f1(width * 0.38)}" fill="url(#neb2)"/>
    <circle cx="${f1(width * 0.52)}" cy="${f1(height * 0.72)}" r="${f1(width * 0.42)}" fill="url(#neb3)"/>
    <circle cx="${f1(width * 0.78)}" cy="${f1(height * 0.68)}" r="${f1(width * 0.30)}" fill="url(#neb4)"/>

    <!-- Twinkling distant micro-stars -->
    <g id="bg-stars">
${bgStarSvg}
    </g>

    <!-- Tilted 3D galactic orbital rings & subtle central radar ripple -->
    <g id="cosmic-rings">
      <circle class="center-ripple" cx="${f1(cx)}" cy="${f1(cy)}" r="62" fill="none" stroke="rgba(203,166,247,0.42)" stroke-width="1"/>
      <circle class="center-ripple-2" cx="${f1(cx)}" cy="${f1(cy)}" r="62" fill="none" stroke="rgba(180,190,254,0.34)" stroke-width="0.9"/>
      <path class="ring-flow" d="${ring1Path}" fill="none" stroke="rgba(203,166,247,0.14)" stroke-width="1"/>
      <path d="${ring2Path}" fill="none" stroke="rgba(180,190,254,0.10)" stroke-width="1"/>
    </g>

    <!-- True 3D perspective rotating knowledge galaxy (edges + nodes + hub labels) -->
    <g id="edges">
${edgePathEls.join("\n")}
    </g>
    <g id="nodes">
${nodeEls.join("\n")}
    </g>
    <g id="hub-labels">
${labelEls.join("\n")}
    </g>

    <!-- Top-left Brand & Live Stats Pill -->
    <rect x="14" y="12" width="${brandPillW}" height="30" rx="15" fill="rgba(24,24,37,0.74)" stroke="rgba(205,214,244,0.14)" stroke-width="1"/>
    <circle cx="29" cy="27" r="9" fill="url(#brand-glow)"/>
    <circle cx="29" cy="27" r="3.8" fill="#cba6f7"/>
    <text x="41" y="31" fill="#cba6f7" font-size="12" font-weight="700" letter-spacing="0.2">my-note</text>
    <text x="${f1(41 + estimateTextWidth("my-note", 12) + 6)}" y="31" fill="#a6adc8" font-size="11.5" font-weight="500">${escapeXml(statsText)}</text>${legendBlockSvg}
  </g>

  <!-- Crisp outer border -->
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" ry="16" fill="none" stroke="rgba(203,166,247,0.24)" stroke-width="1"/>
</svg>
`;
}

async function loadContentIndex(source) {
  if (/^https?:\/\//i.test(source)) {
    const res = await fetch(source);
    if (!res.ok) throw new Error(`Failed to fetch ${source}: HTTP ${res.status}`);
    return await res.json();
  }
  const raw = await fsp.readFile(path.resolve(source), "utf8");
  return JSON.parse(raw);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const t0 = Date.now();
  const data = await loadContentIndex(opts.contentIndex);
  const graph = buildGraph(data);
  const svg = renderSvg(graph, opts);

  await fsp.mkdir(path.dirname(opts.output), { recursive: true });
  await fsp.writeFile(opts.output, svg, "utf8");

  const sizeKb = (Buffer.byteLength(svg, "utf8") / 1024).toFixed(1);
  console.log(
    `[generate-galaxy-svg] Done in ${Date.now() - t0}ms! ${graph.nodes.length} nodes, ${graph.edges.length} edges, ${graph.domains.length} domains, ${opts.keyframes} 3D keyframes -> ${opts.output} (${sizeKb} KB)`,
  );
}

main().catch((err) => {
  console.error("[generate-galaxy-svg] Error:", err);
  process.exit(1);
});
