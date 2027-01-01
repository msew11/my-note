#!/usr/bin/env node
/**
 * Generate a razor-sharp, true-3D perspective rotating vector SVG of the my-note
 * Knowledge Galaxy directly from Quartz's contentIndex.json (zero npm dependencies).
 *
 * Designed as a scalable "macro galaxy business card":
 *   - Groups domains into Catppuccin Mocha super-clusters with 3D spherical neighborhood clustering
 *   - Keeps authentic full-vault stats in the top-left HUD while capping rendered stars/edges for visual clarity
 *   - Smoothly fades out back-hemisphere hub labels (z > 0) so front & back labels never collide
 *   - Renders an always-single-row super-cluster legend at the bottom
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

// Catppuccin Mocha official accent palette assigned per logical super-cluster
const SUPER_CLUSTERS = [
  {
    id: "foundation",
    label: "基础与语言",
    color: "#89b4fa", // Blue
    rgb: [137, 180, 250],
    domains: ["计算机基础", "网络协议", "Java并发", "Kotlin", "设计模式"],
  },
  {
    id: "middleware",
    label: "核心中间件与框架",
    color: "#f38ba8", // Red
    rgb: [243, 139, 168],
    domains: ["MySQL", "Redis", "Kafka", "Netty", "Akka"],
  },
  {
    id: "architecture",
    label: "架构与系统设计",
    color: "#a6e3a1", // Green
    rgb: [166, 227, 161],
    domains: ["系统设计"],
  },
  {
    id: "engineering",
    label: "工程演进与 AI",
    color: "#cba6f7", // Mauve
    rgb: [203, 166, 247],
    domains: ["软件工程", "AI工程化"],
  },
];

const FALLBACK_CLUSTER = {
  id: "other",
  label: "其他领域",
  color: "#f9e2af", // Yellow
  rgb: [249, 226, 175],
  domains: [],
};

const ALL_CLUSTERS = [...SUPER_CLUSTERS, FALLBACK_CLUSTER];
const CLUSTER_BY_ID = new Map(ALL_CLUSTERS.map((c, idx) => [c.id, { ...c, order: idx }]));

const DOMAIN_META_BY_LOWER = new Map();
for (let cIdx = 0; cIdx < SUPER_CLUSTERS.length; cIdx++) {
  const cluster = SUPER_CLUSTERS[cIdx];
  for (let dIdx = 0; dIdx < cluster.domains.length; dIdx++) {
    const key = cluster.domains[dIdx];
    DOMAIN_META_BY_LOWER.set(key.toLowerCase(), {
      key,
      label: key,
      clusterId: cluster.id,
      clusterOrder: cIdx,
      domainOrder: dIdx,
    });
  }
}

const DEFAULT_MAX_NODES = 84;
const DEFAULT_MAX_EDGES = 140;

function parseArgs(argv) {
  const opts = {
    contentIndex: "https://msew11.github.io/my-note/static/contentIndex.json",
    output: path.resolve(process.cwd(), "knowledge-galaxy.svg"),
    width: 840,
    height: 440,
    orbitSeconds: 24,
    keyframes: 18,
    tiltDeg: 18,
    maxNodes: DEFAULT_MAX_NODES,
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
      case "--max-nodes":
        opts.maxNodes = Number.parseInt(next(), 10);
        break;
      case "--help":
      case "-h":
        console.log(`Usage: node generate-galaxy-svg.mjs [options]
  --content-index, -i <src>  Local path or URL to contentIndex.json
  --output, -o <file>        Output SVG file path (default: ./knowledge-galaxy.svg)
  --width <px>               SVG viewBox width (default: 840)
  --height <px>              SVG viewBox height (default: 440)
  --orbit-seconds <sec>      Full 360-degree 3D Y-axis rotation period (default: 24)
  --keyframes <n>            Number of 3D projection keyframes (default: 18)
  --tilt-deg <deg>           Camera X-axis tilt angle in degrees (default: 18)
  --max-nodes <n>            Max rendered star nodes budget (default: 84)`);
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

function compareZh(a, b) {
  return String(a).localeCompare(String(b), "zh-CN", { numeric: true, sensitivity: "base" });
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

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function normalize3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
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

/**
 * Place super-clusters evenly around the 3D sphere at moderate latitudes (so every
 * super-cluster sweeps cleanly through front and back hemispheres during Y-axis rotation),
 * then cluster each super-cluster's domains inside a spherical neighborhood cap with
 * tethered spherical relaxation so sibling domains form a cohesive nebula without crowding.
 */
