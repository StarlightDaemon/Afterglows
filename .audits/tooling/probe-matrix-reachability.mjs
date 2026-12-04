// Probe: at 320x568, can every matrix control (incl. the ones below the
// panel fold) be scrolled into view inside the .controls panel, clear of
// the header and viewport, with nothing intercepting its hit point?
import { createSiteServer, HOST } from "../../scripts/serve-site.js";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const srv = createSiteServer(ROOT);
await new Promise((r) => srv.listen(3194, HOST, r));
const b = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const p = await b.newPage();
await p.setViewport({ width: 320, height: 568 });
await p.goto("http://127.0.0.1:3194/matrix_code/", { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 1800));
const out = await p.evaluate(() => {
  const panel = document.querySelector(".controls");
  const names = ["Neon Blue", "Resurrections", "Virus", "Neon Gold", "\u21d0 Match Global"];
  const results = {};
  const cs = getComputedStyle(panel);
  results.panelOverflowY = cs.overflowY;
  results.panelScrollable = panel.scrollHeight > panel.clientHeight;
  results.panelScrollHeight = panel.scrollHeight;
  results.panelClientHeight = panel.clientHeight;
  for (const name of names) {
    const btn = [...panel.querySelectorAll("button")].find((x) => x.textContent.trim() === name);
    if (!btn) { results[name] = "MISSING"; continue; }
    btn.scrollIntoView({ block: "nearest", behavior: "instant" });
    const r = btn.getBoundingClientRect();
    const pr = panel.getBoundingClientRect();
    const visible = r.top >= pr.top - 1 && r.bottom <= pr.bottom + 1 && r.top >= 56 && r.bottom <= window.innerHeight;
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    results[name] = { top: Math.round(r.top), bottom: Math.round(r.bottom), visibleInPanel: visible, hitIsButton: hit === btn || btn.contains(hit) };
  }
  return results;
});
console.log(JSON.stringify(out, null, 1));
await b.close();
srv.close();
