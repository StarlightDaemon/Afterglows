import assert from "node:assert/strict";
import fs from "node:fs";
import promises from "node:fs/promises";
import { mock } from "node:test";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { HOST, createSiteServer } from "./serve-site.js";

// Fixture: a site root with a sibling file outside it that must never be served.
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "afterglows-serve-"));
const root = path.join(sandbox, "site");
fs.mkdirSync(path.join(root, "sub"), { recursive: true });
fs.mkdirSync(path.join(root, "empty"));
fs.mkdirSync(path.join(root, "with space"));
fs.writeFileSync(path.join(root, "with space", "index.html"), "<p>spaced</p>");
fs.writeFileSync(path.join(root, "index.html"), "<p>home</p>");
fs.writeFileSync(path.join(root, "404.html"), "<p>custom 404</p>");
fs.writeFileSync(path.join(root, "style.css"), "body{}");
fs.writeFileSync(path.join(root, "module.js"), "export {};");
fs.writeFileSync(path.join(root, "sub", "index.html"), "<p>sub</p>");
fs.writeFileSync(path.join(root, ".secret"), "hidden");
fs.writeFileSync(path.join(sandbox, "outside.txt"), "outside");

const server = createSiteServer(root);
await new Promise((resolve) => server.listen(0, HOST, resolve));
const { address, port } = server.address();
assert.equal(address, "127.0.0.1", "Preview server binds loopback only");

// Raw requests keep paths exactly as written (fetch would normalize `..`).
function request(rawPath, method = "GET") {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: HOST, port, path: rawPath, method }, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on("error", reject);
    req.end();
  });
}

try {
  const home = await request("/");
  assert.equal(home.status, 200);
  assert.match(home.headers["content-type"], /^text\/html/);
  assert.equal(home.body, "<p>home</p>");
  assert.equal(home.headers["cache-control"], "no-store");
  assert.equal(home.headers["x-content-type-options"], "nosniff");

  const head = await request("/", "HEAD");
  assert.equal(head.status, 200);
  assert.equal(head.body, "", "HEAD sends headers only");
  assert.equal(head.headers["content-length"], String("<p>home</p>".length));

  assert.match((await request("/style.css")).headers["content-type"], /^text\/css/);
  assert.match((await request("/module.js")).headers["content-type"], /^text\/javascript/);

  const redirect = await request("/sub?x=1");
  assert.equal(redirect.status, 301);
  assert.equal(redirect.headers.location, "/sub/?x=1", "Directories redirect to a trailing slash");
  assert.equal((await request("/sub/")).body, "<p>sub</p>");

  // The redirect keeps the original encoding and always stays on this origin.
  const spaced = await request("/with%20space");
  assert.equal(spaced.status, 301);
  assert.equal(spaced.headers.location, "/with%20space/", "Redirect keeps the encoded path");
  for (const probe of ["/%2F%2Fsub", "/%2f%2fsub", "/%5Csub", "/\\sub", "/sub/%2F%2F"]) {
    const response = await request(probe);
    assert.ok(response.status === 404 || response.status === 200, `${probe} is served or refused, never redirected`);
    assert.equal(response.headers.location, undefined, `${probe} must not redirect`);
  }

  for (const probe of [
    "/missing",
    "/empty/",
    "/.secret",
    "/sub/.git/config",
    "/../outside.txt",
    "/%2e%2e/outside.txt",
    "/..%2foutside.txt",
    "/sub/..%2f..%2foutside.txt",
    "/%5c..%5coutside.txt",
    "//example.com",
    "/index.html%00.js",
  ]) {
    const response = await request(probe);
    assert.equal(response.status, 404, `${probe} must not be served`);
    assert.equal(response.body, "<p>custom 404</p>", `${probe} answers with the custom 404 page`);
    assert.equal(response.headers.location, undefined, `${probe} must not redirect`);
  }

  // Simulate a filesystem fault even when tests run with elevated privileges.
  const stat = mock.method(promises, "stat", async () => {
    throw Object.assign(new Error("private fixture path"), { code: "EIO" });
  });
  const diagnostic = mock.method(console, "error", () => {});
  try {
    const fault = await request("/index.html?private=query");
    assert.equal(fault.status, 500);
    assert.equal(fault.body, "");
    assert.deepEqual(diagnostic.mock.calls.map(call => call.arguments), [["Preview request failed (EIO)"]]);
  } finally {
    stat.mock.restore();
    diagnostic.mock.restore();
  }
  assert.equal((await request("/")).status, 200);

  const post = await request("/", "POST");
  assert.equal(post.status, 405);
  assert.equal(post.headers.allow, "GET, HEAD");

  assert.equal((await request("/%E0%A4%A")).status, 400, "Malformed encoding is rejected");

  for (const probe of ["/", "/missing", "/sub"]) {
    assert.equal((await request(probe)).headers["access-control-allow-origin"], undefined, "No CORS headers");
  }

  fs.renameSync(path.join(root, "404.html"), path.join(root, "branded.html"));
  assert.equal((await request("/missing")).body, "Not found", "A missing branded 404 falls back to plain text");
  fs.mkdirSync(path.join(root, "404.html"));
  assert.equal((await request("/missing")).status, 404, "An unusable branded page still returns 404");
} finally {
  server.close();
  fs.rmSync(sandbox, { recursive: true, force: true });
}

console.log("SUCCESS: preview server stays on loopback, serves only the artifact, and refuses dotfiles, traversal, listings and CORS.");