function computeClusteredSphereAnchors(orderedDomains, activeClusters, radius = 205) {
  const G = activeClusters.length;
  if (G === 0 || orderedDomains.length === 0) return [];

  // 1. Compute super-cluster center directions on unit sphere
  const clusterCenters = new Map();
  const latPresets = {
    1: [0],
    2: [0.16, -0.16],
    3: [0.22, -0.22, 0.04],
    4: [0.36, -0.34, 0.32, -0.36],
    5: [0.32, -0.32, 0.30, -0.34, 0.02],
  };
  const lats = latPresets[G] || activeClusters.map((_, i) => (i % 2 === 0 ? 0.32 : -0.32));

  for (let g = 0; g < G; g++) {
    const az = (g / G) * Math.PI * 2 + 0.32;
    const lat = lats[g] ?? 0;
    const cosL = Math.cos(lat);
    clusterCenters.set(activeClusters[g].id, normalize3([
      Math.cos(az) * cosL,
      Math.sin(lat),
      Math.sin(az) * cosL,
    ]));
  }

  // 2. Initialize domain unit vectors within each super-cluster's spherical cap
  const domainsByCluster = new Map(activeClusters.map((c) => [c.id, []]));
  for (let i = 0; i < orderedDomains.length; i++) {
    domainsByCluster.get(orderedDomains[i].clusterId).push(i);
  }

  const dirs = new Array(orderedDomains.length);
  const domClusterCenter = new Array(orderedDomains.length);

  for (let g = 0; g < G; g++) {
    const cId = activeClusters[g].id;
    const idxs = domainsByCluster.get(cId) || [];
    const U = clusterCenters.get(cId);
    const refUp = Math.abs(U[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const T1 = normalize3(cross3(refUp, U));
    const T2 = normalize3(cross3(U, T1));

    const m = idxs.length;
    const baseCap = G <= 2 ? 0.86 : clamp(0.32 + 0.055 * m, 0.34, 0.56);

    for (let k = 0; k < m; k++) {
      const domIdx = idxs[k];
      domClusterCenter[domIdx] = U;

      if (m === 1) {
        dirs[domIdx] = [...U];
      } else if (m >= 5 && k === 0) {
        // Place one domain near the super-cluster heart, slight offset so it orbits smoothly
        const a = g * 1.1 + 0.4;
        const r = G <= 2 ? 0.24 : 0.16;
        dirs[domIdx] = normalize3([
          U[0] + r * (Math.cos(a) * T1[0] + Math.sin(a) * T2[0]),
          U[1] + r * (Math.cos(a) * T1[1] + Math.sin(a) * T2[1]),
          U[2] + r * (Math.cos(a) * T1[2] + Math.sin(a) * T2[2]),
        ]);
      } else {
        const ringCount = m >= 5 ? m - 1 : m;
        const ringPos = m >= 5 ? k - 1 : k;
        const angle = (ringPos / ringCount) * Math.PI * 2 + g * 0.65 + 0.45;
        const sinA = Math.sin(baseCap);
        const cosA = Math.cos(baseCap);
        const tx = Math.cos(angle) * T1[0] + Math.sin(angle) * T2[0];
        const ty = Math.cos(angle) * T1[1] + Math.sin(angle) * T2[1];
        const tz = Math.cos(angle) * T1[2] + Math.sin(angle) * T2[2];
        dirs[domIdx] = normalize3([
          U[0] * cosA + tx * sinA,
          U[1] * cosA + ty * sinA,
          U[2] * cosA + tz * sinA,
        ]);
      }
    }
  }

  // 3. Tethered spherical relaxation: strong nebula cohesion + comfortable hub spacing
  const N = orderedDomains.length;
  const tetherStrength = G <= 2 ? 0.055 : 0.18;
  const sameClusterRepulse = G <= 2 ? 0.036 : 0.018;
  const diffClusterRepulse = G <= 2 ? 0.048 : 0.034;

  for (let step = 0; step < 75; step++) {
    const forces = Array.from({ length: N }, () => [0, 0, 0]);
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const dx = dirs[i][0] - dirs[j][0];
        const dy = dirs[i][1] - dirs[j][1];
        const dz = dirs[i][2] - dirs[j][2];
        const d2 = dx * dx + dy * dy + dz * dz + 0.02;
        const d = Math.sqrt(d2);
        const same = orderedDomains[i].clusterId === orderedDomains[j].clusterId;
        const rep = (same ? sameClusterRepulse : diffClusterRepulse) / d2;
        const fx = (dx / d) * rep;
        const fy = (dy / d) * rep;
        const fz = (dz / d) * rep;
        forces[i][0] += fx;
        forces[i][1] += fy;
        forces[i][2] += fz;
        forces[j][0] -= fx;
        forces[j][1] -= fy;
        forces[j][2] -= fz;
      }
    }

    const damping = 0.35 * (1 - step / 90);
    for (let i = 0; i < N; i++) {
      const U = domClusterCenter[i];
      forces[i][0] += (U[0] - dirs[i][0]) * tetherStrength;
      forces[i][1] += (U[1] - dirs[i][1]) * tetherStrength;
      forces[i][2] += (U[2] - dirs[i][2]) * tetherStrength;

      // Gently nudge away from exact Y-poles so every hub orbits through front/back hemispheres
      if (Math.abs(dirs[i][1]) > 0.72) {
        forces[i][1] -= Math.sign(dirs[i][1]) * (Math.abs(dirs[i][1]) - 0.72) * 0.55;
      }

      dirs[i] = normalize3([
        dirs[i][0] + forces[i][0] * damping,
        dirs[i][1] + forces[i][1] * damping,
        dirs[i][2] + forces[i][2] * damping,
      ]);
    }
  }

  return dirs.map(([vx, vy, vz]) => [
    Math.round(vx * radius),
    Math.round(vy * radius * 0.66),
    Math.round(vz * radius),
  ]);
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
    DOMAIN_META_BY_LOWER.get(slugSeg.toLowerCase()) ||
    DOMAIN_META_BY_LOWER.get(rawLabel.toLowerCase());
  if (preset) {
    return {
      normKey: preset.key.toLowerCase(),
      key: preset.key,
      label: preset.label,
      clusterId: preset.clusterId,
      clusterOrder: preset.clusterOrder,
      domainOrder: preset.domainOrder,
    };
  }

  return {
    normKey: slugSeg.toLowerCase(),
    key: rawLabel,
    label: rawLabel,
    clusterId: FALLBACK_CLUSTER.id,
    clusterOrder: SUPER_CLUSTERS.length,
    domainOrder: Number.MAX_SAFE_INTEGER,
  };
}

function makeShortLabel(title, domainLabel, isHub) {
  if (isHub) return domainLabel;
  const t = decodeEntities(title || "");
  let s = t.replace(/^\d+[-_\s]*/, "").replace(/（[^）]*）|\([^)]*\)/g, "").trim();
  if (s.length > 15) s = `${s.slice(0, 14)}…`;
  return s || t;
}

function hubRadiusFor(noteCount) {
  return 5.0 + Math.min(3.0, Math.sqrt(Math.max(1, noteCount)) * 0.54);
}

/**
 * Select a representative display subset of nodes (<= maxNodes) and edges (<= maxEdges)
 * while preserving every active domain's Hub and fair proportional coverage across domains & modules.
 */
