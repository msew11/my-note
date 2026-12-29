#!/usr/bin/env node
/**
 * Dynamically generate the "核心知识体系" domain list in index.md
 * by scanning <content-dir>/20-Knowledge/.
 *
 * Usage:
 *   node .github/scripts/generate-home-domains.mjs --content-dir quartz-site/content
 *   node .github/scripts/generate-home-domains.mjs   # updates repo root index.md
 */

import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..");

const PREFERRED_ORDER = [
  "MySQL",
  "Redis",
  "Kafka",
  "Netty",
  "Akka",
  "Java并发",
  "网络协议",
  "计算机基础",
];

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
  if (!opts.indexFile) opts.indexFile = path.join(opts.contentDir, "index.md");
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
      .sort((a, b) => a.localeCompare(b, "zh-CN", { numeric: true, sensitivity: "base" }));

    const allNotes = await collectMarkdownFiles(domainDir);
    if (allNotes.length === 0) continue;

    // Identify 00-xxx overview hub
    const hub =
      allNotes.find((f) => !f.rel.includes("/") && /^00-/.test(f.name)) ||
      allNotes.find((f) => f.name.includes("知识体系总览")) ||
      allNotes[0];

    const nonHubNotes = allNotes
      .filter((f) => f.rel !== hub.rel)
      .sort((a, b) => a.rel.localeCompare(b.rel, "zh-CN", { numeric: true, sensitivity: "base" }));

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

  const orderIndex = new Map(PREFERRED_ORDER.map((k, idx) => [k.toLowerCase(), idx]));
  domains.sort((a, b) => {
    const ia = orderIndex.has(a.domainName.toLowerCase()) ? orderIndex.get(a.domainName.toLowerCase()) : 999;
    const ib = orderIndex.has(b.domainName.toLowerCase()) ? orderIndex.get(b.domainName.toLowerCase()) : 999;
    if (ia !== ib) return ia - ib;
    return a.domainName.localeCompare(b.domainName, "zh-CN", { numeric: true, sensitivity: "base" });
  });

  return domains;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const knowledgeDir = path.join(opts.contentDir, "20-Knowledge");
  const domains = await scanKnowledgeDomains(knowledgeDir);

  const generatedBlock = [
    "<!-- QUARTZ_KNOWLEDGE_DOMAINS:START -->",
    ...domains.map((d) => d.line),
    "<!-- QUARTZ_KNOWLEDGE_DOMAINS:END -->",
  ].join("\n");

  const rawIndex = await fsp.readFile(opts.indexFile, "utf8");
  const normalized = rawIndex.replace(/\r\n/g, "\n");

  const markerRegex =
    /<!-- QUARTZ_KNOWLEDGE_DOMAINS:START -->[\s\S]*?<!-- QUARTZ_KNOWLEDGE_DOMAINS:END -->|<!-- QUARTZ_KNOWLEDGE_DOMAINS -->/;

  if (!markerRegex.test(normalized)) {
    throw new Error(`No QUARTZ_KNOWLEDGE_DOMAINS marker found in ${opts.indexFile}`);
  }

  const updated = normalized.replace(markerRegex, generatedBlock);
  await fsp.writeFile(opts.indexFile, updated, "utf8");

  console.log(
    `[generate-home-domains] Updated ${opts.indexFile} with ${domains.length} domains: ${domains.map((d) => d.domainName).join(", ")}`,
  );
}

main().catch((err) => {
  console.error("[generate-home-domains] Error:", err);
  process.exit(1);
});
