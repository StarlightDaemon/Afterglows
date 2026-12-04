// Probe: does the injected fixed site header cover the matrix control bar's
// first row? Reports rects at several widths. Read-only investigation.
import { createSiteServer, HOST } from "../../scripts/serve-site.js";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const srv = createSiteServer(ROOT);
await new Promise((r) => srv.listen(3195, HOST, r));
const b = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
for (const [w, h] of [[320, 568], [414, 896], [900, 1200], [1280, 900]]) {
  const p = await b.newPage();
  await p.setViewport({ width: w, height: h });
  await p.goto("http://127.0.0.1:3195/retro/crt_demo.html", { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, 1800));
  const info = await p.evaluate(() => {
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect();
      return { top:+r.top.toFixed(1), bottom:+r.bottom.toFixed(1), left:+r.left.toFixed(1), right:+r.right.toFixed(1) }; };
    const header = document.querySelector('.ag-header');
    const h1 = document.querySelector('h1');
    const main = document.querySelector('main');
    const chips = document.querySelector('.crt-controls, .controls, .chip-bar');
    return { header: rect(header), h1: rect(h1), main: rect(main),
      h1Covered: h1 && header ? h1.getBoundingClientRect().top < header.getBoundingClientRect().bottom : null,
      bodyPadTop: getComputedStyle(document.body).paddingTop,
      htmlPadTop: getComputedStyle(document.documentElement).paddingTop,
      agHasHeader: document.documentElement.className };
  });
  console.log(w + "x" + h, JSON.stringify(info, null, 1));
  await p.close();
}
await b.close();
srv.close();