function selectDisplaySubgraph(fullNodes, fullEdges, domains, maxNodes, maxEdges) {
  const hubs = fullNodes.filter((n) => n.isHub);
  const effectiveMaxNodes = Math.max(hubs.length, maxNodes);

  let selectedNodes;
  if (fullNodes.length <= effectiveMaxNodes) {
    selectedNodes = [...fullNodes];
  } else {
    const selected = [...hubs];
    const remainingBudget = effectiveMaxNodes - selected.length;

    const nonHubByDomain = new Map(domains.map((d) => [d.key, []]));
    for (const n of fullNodes) {
      if (!n.isHub) nonHubByDomain.get(n.domain)?.push(n);
    }

    const activeNonHubDomains = domains.filter((d) => (nonHubByDomain.get(d.key)?.length || 0) > 0);
    const quotas = new Map(domains.map((d) => [d.key, 0]));
    let rem = remainingBudget;

    if (rem > 0 && activeNonHubDomains.length > 0) {
      // Guarantee a fair floor for every domain that has non-Hub notes
      const floor =
        rem >= activeNonHubDomains.length * 2 ? 2 : rem >= activeNonHubDomains.length ? 1 : 0;
      if (floor > 0) {
        for (const d of activeNonHubDomains) {
          const cap = nonHubByDomain.get(d.key).length;
          const give = Math.min(cap, floor);
          quotas.set(d.key, give);
          rem -= give;
        }
      }

      // Distribute remaining slots proportionally by remaining non-Hub note count (Hamilton method)
      while (rem > 0) {
        const eligible = activeNonHubDomains.filter(
          (d) => quotas.get(d.key) < nonHubByDomain.get(d.key).length,
        );
        if (eligible.length === 0) break;

        const totalPool = eligible.reduce(
          (sum, d) => sum + (nonHubByDomain.get(d.key).length - quotas.get(d.key)),
          0,
        );
        if (totalPool <= 0) break;

        const shares = eligible.map((d) => {
          const avail = nonHubByDomain.get(d.key).length - quotas.get(d.key);
          const exact = (rem * avail) / totalPool;
          const whole = Math.min(avail, Math.floor(exact));
          return { d, avail, whole, frac: exact - Math.floor(exact) };
        });

        let assigned = 0;
        for (const s of shares) {
          if (s.whole > 0) {
            quotas.set(s.d.key, quotas.get(s.d.key) + s.whole);
            assigned += s.whole;
            rem -= s.whole;
          }
        }

        if (rem > 0) {
          shares.sort((a, b) => {
            if (b.frac !== a.frac) return b.frac - a.frac;
            if (b.avail !== a.avail) return b.avail - a.avail;
            return a.d.idx - b.d.idx;
          });
          let progressed = false;
          for (const s of shares) {
            if (rem <= 0) break;
            if (quotas.get(s.d.key) < nonHubByDomain.get(s.d.key).length) {
              quotas.set(s.d.key, quotas.get(s.d.key) + 1);
              rem--;
              progressed = true;
            }
          }
          if (!progressed && assigned === 0) break;
        }
      }
    }

    // Within each domain, pick top representative nodes round-robin across modules
    for (const d of domains) {
      const q = quotas.get(d.key) || 0;
      if (q <= 0) continue;
      const pool = nonHubByDomain.get(d.key) || [];
      if (pool.length <= q) {
        selected.push(...pool);
        continue;
      }

      const byModule = new Map();
      for (const n of pool) {
        const mod = n.module || "__root__";
        if (!byModule.has(mod)) byModule.set(mod, []);
        byModule.get(mod).push(n);
      }

      const scoreOf = (n) =>
        (n.connectedToHub ? 6 : 0) + n.degree * 2 + n.crossDomainDegree * 3;

      const buckets = [];
      for (const [mod, list] of byModule.entries()) {
        list.sort((a, b) => {
          const ds = scoreOf(b) - scoreOf(a);
          if (ds !== 0) return ds;
          if (b.degree !== a.degree) return b.degree - a.degree;
          return compareZh(a.id, b.id);
        });
        buckets.push({ mod, list, topScore: scoreOf(list[0]), cursor: 0 });
      }

      buckets.sort((a, b) => {
        if (b.topScore !== a.topScore) return b.topScore - a.topScore;
        if (b.list.length !== a.list.length) return b.list.length - a.list.length;
        return compareZh(a.mod, b.mod);
      });

      let picked = 0;
      while (picked < q) {
        let anyInPass = false;
        for (const bucket of buckets) {
          if (picked >= q) break;
          if (bucket.cursor < bucket.list.length) {
            selected.push(bucket.list[bucket.cursor++]);
            picked++;
            anyInPass = true;
          }
        }
        if (!anyInPass) break;
      }
    }

    selectedNodes = selected;
  }

  const selectedIds = new Set(selectedNodes.map((n) => n.id));
  const candidateEdges = fullEdges.filter(
    (e) => selectedIds.has(e.source.id) && selectedIds.has(e.target.id),
  );

  let selectedEdges;
  if (candidateEdges.length <= maxEdges) {
    selectedEdges = candidateEdges;
  } else {
    const hubEdges = [];
    const otherEdges = [];
    for (const e of candidateEdges) {
      if (e.source.isHub || e.target.isHub) hubEdges.push(e);
      else otherEdges.push(e);
    }

    const renderDeg = new Map(selectedNodes.map((n) => [n.id, 0]));
    const addEdge = (e, out) => {
      out.push(e);
      renderDeg.set(e.source.id, (renderDeg.get(e.source.id) || 0) + 1);
      renderDeg.set(e.target.id, (renderDeg.get(e.target.id) || 0) + 1);
    };

    selectedEdges = [];
    // 1. Prioritize Hub radial backbone edges (with fair round-robin per hub if hubEdges > maxEdges)
    hubEdges.sort((a, b) => {
      const aOther = a.source.isHub ? a.target : a.source;
      const bOther = b.source.isHub ? b.target : b.source;
      const crossA = a.source.domain !== a.target.domain ? 1 : 0;
      const crossB = b.source.domain !== b.target.domain ? 1 : 0;
      if (crossB !== crossA) return crossB - crossA;
      if (bOther.degree !== aOther.degree) return bOther.degree - aOther.degree;
      return compareZh(a.source.id + a.target.id, b.source.id + b.target.id);
    });

    const hubEdgeCap = Math.min(hubEdges.length, Math.max(Math.floor(maxEdges * 0.78), maxEdges - 24));
    if (hubEdges.length <= hubEdgeCap) {
      for (const e of hubEdges) addEdge(e, selectedEdges);
    } else {
      const byHub = new Map();
      for (const e of hubEdges) {
        const hid = e.source.isHub ? e.source.id : e.target.id;
        if (!byHub.has(hid)) byHub.set(hid, []);
        byHub.get(hid).push(e);
      }
      const hubBuckets = [...byHub.values()].map((list) => ({ list, idx: 0 }));
      while (selectedEdges.length < hubEdgeCap) {
        let progressed = false;
        for (const b of hubBuckets) {
          if (selectedEdges.length >= hubEdgeCap) break;
          if (b.idx < b.list.length) {
            addEdge(b.list[b.idx++], selectedEdges);
            progressed = true;
          }
        }
        if (!progressed) break;
      }
    }

    // 2. Fill remaining edge budget with highest-value skeleton / bridge edges
    const remainingPool = [...otherEdges];
    while (selectedEdges.length < maxEdges && remainingPool.length > 0) {
      let bestIdx = -1;
      let bestScore = -Infinity;
      for (let i = 0; i < remainingPool.length; i++) {
        const e = remainingPool[i];
        const da = renderDeg.get(e.source.id) || 0;
        const db = renderDeg.get(e.target.id) || 0;
        const crossDomain = e.source.domain !== e.target.domain;
        const crossCluster = e.source.clusterId !== e.target.clusterId;
        const crossModule =
          !crossDomain && e.source.module && e.target.module && e.source.module !== e.target.module;

        let score = (e.source.degree + e.target.degree) * 0.45;
        if (da === 0 || db === 0) score += 18;
        if (da === 0 && db === 0) score += 8;
        if (crossCluster) score += 12;
        else if (crossDomain) score += 9;
        else if (crossModule) score += 4.5;
        // Penalize dense local hairballs so edges stay crisp and airy
        score -= (da + db) * 3.4 + Math.max(0, Math.min(da, db) - 1) * 5.0;

        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      if (bestIdx < 0) break;
      const [chosen] = remainingPool.splice(bestIdx, 1);
      addEdge(chosen, selectedEdges);
    }
  }

  return { selectedNodes, selectedEdges };
}

function buildGraph(data, opts) {
  const rawEntries = Object.entries(data);
  const discovered = new Map();
  for (const [slug, meta] of rawEntries) {
    const info = extractDomainFromEntry(slug, meta);
    if (info && !discovered.has(info.normKey)) {
      discovered.set(info.normKey, info);
    }
  }

  const orderedInfo = [...discovered.values()].sort((a, b) => {
    if (a.clusterOrder !== b.clusterOrder) return a.clusterOrder - b.clusterOrder;
    if (a.domainOrder !== b.domainOrder) return a.domainOrder - b.domainOrder;
    return compareZh(a.label, b.label);
  });

  const activeClusterIds = new Set(orderedInfo.map((d) => d.clusterId));
  const activeClusters = ALL_CLUSTERS.filter((c) => activeClusterIds.has(c.id)).map((c, idx) => ({
    ...c,
    idx,
  }));
  const activeClusterMap = new Map(activeClusters.map((c) => [c.id, c]));

  const anchors = computeClusteredSphereAnchors(orderedInfo, activeClusters, 205);

  const domains = [];
  const domainMap = new Map();
  const domainKeyByNorm = new Map();

  for (let i = 0; i < orderedInfo.length; i++) {
    const info = orderedInfo[i];
    const cluster = activeClusterMap.get(info.clusterId) || CLUSTER_BY_ID.get(FALLBACK_CLUSTER.id);
    const domainObj = {
      idx: i,
      key: info.key,
      label: info.label,
      clusterId: cluster.id,
      clusterIdx: cluster.idx ?? 0,
      color: cluster.color,
      rgb: cluster.rgb,
      anchor: anchors[i],
      noteCount: 0,
    };
    domains.push(domainObj);
    domainMap.set(domainObj.key, domainObj);
    domainKeyByNorm.set(info.normKey, domainObj.key);
  }

  const rand = createSeededRandom(20261227);
  const fullNodes = [];
  const nodeById = new Map();
  const nodesByDomain = new Map(domains.map((d) => [d.key, []]));

  for (const [slug, meta] of rawEntries) {
    const info = extractDomainFromEntry(slug, meta);
    if (!info) continue;
    const domainKey = domainKeyByNorm.get(info.normKey);
    const domObj = domainMap.get(domainKey);
    if (!domObj) continue;

    const parts = slug.split("/").filter(Boolean);
    const fileSeg = parts[parts.length - 1];
    const title = decodeEntities(meta.title || fileSeg);
    const isTopLevel = parts.length === 3;
    const hubCandidateRank =
      isTopLevel && (/^00-/.test(fileSeg) || title.includes("知识体系总览"))
        ? 3
        : /^00-/.test(fileSeg) || title.includes("知识体系总览")
          ? 2
          : 0;

    const node = {
      id: slug,
      domain: domObj.key,
      domainLabel: domObj.label,
      clusterId: domObj.clusterId,
      clusterIdx: domObj.clusterIdx,
      module: parts.length >= 4 ? parts[2] : "",
      title,
      shortLabel: makeShortLabel(title, domObj.label, false),
      isHub: false,
      hubCandidateRank,
      domainNoteCount: 0,
      degree: 0,
      crossDomainDegree: 0,
      connectedToHub: false,
      pulseOffset: rand(),
      x: 0,
      y: 0,
      z: 0,
    };
    fullNodes.push(node);
    nodeById.set(slug, node);
    nodesByDomain.get(domObj.key).push(node);
  }

  const fullEdges = [];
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
      fullEdges.push({ source: src, target: dst });
      src.degree++;
      dst.degree++;
      if (src.domain !== dst.domain) {
        src.crossDomainDegree++;
        dst.crossDomainDegree++;
      }
    }
  }

  // Pick exactly one canonical Hub per active domain & attach real domain note count
  const hubByDomain = new Map();
  for (const dom of domains) {
    const list = nodesByDomain.get(dom.key) || [];
    dom.noteCount = list.length;
    if (list.length === 0) continue;

    const sorted = [...list].sort((a, b) => {
      if (b.hubCandidateRank !== a.hubCandidateRank) return b.hubCandidateRank - a.hubCandidateRank;
      if (b.degree !== a.degree) return b.degree - a.degree;
      return compareZh(a.id, b.id);
    });
    const hub = sorted[0];
    hub.isHub = true;
    hub.shortLabel = dom.label;
    hub.domainNoteCount = list.length;
    hubByDomain.set(dom.key, hub);
  }

  for (const e of fullEdges) {
    if (e.source.domain === e.target.domain) {
      if (e.source.isHub) e.target.connectedToHub = true;
      if (e.target.isHub) e.source.connectedToHub = true;
    }
  }

  // Display dimensionality reduction: cap rendered stars & edges while keeping authentic totals
  const { selectedNodes: nodes, selectedEdges: edges } = selectDisplaySubgraph(
    fullNodes,
    fullEdges,
    domains,
    opts.maxNodes,
    DEFAULT_MAX_EDGES,
  );

  // Deterministic 3D force-directed layout on the curated display constellation
  const N = nodes.length;
  if (N > 0) {
    const lRand = createSeededRandom(952711);
    const domainCount = Math.max(1, domains.length);
    const satSpread = domainCount >= 12 ? 32 : 44;

    for (const n of nodes) {
      const dom = domainMap.get(n.domain) || domains[0];
      const [ax, ay, az] = dom.anchor;
      if (n.isHub) {
        n.x = ax;
        n.y = ay;
        n.z = az;
      } else {
        const r = 24 + lRand() * satSpread;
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
    const sameDomRepulse = domainCount >= 12 ? 1150 : 1650;
    const sameClusterRepulse = domainCount >= 12 ? 850 : 1050;
    const diffClusterRepulse = domainCount >= 12 ? 1450 : 1250;

    for (let step = 0; step < STEPS; step++) {
      const cooling = 1 - step / (STEPS + 20);
      for (let i = 0; i < N; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < N; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dz = a.z - b.z;
          const d2 = dx * dx + dy * dy + dz * dz + 18;
          const d = Math.sqrt(d2);
          let kRep;
          if (a.domain === b.domain) kRep = sameDomRepulse;
          else if (a.clusterId === b.clusterId) kRep = sameClusterRepulse;
          else kRep = diffClusterRepulse;
          // Extra hub-hub spacing so domain cores stay cleanly separated
          if (a.isHub && b.isHub) kRep *= 1.35;

          const repulse = kRep / d2;
          const fx = (dx / d) * repulse;
          const fy = (dy / d) * repulse;
          const fz = (dz / d) * repulse;
          a.vx += fx;
          a.vy += fy;
          a.vz += fz;
          b.vx -= fx;
          b.vy -= fy;
          b.vz -= fz;
        }
      }

      for (const e of edges) {
        const a = e.source;
        const b = e.target;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dz = b.z - a.z;
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const sameDom = a.domain === b.domain;
        const rest = sameDom ? (a.isHub || b.isHub ? 54 : 46) : 135;
        const spring = sameDom ? 0.032 : 0.008;
        const force = (d - rest) * spring;
        const fx = (dx / d) * force;
        const fy = (dy / d) * force;
        const fz = (dz / d) * force;
        a.vx += fx;
        a.vy += fy;
        a.vz += fz;
        b.vx -= fx;
        b.vy -= fy;
        b.vz -= fz;
      }

      for (const n of nodes) {
        const dom = domainMap.get(n.domain) || domains[0];
        const [ax, ay, az] = dom.anchor;
        const pull = n.isHub ? 0.22 : 0.068;
        n.vx += (ax - n.x) * pull;
        n.vy += (ay - n.y) * pull;
        n.vz += (az - n.z) * pull;
        n.vx *= 0.82;
        n.vy *= 0.82;
        n.vz *= 0.82;
        n.x += n.vx * cooling;
        n.y += n.vy * cooling;
        n.z += n.vz * cooling;
      }
    }

    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const n of nodes) {
      cx += n.x;
      cy += n.y;
      cz += n.z;
    }
    cx /= N;
    cy /= N;
    cz /= N;

    let maxR = 1;
    for (const n of nodes) {
      n.x -= cx;
      n.y -= cy;
      n.z -= cz;
      const r = Math.hypot(n.x, n.y, n.z);
      if (r > maxR) maxR = r;
    }
    const scale = 290 / maxR;
    for (const n of nodes) {
      // Sculpt into a widescreen 3D galactic spheroid so the 840x440 frame feels rich and balanced
      n.x *= scale * 1.32;
      n.y *= scale * 0.66;
      n.z *= scale * 1.32;
    }
  }

  return {
    activeClusters,
    activeClusterMap,
    domains,
    domainMap,
    nodes,
    edges,
    totalNotes: fullNodes.length,
    totalEdges: fullEdges.length,
  };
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

