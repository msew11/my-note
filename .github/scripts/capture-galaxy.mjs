#!/usr/bin/env node
/**
 * Deterministic 3D Knowledge Galaxy -> Seamless Looping WebP recorder.
 *
 * Usage examples:
 *   # In CI (after Quartz build):
 *   node .github/scripts/capture-galaxy.mjs --public-dir quartz-site/public --output knowledge-galaxy.webp
 *
 *   # Local preview using local index.html + live contentIndex.json:
 *   node .github/scripts/capture-galaxy.mjs --output knowledge-galaxy.webp
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import fsp from "node:fs/promises";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..");

function parseArgs(argv) {
  const opts = {
    publicDir: "",
    galaxyHtml: path.join(REPO_ROOT, ".github", "quartz-galaxy", "index.html"),
    contentIndex: "https://msew11.github.io/my-note/static/contentIndex.json",
    url: "",
    output: path.resolve(process.cwd(), "knowledge-galaxy.webp"),
    width: 840,
    height: 420,
    fps: 16,
    duration: 12,
    quality: 78,
    maxSizeMb: 4.5,
    zoom: 0.78,
    executablePath: process.env.CHROMIUM_PATH || "",
    keepFrames: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      return argv[++i];
    };
    switch (arg) {
      case "--public-dir":
        opts.publicDir = path.resolve(next());
        break;
      case "--galaxy-html":
        opts.galaxyHtml = path.resolve(next());
        break;
      case "--content-index":
        opts.contentIndex = next();
        break;
      case "--url":
        opts.url = next();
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
      case "--fps":
        opts.fps = Number.parseInt(next(), 10);
        break;
      case "--duration":
        opts.duration = Number.parseFloat(next());
        break;
      case "--quality":
        opts.quality = Number.parseInt(next(), 10);
        break;
      case "--max-size-mb":
        opts.maxSizeMb = Number.parseFloat(next());
        break;
      case "--zoom":
        opts.zoom = Number.parseFloat(next());
        break;
      case "--executable-path":
        opts.executablePath = next();
        break;
      case "--keep-frames":
        opts.keepFrames = true;
        break;
      case "--help":
      case "-h":
        console.log(`Usage: node capture-galaxy.mjs [options]
  --public-dir <dir>       Built Quartz public/ directory (serves galaxy/ and static/)
  --galaxy-html <file>     Local galaxy index.html (default: .github/quartz-galaxy/index.html)
  --content-index <src>    Local file path or URL for contentIndex.json
  --url <url>              Direct URL to capture (skips local HTTP server)
  --output, -o <file>      Output WebP file path (default: ./knowledge-galaxy.webp)
  --width <px>             Viewport width (default: 840)
  --height <px>            Viewport height (default: 420)
  --fps <num>              Frames per second (default: 16)
  --duration <sec>         Full 360-degree loop duration in seconds (default: 12)
  --quality <0-100>        Initial libwebp quality (default: 78)
  --max-size-mb <mb>       Max output size budget in MB (default: 4.5)
  --zoom <num>             Camera zoom override (default: 0.96)
  --executable-path <exe>  Optional Chrome/Edge/Chromium executable path
  --keep-frames            Keep temporary PNG frames directory`);
        process.exit(0);
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

async function startLocalServer(opts) {
  let cachedIndexBuffer = null;

  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
      const pathname = decodeURIComponent(reqUrl.pathname);

      if (opts.publicDir) {
        let rel = pathname.replace(/^\/+/, "");
        if (!rel || rel.endsWith("/")) rel += "index.html";
        const filePath = path.resolve(opts.publicDir, rel);
        if (!filePath.startsWith(opts.publicDir) || !fs.existsSync(filePath)) {
          res.writeHead(404);
          res.end("Not Found");
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(filePath).pipe(res);
        return;
      }

      if (pathname === "/galaxy/" || pathname === "/galaxy/index.html") {
        const html = await fsp.readFile(opts.galaxyHtml);
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(html);
        return;
      }

      if (pathname === "/static/contentIndex.json") {
        if (!cachedIndexBuffer) {
          if (/^https?:\/\//i.test(opts.contentIndex)) {
            const resp = await fetch(opts.contentIndex);
            if (!resp.ok) {
              throw new Error(`Failed to fetch ${opts.contentIndex}: HTTP ${resp.status}`);
            }
            cachedIndexBuffer = Buffer.from(await resp.arrayBuffer());
          } else {
            cachedIndexBuffer = await fsp.readFile(path.resolve(opts.contentIndex));
          }
        }
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(cachedIndexBuffer);
        return;
      }

      res.writeHead(404);
      res.end("Not Found");
    } catch (err) {
      res.writeHead(500);
      res.end(String(err));
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const addr = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${addr.port}`,
  };
}

function detectSystemBrowser() {
  const candidates =
    process.platform === "win32"
      ? [
          "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
          "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
          "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        ]
      : process.platform === "darwin"
        ? [
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
          ]
        : [
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/usr/bin/google-chrome",
            "/usr/bin/google-chrome-stable",
          ];

  return candidates.find((p) => fs.existsSync(p)) || "";
}

async function loadPlaywright() {
  try {
    return await import("playwright");
  } catch {
    return await import("playwright-core");
  }
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    proc.on("error", (err) => reject(new Error(`Failed to spawn ffmpeg: ${err.message}`)));
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}:\n${stderr.slice(-1500)}`));
    });
  });
}

async function encodeWebP({ framesDir, fps, output, initialQuality, maxSizeMb }) {
  await fsp.mkdir(path.dirname(output), { recursive: true });
  const maxBytes = Math.floor(maxSizeMb * 1024 * 1024);
  const inputPattern = path.join(framesDir, "frame_%04d.png");

  let quality = Math.max(40, Math.min(95, initialQuality));
  let finalSize = 0;

  while (true) {
    await runFfmpeg([
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-framerate",
      String(fps),
      "-i",
      inputPattern,
      "-c:v",
      "libwebp_anim",
      "-loop",
      "0",
      "-lossless",
      "0",
      "-compression_level",
      "5",
      "-q:v",
      String(quality),
      "-pix_fmt",
      "yuv420p",
      "-an",
      output,
    ]);

    const stat = await fsp.stat(output);
    finalSize = stat.size;

    if (finalSize <= maxBytes || quality <= 45) {
      return { quality, sizeBytes: finalSize };
    }

    const nextQuality = Math.max(45, quality - 10);
    console.log(
      `[capture-galaxy] Output ${(finalSize / 1024 / 1024).toFixed(2)} MB exceeds ${maxSizeMb} MB budget; re-encoding with quality=${nextQuality}...`,
    );
    quality = nextQuality;
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const totalFrames = Math.max(16, Math.round(opts.fps * opts.duration));
  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "galaxy-frames-"));

  let localServer = null;
  let browser = null;

  try {
    let targetUrl = opts.url;
    if (!targetUrl) {
      localServer = await startLocalServer(opts);
      const q = new URLSearchParams({
        capture: "1",
        zoom: String(opts.zoom),
      });
      targetUrl = `${localServer.baseUrl}/galaxy/index.html?${q.toString()}`;
    }

    console.log(`[capture-galaxy] Target URL: ${targetUrl}`);
    console.log(
      `[capture-galaxy] Config: ${opts.width}x${opts.height} @ ${opts.fps}fps x ${opts.duration}s = ${totalFrames} frames`,
    );

    const { chromium } = await loadPlaywright();
    const launchOpts = {
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--font-render-hinting=none",
      ],
    };

    if (opts.executablePath) {
      launchOpts.executablePath = opts.executablePath;
    }

    try {
      browser = await chromium.launch(launchOpts);
    } catch (err) {
      const fallback = !opts.executablePath ? detectSystemBrowser() : "";
      if (!fallback) throw err;
      console.log(`[capture-galaxy] Playwright Chromium unavailable, using system browser: ${fallback}`);
      browser = await chromium.launch({ ...launchOpts, executablePath: fallback });
    }

    const context = await browser.newContext({
      viewport: { width: opts.width, height: opts.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 30_000 });
    await page.waitForFunction(() => Boolean(window.__GALAXY_CAPTURE__?.ready), null, {
      timeout: 30_000,
    });
    await page.evaluate(() => document.fonts?.ready);

    const meta = await page.evaluate(() => ({
      nodeCount: window.__GALAXY_CAPTURE__.nodeCount,
      edgeCount: window.__GALAXY_CAPTURE__.edgeCount,
    }));
    console.log(`[capture-galaxy] Galaxy loaded: ${meta.nodeCount} nodes, ${meta.edgeCount} edges`);

    const t0 = Date.now();
    for (let i = 0; i < totalFrames; i++) {
      const progress = i / totalFrames;
      await page.evaluate((p) => window.__GALAXY_CAPTURE__.renderFrame(p), progress);
      const framePath = path.join(tmpDir, `frame_${String(i).padStart(4, "0")}.png`);
      await page.screenshot({ path: framePath, type: "png" });
      if ((i + 1) % 48 === 0 || i + 1 === totalFrames) {
        console.log(`[capture-galaxy] Captured ${i + 1}/${totalFrames} frames`);
      }
    }
    const captureSec = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`[capture-galaxy] Frame capture finished in ${captureSec}s; encoding animated WebP...`);

    const t1 = Date.now();
    const { quality, sizeBytes } = await encodeWebP({
      framesDir: tmpDir,
      fps: opts.fps,
      output: opts.output,
      initialQuality: opts.quality,
      maxSizeMb: opts.maxSizeMb,
    });
    const encodeSec = ((Date.now() - t1) / 1000).toFixed(1);

    console.log(
      `[capture-galaxy] Done! Output: ${opts.output} (${(sizeBytes / 1024).toFixed(1)} KB / ${(sizeBytes / 1024 / 1024).toFixed(2)} MB, quality=${quality}, encode=${encodeSec}s)`,
    );
  } finally {
    if (browser) await browser.close();
    if (localServer) await new Promise((resolve) => localServer.server.close(resolve));
    if (!opts.keepFrames) {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    } else {
      console.log(`[capture-galaxy] Kept temporary frames at: ${tmpDir}`);
    }
  }
}

main().catch((err) => {
  console.error("[capture-galaxy] Error:", err);
  process.exit(1);
});
