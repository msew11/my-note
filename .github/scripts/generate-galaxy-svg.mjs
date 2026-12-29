#!/usr/bin/env node
/**
 * Generate a razor-sharp, CSS-animated vector SVG of the my-note Knowledge Galaxy
 * directly from Quartz's contentIndex.json (zero external npm dependencies).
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
    orbitSeconds: 90,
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
      case "--help":
      case "-h":
        console.log(`Usage: node generate-galaxy-svg.mjs [options]
  --content-index, -i <src>  Local path or URL to contentIndex.json
  --output, -o <file>        Output SVG file path (default: ./knowledge-galaxy.svg)
  --width <px>               SVG viewBox width (default: 840)
  --height <px>              SVG viewBox height (default: 440)
  --orbit-seconds <sec>      Full 360-degree CSS rotation period (default: 90)`);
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

function fmt(n) {
  return Number(n.toFixed(2));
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
      n.x *= scale; n.y *= scale; n.z *= scale;
    }
  }

  return { domains, domainMap, nodes, edges };
}

function renderSvg({ domains, domainMap, nodes, edges }, opts) {
  const { width, height, orbitSeconds } = opts;
  const cx = width * 0.5;
  const cy = height * 0.5 + 16; // Slight downward shift for top HUD breathing room

  // Automatically choose the cleanest 3D projection angle that maximizes hub separation
  const fov = 760;
  const hubs = nodes.filter((n) => n.isHub);
  let bestRotY = 0.52;
  let bestRotX = 0.28;
  let bestScore = -1;

  for (const candX of [0.18, 0.32, 0.46]) {
    const cxA = Math.cos(candX);
    const sxA = Math.sin(candX);
    for (let k = 0; k < 36; k++) {
      const candY = (k / 36) * Math.PI * 2;
      const cyA = Math.cos(candY);
      const syA = Math.sin(candY);
      const pts = hubs.map((n) => {
        const x1 = n.x * cyA - n.z * syA;
        const z1 = n.x * syA + n.z * cyA;
        const y2 = n.y * cxA - z1 * sxA;
        const z2 = n.y * sxA + z1 * cxA;
        const s = fov / (fov + z2);
        return [x1 * s, y2 * s];
      });
      let minDist = Infinity;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
          if (d < minDist) minDist = d;
        }
      }
      if (minDist > bestScore) {
        bestScore = minDist;
        bestRotY = candY;
        bestRotX = candX;
      }
    }
  }

  const cosY = Math.cos(bestRotY);
  const sinY = Math.sin(bestRotY);
  const cosX = Math.cos(bestRotX);
  const sinX = Math.sin(bestRotX);

  const rawProjected = [];
  for (const n of nodes) {
    const x1 = n.x * cosY - n.z * sinY;
    const z1 = n.x * sinY + n.z * cosY;
    const y2 = n.y * cosX - z1 * sinX;
    const z2 = n.y * sinX + z1 * cosX;
    const s = fov / (fov + z2);
    rawProjected.push({ node: n, px: x1 * s, py: y2 * s, z: z2, s });
  }

  // Normalize so the entire galaxy fits cleanly within a circular orbit radius
  // that never clips the top HUD or bottom edge during 360-degree CSS rotation
  let maxDist = 1;
  for (const p of rawProjected) {
    const d = Math.hypot(p.px, p.py);
    if (d > maxDist) maxDist = d;
  }
  const safeOrbitRadius = Math.min(cy - 68, height - cy - 28, width * 0.5 - 64);
  const fitScale = safeOrbitRadius / maxDist;

  const projMap = new Map();
  const projected = rawProjected.map((p) => {
    const sx = cx + p.px * fitScale;
    const sy = cy + p.py * fitScale;
    const baseR = p.node.isHub ? 6.8 : 2.7 + Math.min(2.3, Math.sqrt(p.node.degree) * 0.56);
    const radius = Math.max(2.0, baseR * Math.pow(p.s, 0.7));
    const item = { node: p.node, sx, sy, z: p.z, s: p.s, radius };
    projMap.set(p.node.id, item);
    return item;
  });

  // Depth sort back-to-front
  projected.sort((a, b) => b.z - a.z);

  // Background twinkling micro-stars across full viewport
  const bgRand = createSeededRandom(20261229);
  const bgPalette = ["#cdd6f4", "#cba6f7", "#b4befe", "#89b4fa", "#a6adc8", "#f5c2e7"];
  const bgStars = [];
  for (let i = 0; i < 150; i++) {
    const x = 10 + bgRand() * (width - 20);
    const y = 10 + bgRand() * (height - 20);
    const r = 0.55 + bgRand() * 1.15;
    const baseOpacity = 0.22 + bgRand() * 0.55;
    const color = bgPalette[Math.floor(bgRand() * bgPalette.length)];
    const cls = `tw-${(i % 4) + 1}`;
    const delay = -fmt(bgRand() * 6);
    bgStars.push({ x, y, r, baseOpacity, color, cls, delay });
  }

  // Build radial gradients for each domain glow
  const glowDefs = domains
    .map((d) => {
      const [r, g, b] = d.rgb;
      return `    <radialGradient id="glow-${d.idx}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgb(${r},${g},${b})" stop-opacity="0.72" />
      <stop offset="42%" stop-color="rgb(${r},${g},${b})" stop-opacity="0.22" />
      <stop offset="100%" stop-color="rgb(${r},${g},${b})" stop-opacity="0" />
    </radialGradient>`;
    })
    .join("\n");

  // Edges SVG
  const edgeLines = [];
  for (const e of edges) {
    const pa = projMap.get(e.source.id);
    const pb = projMap.get(e.target.id);
    if (!pa || !pb) continue;
    const dom = domainMap.get(e.source.domain) || domains[0] || DEFAULT_DOMAIN;
    const [r, g, b] = dom.rgb;
    const isHubEdge = e.source.isHub || e.target.isHub;
    edgeLines.push(
      `      <line x1="${fmt(pa.sx)}" y1="${fmt(pa.sy)}" x2="${fmt(pb.sx)}" y2="${fmt(pb.sy)}" stroke="rgba(${r},${g},${b},${isHubEdge ? 0.34 : 0.22})" stroke-width="${isHubEdge ? 1.05 : 0.75}" />`,
    );
  }

  // Star nodes SVG
  const nodeEls = [];
  const hubItems = [];
  for (const item of projected) {
    const { node, sx, sy, radius, z } = item;
    const dom = domainMap.get(node.domain) || domains[0] || DEFAULT_DOMAIN;
    const [r, g, b] = dom.rgb;
    const depthAlpha = fmt(Math.max(0.58, Math.min(1, 0.9 - z / 780)));
    const glowR = fmt(radius * (node.isHub ? 4.2 : 3.1));
    const coreR = fmt(radius);
    const pinR = fmt(Math.max(1.0, radius * 0.42));

    if (node.isHub) {
      hubItems.push({ item, dom });
      const delay = -fmt(node.pulseOffset * 3.6);
      nodeEls.push(
        `      <g class="hub-pulse" style="transform-origin:${fmt(sx)}px ${fmt(sy)}px;animation-delay:${delay}s">
        <circle cx="${fmt(sx)}" cy="${fmt(sy)}" r="${fmt(radius * 1.45)}" fill="none" stroke="rgba(${r},${g},${b},0.62)" stroke-width="1.2" />
      </g>`,
      );
    }

    nodeEls.push(
      `      <g opacity="${depthAlpha}">
        <circle cx="${fmt(sx)}" cy="${fmt(sy)}" r="${glowR}" fill="url(#glow-${dom.idx})" />
        <circle cx="${fmt(sx)}" cy="${fmt(sy)}" r="${coreR}" fill="${dom.color}" />
        <circle cx="${fmt(sx)}" cy="${fmt(sy)}" r="${pinR}" fill="#f9f5ff" />
      </g>`,
    );
  }

  // Hub labels (counter-rotated so they always remain upright & readable during orbit!)
  const labelEls = [];
  for (const { item, dom } of hubItems) {
    const { node, sx, sy, radius } = item;
    const text = node.shortLabel;
    const fontSize = 11;
    const textW = estimateTextWidth(text, fontSize);
    const pillW = fmt(textW + 16);
    const pillH = 20;
    const ly = sy - radius - 14;
    const [r, g, b] = dom.rgb;

    labelEls.push(
      `      <g class="label-counter" style="transform-origin:${fmt(sx)}px ${fmt(sy)}px">
        <rect x="${fmt(sx - pillW / 2)}" y="${fmt(ly - pillH / 2)}" width="${pillW}" height="${pillH}" rx="10" fill="rgba(17,17,27,0.82)" stroke="rgba(${r},${g},${b},0.46)" stroke-width="1" />
        <text x="${fmt(sx)}" y="${fmt(ly + 3.8)}" text-anchor="middle" fill="#f4eeff" font-size="${fontSize}" font-weight="600">${escapeXml(text)}</text>
      </g>`,
    );
  }

  // Top-left brand pill
  const statsText = `· ${nodes.length} 篇笔记 · ${edges.length} 条关联`;
  const brandPillW = fmt(30 + estimateTextWidth("my-note", 12) + 8 + estimateTextWidth(statsText, 11.5) + 14);

  // Top-right domain legend pills
  const activeDomains = domains.filter((d) => nodes.some((n) => n.domain === d.key));
  const legendItems = [];
  let legendCursor = 0;
  for (const d of activeDomains) {
    const itemW = 14 + estimateTextWidth(d.label, 11) + 10;
    legendItems.push({ domain: d, offsetX: legendCursor, width: itemW });
    legendCursor += itemW;
  }
  const legendBarW = fmt(legendCursor + 12);
  const legendBarX = fmt(width - 14 - legendBarW);

  const legendSvg = legendItems
    .map(({ domain, offsetX }) => {
      const dotX = fmt(legendBarX + 12 + offsetX);
      const textX = fmt(dotX + 8);
      return `    <circle cx="${dotX}" cy="27" r="3.3" fill="${domain.color}" />
    <text x="${textX}" y="30.8" fill="#bac2de" font-size="11" font-weight="500">${escapeXml(domain.label)}</text>`;
    })
    .join("\n");

  const bgStarSvg = bgStars
    .map(
      (s) =>
        `    <circle class="${s.cls}" cx="${fmt(s.x)}" cy="${fmt(s.y)}" r="${fmt(s.r)}" fill="${s.color}" opacity="${fmt(s.baseOpacity)}" style="animation-delay:${s.delay}s" />`,
    )
    .join("\n");

  const ringR1 = fmt(safeOrbitRadius * 1.06);
  const ringR2 = fmt(safeOrbitRadius * 0.78);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="my-note 3D 知识星空宇宙">
  <defs>
    <clipPath id="card-clip">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" ry="16" />
    </clipPath>
    <radialGradient id="bg-space" cx="50%" cy="46%" r="76%">
      <stop offset="0%" stop-color="#1e1e2e" />
      <stop offset="55%" stop-color="#181825" />
      <stop offset="100%" stop-color="#11111b" />
    </radialGradient>
    <radialGradient id="nebula-1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#cba6f7" stop-opacity="0.16" />
      <stop offset="55%" stop-color="#cba6f7" stop-opacity="0.03" />
      <stop offset="100%" stop-color="#11111b" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="nebula-2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#b4befe" stop-opacity="0.12" />
      <stop offset="55%" stop-color="#b4befe" stop-opacity="0.025" />
      <stop offset="100%" stop-color="#11111b" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="nebula-3" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#89b4fa" stop-opacity="0.10" />
      <stop offset="55%" stop-color="#89b4fa" stop-opacity="0.02" />
      <stop offset="100%" stop-color="#11111b" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="nebula-4" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f38ba8" stop-opacity="0.08" />
      <stop offset="55%" stop-color="#f38ba8" stop-opacity="0.015" />
      <stop offset="100%" stop-color="#11111b" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="brand-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#cba6f7" stop-opacity="0.95" />
      <stop offset="45%" stop-color="#cba6f7" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#cba6f7" stop-opacity="0" />
    </radialGradient>
${glowDefs}
  </defs>

  <style>
    text {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif;
    }
    .galaxy-orbit {
      transform-origin: ${fmt(cx)}px ${fmt(cy)}px;
      animation: orbit-cw ${orbitSeconds}s linear infinite;
    }
    .label-counter {
      animation: orbit-ccw ${orbitSeconds}s linear infinite;
    }
    .ring-spin-slow {
      transform-origin: ${fmt(cx)}px ${fmt(cy)}px;
      animation: orbit-ccw ${fmt(orbitSeconds * 1.6)}s linear infinite;
    }
    .hub-pulse {
      animation: hub-breathe 3.6s ease-out infinite;
    }
    .tw-1 { animation: twinkle 3.2s ease-in-out infinite; }
    .tw-2 { animation: twinkle 4.4s ease-in-out infinite; }
    .tw-3 { animation: twinkle 5.6s ease-in-out infinite; }
    .tw-4 { animation: twinkle 6.8s ease-in-out infinite; }

    @keyframes orbit-cw {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes orbit-ccw {
      from { transform: rotate(0deg); }
      to { transform: rotate(-360deg); }
    }
    @keyframes hub-breathe {
      0% { transform: scale(0.95); opacity: 0.7; }
      75% { transform: scale(2.25); opacity: 0.08; }
      100% { transform: scale(2.45); opacity: 0; }
    }
    @keyframes twinkle {
      0%, 100% { opacity: 0.22; }
      50% { opacity: 0.92; }
    }
  </style>

  <g clip-path="url(#card-clip)">
    <!-- Catppuccin Mocha deep cosmic backdrop -->
    <rect x="0" y="0" width="${width}" height="${height}" fill="url(#bg-space)" />
    <circle cx="${fmt(width * 0.30)}" cy="${fmt(height * 0.38)}" r="${fmt(width * 0.40)}" fill="url(#nebula-1)" />
    <circle cx="${fmt(width * 0.70)}" cy="${fmt(height * 0.34)}" r="${fmt(width * 0.38)}" fill="url(#nebula-2)" />
    <circle cx="${fmt(width * 0.52)}" cy="${fmt(height * 0.72)}" r="${fmt(width * 0.42)}" fill="url(#nebula-3)" />
    <circle cx="${fmt(width * 0.78)}" cy="${fmt(height * 0.68)}" r="${fmt(width * 0.30)}" fill="url(#nebula-4)" />

    <!-- Twinkling distant micro-stars -->
    <g id="bg-stars">
${bgStarSvg}
    </g>

    <!-- Subtle wide galactic decorative ellipses -->
    <g class="ring-spin-slow">
      <ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(ringR1 * 1.48)}" ry="${fmt(ringR1 * 0.52)}" fill="none" stroke="rgba(203,166,247,0.11)" stroke-width="1" stroke-dasharray="4 6" transform="rotate(-11 ${fmt(cx)} ${fmt(cy)})" />
      <ellipse cx="${fmt(cx)}" cy="${fmt(cy)}" rx="${fmt(ringR2 * 1.38)}" ry="${fmt(ringR2 * 0.46)}" fill="none" stroke="rgba(180,190,254,0.09)" stroke-width="1" transform="rotate(14 ${fmt(cx)} ${fmt(cy)})" />
    </g>

    <!-- Slowly rotating real knowledge galaxy (labels counter-rotate to stay upright) -->
    <g class="galaxy-orbit">
      <circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${ringR1}" fill="none" stroke="rgba(203,166,247,0.08)" stroke-width="1" />
      <circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${ringR2}" fill="none" stroke="rgba(180,190,254,0.06)" stroke-width="1" stroke-dasharray="2 8" />

      <g id="edges">
${edgeLines.join("\n")}
      </g>

      <g id="nodes">
${nodeEls.join("\n")}
      </g>

      <g id="hub-labels">
${labelEls.join("\n")}
      </g>
    </g>

    <!-- Top-left Brand & Live Stats Pill -->
    <rect x="14" y="12" width="${brandPillW}" height="30" rx="15" fill="rgba(24,24,37,0.74)" stroke="rgba(205,214,244,0.14)" stroke-width="1" />
    <circle cx="29" cy="27" r="9" fill="url(#brand-glow)" />
    <circle cx="29" cy="27" r="3.8" fill="#cba6f7" />
    <text x="41" y="31" fill="#cba6f7" font-size="12" font-weight="700" letter-spacing="0.2">my-note</text>
    <text x="${fmt(41 + estimateTextWidth("my-note", 12) + 6)}" y="31" fill="#a6adc8" font-size="11.5" font-weight="500">${escapeXml(statsText)}</text>

    <!-- Top-right Domain Legend Pill -->
    <rect x="${legendBarX}" y="12" width="${legendBarW}" height="30" rx="15" fill="rgba(24,24,37,0.74)" stroke="rgba(205,214,244,0.14)" stroke-width="1" />
${legendSvg}

    <!-- Bottom-right Interactive CTA Hint -->
    <rect x="${width - 178}" y="${height - 34}" width="164" height="22" rx="11" fill="rgba(24,24,37,0.62)" stroke="rgba(203,166,247,0.26)" stroke-width="1" />
    <text x="${width - 96}" y="${height - 19.5}" text-anchor="middle" fill="#cba6f7" font-size="10.5" font-weight="600">点击探索 3D 交互星空 →</text>
  </g>

  <!-- Crisp outer border -->
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="16" ry="16" fill="none" stroke="rgba(203,166,247,0.24)" stroke-width="1" />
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
    `[generate-galaxy-svg] Done in ${Date.now() - t0}ms! ${graph.nodes.length} nodes, ${graph.edges.length} edges, ${graph.domains.length} domains -> ${opts.output} (${sizeKb} KB)`,
  );
}

main().catch((err) => {
  console.error("[generate-galaxy-svg] Error:", err);
  process.exit(1);
});