/**
 * Always render active super-clusters in a single compact bottom pill (<= 5 items).
 */
function layoutClusterLegend(activeClusters, width, height) {
  const sideMargin = 14;
  const bottomMargin = 12;
  const maxBarW = Math.max(220, width - sideMargin * 2);

  if (activeClusters.length === 0) {
    return {
      items: [],
      fontSize: 11,
      barX: width * 0.5,
      barY: height - bottomMargin,
      barW: 0,
      barH: 0,
      rx: 15,
    };
  }

  let fontSize = 11;
  let dotR = 3.5;
  let dotToText = 7.5;
  let itemGap = 16;
  let padX = 16;

  const measure = () => {
    const measured = activeClusters.map((cluster) => {
      const textW = estimateTextWidth(cluster.label, fontSize);
      return { cluster, width: dotR + dotToText + textW };
    });
    const contentW =
      measured.reduce((sum, it) => sum + it.width, 0) +
      itemGap * Math.max(0, measured.length - 1);
    return { measured, contentW, totalW: contentW + padX * 2 };
  };

  let layout = measure();
  // Gracefully tighten spacing only if caller passes a very narrow custom --width
  if (layout.totalW > maxBarW) {
    itemGap = 10;
    padX = 12;
    fontSize = 10;
    dotToText = 6;
    layout = measure();
  }

  const barW = Math.min(maxBarW, layout.totalW);
  const barH = 30;
  const rx = 15;
  const barX = (width - barW) / 2;
  const barY = height - bottomMargin - barH;
  const centerY = barY + barH * 0.5;

  let cursorX = barX + (barW - layout.contentW) / 2;
  const items = layout.measured.map((it) => {
    const dotCx = cursorX + dotR;
    const textX = dotCx + dotToText;
    const textY = centerY + 3.8;
    cursorX += it.width + itemGap;
    return { cluster: it.cluster, dotCx, dotCy: centerY, textX, textY, dotR };
  });

  return { items, fontSize, barX, barY, barW, barH, rx };
}

