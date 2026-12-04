// Single-viewport screenshot at a given scroll position (default 0; "end"
// scrolls to the bottom). Companion to verify-capture.mjs for eyeballing a
// specific region without a 30k-px stitched image.
// Usage: node snap-viewport.mjs <pageKey|urlPath> <WxH> [scrollY|end] [--tag=name]
import { createSiteServer, HOST } from "../../scripts/serve-site.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const REPO_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const OUT = path.join(REPO_ROOT, ".audits/tooling/captures/verify");
const PORT = 3192;
const CHROME = process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe";
fs.mkdirSync(OUT, { recursive: true });

const PAGE_KEYS = {
  hub: "/",
  // The concepts and physics galleries were unified at /concepts/ (2026-09-07).
  concepts: "/concepts/",
  physics: "/concepts/?view=browse&section=physics",
  matrix: "/matrix_code/",
  retro: "/retro/crt_demo.html",
};
const argv = process.argv.slice(2);
const tagArg = argv.find((a) => a.startsWith("--tag="));
const tag = tagArg ? tagArg.split("=")[1] + "-" : "";
const pos = argv.filter((a) => !a.startsWith("--"));
const pageKey = PAGE_KEYS[pos[0]] ? pos[0] : "custom";
const url = PAGE_KEYS[pos[0]] || pos[0];
const [w, h] = pos[1].split("x").map(Number);
const scrollArg = pos[2] || "0";

const build = path.join(REPO_ROOT, "dist");
if (!fs.existsSync(path.join(build, "index.html"))) throw new Error("Run npm run build before capturing the site.");
const server = createSiteServer(build);
await new Promise((r) => server.listen(PORT, HOST, r));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--force-device-scale-factor=1"] });
const p = await browser.newPage();
await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
await p.goto(`http://127.0.0.1:${PORT}${url}`, { waitUntil: "networkidle2", timeout: 90000 });
await new Promise((r) => setTimeout(r, 2200));
await p.evaluate((s) => {
  const H = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
  window.scrollTo({ top: s === "end" ? H : Number(s), behavior: "instant" });
}, scrollArg);
await new Promise((r) => setTimeout(r, 600));
await p.evaluate(() => {
  const freeze = (a) => { try { a.pause(); a.playbackRate = 0; } catch (e) {} };
  const pauseIn = (root) => root.querySelectorAll("*").forEach((el) => {
    el.getAnimations().forEach(freeze);
    if (el.shadowRoot) pauseIn(el.shadowRoot);
  });
  document.getAnimations().forEach(freeze);
  pauseIn(document);
});
const file = path.join(OUT, `${tag}${pageKey}-${w}-snap-${scrollArg}.png`);
await p.screenshot({ path: file });
console.log(file);
await browser.close();
server.close();
