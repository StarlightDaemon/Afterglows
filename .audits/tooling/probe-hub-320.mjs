import { createSiteServer, HOST } from "../../scripts/serve-site.js";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const srv = createSiteServer(ROOT);
await new Promise((r) => srv.listen(3197, HOST, r));
const b = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
});
const p = await b.newPage();
await p.setViewport({ width: 320, height: 568 });
await p.goto("http://127.0.0.1:3197/", { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 2500));
const out = await p.evaluate(() => {
  const res = [];
  document.querySelectorAll("*").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.right > 321 && r.width > 0) {
      const cs = getComputedStyle(el);
      res.push({
        tag: el.tagName.toLowerCase(), cls: (el.className + "").slice(0, 60),
        right: +r.right.toFixed(1), w: +r.width.toFixed(1),
        minW: cs.minWidth, ws: cs.whiteSpace,
        kids: el.children.length,
        text: (el.children.length ? "" : (el.textContent || "").trim().slice(0, 50)),
      });
    }
  });
  return res;
});
console.log(JSON.stringify(out, null, 1));
await b.close();
srv.close();