function renderSvg(graph, opts) {
  const { activeClusters, domainMap, nodes, edges, totalNotes, totalEdges } = graph;
  const { width, height, orbitSeconds, keyframes, tiltDeg } = opts;
  const K = clamp(keyframes, 12, 36);
  const legend = layoutClusterLegend(activeClusters, width, height);

  const topSafe = 58;
  const botSafe = legend.barH > 0 ? height - legend.barY + 18 : 26;
  const cx = width * 0.5;
  const cy = (topSafe + (height - botSafe)) * 0.5 + 3;
  const fov = 780;
  const rotX = (tiltDeg * Math.PI) / 180;
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  // Top-left brand pill dimensions (authentic full-vault totals)
  const statsText = `· ${totalNotes} 篇笔记 · ${totalEdges} 条关联`;
  const brandPillW = Number(
    f1(30 + estimateTextWidth("my-note", 12) + 8 + estimateTextWidth(statsText, 11.5) + 14),
  );

  const hubs = nodes.filter((n) => n.isHub);
  const hubMetrics = new Map();
  for (const h of hubs) {
    const baseR = hubRadiusFor(h.domainNoteCount);
    const pillW = Number(f1(estimateTextWidth(h.shortLabel, 11) + 16));
    hubMetrics.set(h.id, { baseR, pillW, halfW: pillW / 2, pillH: 20 });
  }

  // Approximate radial z extent for normalized depth curves
  let maxNodeZ = 180;
  for (const n of nodes) {
    const r = Math.hypot(n.x, n.y, n.z);
    if (r > maxNodeZ) maxNodeZ = r;
  }

  // Scale mapping: true perspective near-big / far-small
  const depthScale = (s) => clamp(s, 0.62, 1.40);

  // Node depth opacity: stars remain subtly translucent in back so 3D volume reads clearly
  const nodeDepthOpacity = (z, isHub) => {
    const norm = clamp(z / maxNodeZ, -1, 1);
    const base = 0.72 - norm * 0.38;
    return clamp(base, isHub ? 0.46 : 0.28, 1);
  };

  // Hub label opacity: crisp up to 0.98 in front hemisphere, smoothly fading to 0 in back hemisphere (z > 0)
  const labelDepthOpacity = (z) => {
    const zn = z / Math.max(180, maxNodeZ);
    if (zn >= 0.08) return 0;
    if (zn <= -0.52) return 0.98;
    if (zn <= -0.10) {
      const t = (zn + 0.52) / 0.42;
      return 0.98 - t * 0.08;
    }
    return 0.90 * (1 - smoothstep(-0.10, 0.08, zn));
  };

  // Estimate preliminary fitScale to score candidate starting phases in real pixel coordinates
  let prelimMaxX = 1;
  let prelimMaxY = 1;
  for (const n of nodes) {
    const r = Math.hypot(n.x, n.z);
    if (r > prelimMaxX) prelimMaxX = r;
    if (Math.abs(n.y) > prelimMaxY) prelimMaxY = Math.abs(n.y);
  }
  const prelimFit = Math.min(
    (width * 0.5 - 70) / (prelimMaxX * 1.15),
    ((height - topSafe - botSafe) * 0.5 - 24) / Math.max(1, prelimMaxY * 1.15),
  );

  // Pick optimal Frame-0 starting phase rotY so visible front-hemisphere hub labels never overlap
  let startRotY = -0.35;
  let bestScore = -Infinity;

  for (let k = 0; k < 72; k++) {
    const candY = (k / 72) * Math.PI * 2;
    const vis = [];
    const visClusters = new Set();

    for (const h of hubs) {
      const p = project3D(h.x, h.y, h.z, candY, cosX, sinX, fov);
      const op = labelDepthOpacity(p.z);
      if (op <= 0.12) continue;
      const m = hubMetrics.get(h.id);
      const sc = depthScale(p.s);
      const lblSc = 0.84 + (sc - 0.62) * 0.34;
      const lx = cx + p.px * prelimFit;
      const ly = cy + p.py * prelimFit - (m.baseR * sc + 14);
      const hw = m.halfW * lblSc + 5;
      const hh = (m.pillH * 0.5) * lblSc + 4;
      vis.push({ h, p, op, lx, ly, hw, hh });
      if (op >= 0.42) visClusters.add(h.clusterId);
    }

    let overlapPenalty = 0;
    let minGap = Infinity;
    for (let i = 0; i < vis.length; i++) {
      const a = vis[i];
      // Avoid intruding onto the top-left HUD brand pill
      if (a.lx - a.hw < brandPillW + 20 && a.ly - a.hh < 48) {
        overlapPenalty += 6000;
      }
      // Avoid colliding with bottom legend bar
      if (legend.barH > 0 && a.ly + a.hh > legend.barY - 6) {
        overlapPenalty += 4000;
      }
      for (let j = i + 1; j < vis.length; j++) {
        const b = vis[j];
        const ox = a.hw + b.hw - Math.abs(a.lx - b.lx);
        const oy = a.hh + b.hh - Math.abs(a.ly - b.ly);
        if (ox > 0 && oy > 0) {
          overlapPenalty += 12000 + ox * oy * 10;
        } else {
          const gap = Math.hypot(Math.max(0, -ox), Math.max(0, -oy));
          if (gap < minGap) minGap = gap;
        }
      }
    }

    const idealCount = Math.max(2, hubs.length * 0.52);
    const balancePenalty = Math.abs(vis.length - idealCount) * 18;
    const clampedMinGap = Number.isFinite(minGap) ? Math.min(minGap, 95) : 45;
    const score =
      visClusters.size * 220 + clampedMinGap * 6 - balancePenalty - overlapPenalty;

    if (score > bestScore) {
      bestScore = score;
      startRotY = candY;
    }
  }

  // Precompute 3D perspective projections across K+1 keyframes (frame K === frame 0)
  const frames = [];
  for (let f = 0; f <= K; f++) {
    const angle = startRotY + ((f % K) / K) * Math.PI * 2;
    const frameMap = new Map();
    for (const n of nodes) {
      frameMap.set(n.id, project3D(n.x, n.y, n.z, angle, cosX, sinX, fov));
    }
    frames.push(frameMap);
  }

  // Exact fitScale across all K keyframes so no star or visible hub label clips borders or HUD
  let fitScale = Infinity;
  const maxRightX = width - 16;
  const minLeftX = 16;
  const minTopY = 48;
  const maxBotY = legend.barH > 0 ? legend.barY - 12 : height - 16;

  for (let f = 0; f < K; f++) {
    const fm = frames[f];
    for (const n of nodes) {
      const p = fm.get(n.id);
      const sc = depthScale(p.s);
      const baseR = n.isHub ? hubMetrics.get(n.id).baseR : 4.2;
      const starPad = baseR * sc * 1.9 + 6;

      if (Math.abs(p.px) > 1e-3) {
        const horizAvail = Math.min(cx - (minLeftX + starPad), maxRightX - starPad - cx);
        fitScale = Math.min(fitScale, horizAvail / Math.abs(p.px));
      }
      if (p.py < -1e-3) {
        const topAvail = cy - (minTopY + starPad);
        fitScale = Math.min(fitScale, topAvail / -p.py);
      }
      if (p.py > 1e-3) {
        const botAvail = maxBotY - starPad - cy;
        fitScale = Math.min(fitScale, botAvail / p.py);
      }

      if (n.isHub) {
        const op = labelDepthOpacity(p.z);
        if (op > 0.05) {
          const m = hubMetrics.get(n.id);
          const lblSc = 0.84 + (sc - 0.62) * 0.34;
          const lblHalfW = m.halfW * lblSc + 4;
          const lblTopOffset = m.baseR * sc + 14 + (m.pillH * 0.5) * lblSc + 4;
          if (Math.abs(p.px) > 1e-3) {
            const availX = Math.min(cx - (minLeftX + lblHalfW), maxRightX - lblHalfW - cx);
            fitScale = Math.min(fitScale, availX / Math.abs(p.px));
          }
          if (p.py < -1e-3) {
            const availTop = cy - (minTopY + lblTopOffset);
            fitScale = Math.min(fitScale, availTop / -p.py);
          }
        }
      }
    }
  }
  if (!Number.isFinite(fitScale) || fitScale <= 0) fitScale = 0.55;

  // Background twinkling micro-stars across full viewport
  const bgRand = createSeededRandom(20261229);
  const bgPalette = ["#cdd6f4", "#cba6f7", "#b4befe", "#89b4fa", "#a6adc8", "#f5c2e7"];
  const bgStars = [];
  for (let i = 0; i < 120; i++) {
    const x = 10 + bgRand() * (width - 20);
    const y = 10 + bgRand() * (height - 20);
    const r = 0.55 + bgRand() * 1.05;
    const baseOpacity = 0.20 + bgRand() * 0.52;
    const color = bgPalette[Math.floor(bgRand() * bgPalette.length)];
    const cls = `tw-${(i % 4) + 1}`;
    const delay = -Number((bgRand() * 6).toFixed(1));
    bgStars.push({ x, y, r, baseOpacity, color, cls, delay });
  }

  // Super-cluster glow radial gradients (at most 5 gradients)
  const glowDefs = activeClusters
    .map((c) => {
      const [r, g, b] = c.rgb;
      return `    <radialGradient id="g${c.idx}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="rgb(${r},${g},${b})" stop-opacity="0.72"/>
      <stop offset="44%" stop-color="rgb(${r},${g},${b})" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="rgb(${r},${g},${b})" stop-opacity="0"/>
    </radialGradient>`;
    })
    .join("\n");

  const dur = `${orbitSeconds}s`;

  // Group edges by super-cluster -> at most 5 synchronized SMIL <path> elements
  const edgesByCluster = new Map(activeClusters.map((c) => [c.id, []]));
  for (const e of edges) {
    const list = edgesByCluster.get(e.source.clusterId);
    if (list) list.push(e);
  }

  const edgePathEls = [];
  for (const c of activeClusters) {
    const clusterEdges = edgesByCluster.get(c.id) || [];
    if (!clusterEdges.length) continue;
    const [r, g, b] = c.rgb;
    const framePaths = [];
    for (let f = 0; f <= K; f++) {
      const fm = frames[f];
      const segs = [];
      for (const e of clusterEdges) {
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
      `      <path d="${framePaths[0]}" fill="none" stroke="rgba(${r},${g},${b},0.30)" stroke-width="0.95"><animate attributeName="d" dur="${dur}" repeatCount="indefinite" values="${framePaths.join(";")}"/></path>`,
    );
  }

  // Sort nodes back-to-front at frame 0 (hubs last so domain stars paint cleanly on top)
  const sortedNodes = [...nodes].sort((a, b) => {
    if (a.isHub !== b.isHub) return a.isHub ? 1 : -1;
    return frames[0].get(b.id).z - frames[0].get(a.id).z;
  });

  // Animated 3D star nodes
  const nodeEls = [];
  for (const n of sortedNodes) {
    const dom = domainMap.get(n.domain);
    const [r, g, b] = dom.rgb;
    const baseR = n.isHub
      ? hubMetrics.get(n.id).baseR
      : 2.5 + Math.min(2.1, Math.sqrt(n.degree) * 0.52);
    const glowR = f1(baseR * (n.isHub ? 4.1 : 3.0));
    const coreR = f1(baseR);
    const pinR = f1(Math.max(0.95, baseR * (n.isHub ? 0.34 : 0.40)));

    const posVals = [];
    const scaleVals = [];
    const opVals = [];

    for (let f = 0; f <= K; f++) {
      const p = frames[f].get(n.id);
      posVals.push(`${f1(cx + p.px * fitScale)} ${f1(cy + p.py * fitScale)}`);
      scaleVals.push(f2(depthScale(p.s)));
      opVals.push(f2(nodeDepthOpacity(p.z, n.isHub)));
    }

    const hubHalo = n.isHub
      ? `<g class="hub-pulse" style="animation-delay:${-Number((n.pulseOffset * 3.6).toFixed(2))}s"><circle r="${f1(baseR * 1.48)}" fill="none" stroke="rgba(${r},${g},${b},0.65)" stroke-width="1.2"/></g>`
      : "";

    nodeEls.push(
      `      <g transform="translate(${posVals[0]}) scale(${scaleVals[0]})" opacity="${opVals[0]}">` +
        `<animateTransform attributeName="transform" type="translate" dur="${dur}" repeatCount="indefinite" values="${posVals.join(";")}"/>` +
        `<animateTransform attributeName="transform" type="scale" additive="sum" dur="${dur}" repeatCount="indefinite" values="${scaleVals.join(";")}"/>` +
        `<animate attributeName="opacity" dur="${dur}" repeatCount="indefinite" values="${opVals.join(";")}"/>` +
        `${hubHalo}<circle r="${glowR}" fill="url(#g${dom.clusterIdx})"/><circle r="${coreR}" fill="${dom.color}"/><circle r="${pinR}" fill="#f9f5ff"/></g>`,
    );
  }

  // Sort hub labels back-to-front at frame 0 so closer front-hemisphere labels paint on top
  const sortedHubs = [...hubs].sort((a, b) => frames[0].get(b.id).z - frames[0].get(a.id).z);

  // Animated 3D hub labels (concise domain name, back-hemisphere smoothly fades to 0)
  const labelEls = [];
  for (const n of sortedHubs) {
    const dom = domainMap.get(n.domain);
    const [r, g, b] = dom.rgb;
    const text = n.shortLabel;
    const fontSize = 11;
    const m = hubMetrics.get(n.id);
    const pillW = f1(m.pillW);
    const halfW = f1(m.halfW);

    const posVals = [];
    const scaleVals = [];
    const opVals = [];

    for (let f = 0; f <= K; f++) {
      const p = frames[f].get(n.id);
      const sc = depthScale(p.s);
      const lx = cx + p.px * fitScale;
      const ly = cy + p.py * fitScale - (m.baseR * sc + 14);
      posVals.push(`${f1(lx)} ${f1(ly)}`);
      scaleVals.push(f2(0.84 + (sc - 0.62) * 0.34));
      opVals.push(f2(labelDepthOpacity(p.z)));
    }

    labelEls.push(
      `      <g transform="translate(${posVals[0]}) scale(${scaleVals[0]})" opacity="${opVals[0]}">` +
        `<animateTransform attributeName="transform" type="translate" dur="${dur}" repeatCount="indefinite" values="${posVals.join(";")}"/>` +
        `<animateTransform attributeName="transform" type="scale" additive="sum" dur="${dur}" repeatCount="indefinite" values="${scaleVals.join(";")}"/>` +
        `<animate attributeName="opacity" dur="${dur}" repeatCount="indefinite" values="${opVals.join(";")}"/>` +
        `<rect x="-${halfW}" y="-10" width="${pillW}" height="${m.pillH}" rx="10" fill="rgba(17,17,27,0.84)" stroke="rgba(${r},${g},${b},0.52)" stroke-width="1"/>` +
        `<text x="0" y="3.8" text-anchor="middle" fill="#f4eeff" font-size="${fontSize}" font-weight="600">${escapeXml(text)}</text></g>`,
    );
  }

  // Tilted 3D galactic orbital rings
  const ring1Path = build3DRingPath(385, 0.12, cosX, sinX, fov, fitScale, cx, cy);
  const ring2Path = build3DRingPath(275, -0.10, cosX, sinX, fov, fitScale, cx, cy);

  // Bottom-centered single-row Super-Cluster legend pill
  const legendSvg = legend.items
    .map(
      ({ cluster, dotCx, dotCy, textX, textY, dotR }) =>
        `    <circle cx="${f1(dotCx)}" cy="${f1(dotCy)}" r="${f1(dotR)}" fill="${cluster.color}"/>
    <text x="${f1(textX)}" y="${f1(textY)}" fill="#bac2de" font-size="${legend.fontSize}" font-weight="500">${escapeXml(cluster.label)}</text>`,
    )
    .join("\n");

  const legendBlockSvg =
    legend.barW > 0
      ? `
    <!-- Bottom-centered Single-Row Super-Cluster Legend Pill -->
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
    <rect x="14" y="12" width="${f1(brandPillW)}" height="30" rx="15" fill="rgba(24,24,37,0.74)" stroke="rgba(205,214,244,0.14)" stroke-width="1"/>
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
  const graph = buildGraph(data, opts);
  const svg = renderSvg(graph, opts);

  await fsp.mkdir(path.dirname(opts.output), { recursive: true });
  await fsp.writeFile(opts.output, svg, "utf8");

  const sizeKb = (Buffer.byteLength(svg, "utf8") / 1024).toFixed(1);
  console.log(
    `[generate-galaxy-svg] Done in ${Date.now() - t0}ms! Rendered ${graph.nodes.length}/${graph.totalNotes} nodes, ${graph.edges.length}/${graph.totalEdges} edges, ${graph.domains.length} domains across ${graph.activeClusters.length} clusters, ${opts.keyframes} 3D keyframes -> ${opts.output} (${sizeKb} KB)`,
  );
}

main().catch((err) => {
  console.error("[generate-galaxy-svg] Error:", err);
  process.exit(1);
});
