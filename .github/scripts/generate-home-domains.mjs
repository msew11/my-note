#!/usr/bin/env node
/**
 * Dynamically generate the grouped "核心知识体系" domain list in home.md
 * by scanning <content-dir>/20-Knowledge/.
 *
 * Usage:
 *   node .github/scripts/generate-home-domains.mjs --content-dir quartz-site/content
 *   node .github/scripts/generate-home-domains.mjs   # updates repo root home.md
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..");

const DOMAIN_GROUPS = [
  {
    name: "基础与语言",
    domains: ["计算机基础", "网络协议", "Java并发", "Kotlin", "设计模式"],
  },
  {
    name: "核心中间件与框架",
    domains: ["MySQL", "Redis", "Kafka", "Netty", "Akka"],
  },
  {
    name: "架构与系统设计",
    domains: ["系统设计"],
  },
  {
    name: "工程演进与 AI",
    domains: ["软件工程", "AI工程化"],
  },
];

const FALLBACK_GROUP_NAME = "其他领域";

const DOMAIN_TO_GROUP = new Map();
for (let gIdx = 0; gIdx < DOMAIN_GROUPS.length; gIdx++) {
  const group = DOMAIN_GROUPS[gIdx];
  for (let dIdx = 0; dIdx < group.domains.length; dIdx++) {
    DOMAIN_TO_GROUP.set(group.domains[dIdx].toLowerCase(), {
      groupIndex: gIdx,
      orderIndex: dIdx,
    });
  }
}

function parseArgs(argv) {
  const opts = {
    contentDir: REPO_ROOT,
    indexFile: "",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    if (arg === "--content-dir") opts.contentDir = path.resolve(next());
    else if (arg === "--index-file") opts.indexFile = path.resolve(next());
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!opts.indexFile) opts.indexFile = path.join(opts.contentDir, "home.md");
  return opts;
}

function isNormalMarkdown(fileName) {
  return fileName.endsWith(".md") && !fileName.endsWith(".excalidraw.md");
}

function cleanLabel(name) {
  return name
    .replace(/\.md$/i, "")
    .replace(/^\d+[-_\s]*/, "")
    .replace(/（[^）]*）|\([^)]*\)/g, "")
    .trim();
}

function compareZh(a, b) {
  return a.localeCompare(b, "zh-CN", { numeric: true, sensitivity: "base" });
}

async function collectMarkdownFiles(dir, relPrefix = "") {
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(full, rel)));
    } else if (entry.isFile() && isNormalMarkdown(entry.name)) {
      files.push({ name: entry.name, rel, full });
    }
  }
  return files;
}

async function scanKnowledgeDomains(knowledgeDir) {
  if (!fs.existsSync(knowledgeDir)) {
    throw new Error(`20-Knowledge directory not found: ${knowledgeDir}`);
  }

  const entries = await fsp.readdir(knowledgeDir, { withFileTypes: true });
  const domains = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
    const domainName = entry.name;
    const domainDir = path.join(knowledgeDir, domainName);

    const children = await fsp.readdir(domainDir, { withFileTypes: true });
    const moduleDirs = children
      .filter((c) => c.isDirectory() && !c.name.startsWith("."))
      .map((c) => c.name)
      .sort(compareZh);

    const allNotes = await collectMarkdownFiles(domainDir);
    if (allNotes.length === 0) continue;

    // Identify 00-xxx overview hub
    const hub =
      allNotes.find((f) => !f.rel.includes("/") && /^00-/.test(f.name)) ||
      allNotes.find((f) => f.name.includes("知识体系总览")) ||
      allNotes[0];

    const nonHubNotes = allNotes
      .filter((f) => f.rel !== hub.rel)
      .sort((a, b) => compareZh(a.rel, b.rel));

    const hubRelNoExt = hub.rel.replace(/\.md$/i, "");
    const wikilink = `[[20-Knowledge/${domainName}/${hubRelNoExt}|${domainName}]]`;

    const countParts = [];
    if (moduleDirs.length > 0) countParts.push(`${moduleDirs.length} 模块`);
    countParts.push(`${nonHubNotes.length || allNotes.length} 篇`);
    const countLabel = `（${countParts.join(" · ")}）`;

    let summaryItems = [];
    if (moduleDirs.length > 0) {
      summaryItems = moduleDirs.map(cleanLabel).filter(Boolean);
    } else {
      summaryItems = nonHubNotes.slice(0, 6).map((f) => cleanLabel(f.name)).filter(Boolean);
    }
    const summary = summaryItems.join("、");

    domains.push({
      domainName,
      moduleCount: moduleDirs.length,
      noteCount: nonHubNotes.length || allNotes.length,
      line: summary
        ? `- **${wikilink}**${countLabel} — ${summary}`
        : `- **${wikilink}**${countLabel}`,
    });
  }

  return domains;
}

function groupDomains(domains) {
  const buckets = DOMAIN_GROUPS.map((g) => ({
    name: g.name,
    items: [],
  }));
  const fallbackBucket = {
    name: FALLBACK_GROUP_NAME,
    items: [],
  };

  for (const domain of domains) {
    const mapping = DOMAIN_TO_GROUP.get(domain.domainName.toLowerCase());
    if (mapping) {
      buckets[mapping.groupIndex].items.push({
        domain,
        orderIndex: mapping.orderIndex,
      });
    } else {
      fallbackBucket.items.push({
        domain,
        orderIndex: Number.MAX_SAFE_INTEGER,
      });
    }
  }

  const allBuckets = [...buckets, fallbackBucket]
    .filter((bucket) => bucket.items.length > 0)
    .map((bucket) => {
      bucket.items.sort((a, b) => {
        if (a.orderIndex !== b.orderIndex) return a.orderIndex - b.orderIndex;
        return compareZh(a.domain.domainName, b.domain.domainName);
      });
      return {
        name: bucket.name,
        domains: bucket.items.map((it) => it.domain),
      };
    });

  return allBuckets;
}

function formatGroupedMarkdown(groups) {
  const sections = groups.map((group) =>
    [`### ${group.name}`, ...group.domains.map((d) => d.line)].join("\n"),
  );
  return [
    "<!-- QUARTZ_KNOWLEDGE_DOMAINS:START -->",
    sections.join("\n\n"),
    "<!-- QUARTZ_KNOWLEDGE_DOMAINS:END -->",
  ].join("\n");
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const knowledgeDir = path.join(opts.contentDir, "20-Knowledge");
  const domains = await scanKnowledgeDomains(knowledgeDir);
  const groups = groupDomains(domains);

  const generatedBlock = formatGroupedMarkdown(groups);

  const rawIndex = await fsp.readFile(opts.indexFile, "utf8");
  const normalized = rawIndex.replace(/\r\n/g, "\n");

  const markerRegex =
    /<!-- QUARTZ_KNOWLEDGE_DOMAINS:START -->[\s\S]*?<!-- QUARTZ_KNOWLEDGE_DOMAINS:END -->|<!-- QUARTZ_KNOWLEDGE_DOMAINS -->/;

  if (!markerRegex.test(normalized)) {
    throw new Error(`No QUARTZ_KNOWLEDGE_DOMAINS marker found in ${opts.indexFile}`);
  }

  const updated = normalized.replace(markerRegex, generatedBlock);
  const finalContent = updated.endsWith("\n") ? updated : `${updated}\n`;
  await fsp.writeFile(opts.indexFile, finalContent, "utf8");

  const groupSummary = groups
    .map((g) => `${g.name}(${g.domains.map((d) => d.domainName).join(", ")})`)
    .join(" | ");
  console.log(
    `[generate-home-domains] Updated ${opts.indexFile} with ${domains.length} domains across ${groups.length} groups: ${groupSummary}`,
  );
}

main().catch((err) => {
  console.error("[generate-home-domains] Error:", err);
  process.exit(1);
});
