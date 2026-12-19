// Exercise the actual gallery fallback, including exceptional browser behavior.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../concepts/gallery/index.js", import.meta.url), "utf8");
const start = source.indexOf("async function copyText(text)");
const end = source.indexOf("// Build the two-line embed snippet", start);
assert.ok(start >= 0 && end > start, "Clipboard function must be found");

for (const outcome of [true, false, "throw"]) {
  const events = [];
  let attached = false;
  const textarea = {
    style: {}, setAttribute() {},
    select() { events.push("select"); },
    remove() { attached = false; events.push("remove"); },
  };
  const previousFocus = { isConnected: true, focus(options) {
    assert.equal(options.preventScroll, true);
    events.push("focus");
  } };
  const context = vm.createContext({
    navigator: { clipboard: { async writeText() { throw new Error("Permission denied"); } } },
    window: { isSecureContext: true },
    document: {
      activeElement: previousFocus,
      createElement(tag) { assert.equal(tag, "textarea"); return textarea; },
      body: { appendChild(node) { assert.equal(node, textarea); attached = true; } },
      execCommand(command) {
        assert.equal(command, "copy");
        assert.equal(textarea.value, "<concept-grid></concept-grid>");
        if (outcome === "throw") throw new Error("Unsupported command");
        return outcome;
      },
    },
  });
  vm.runInContext(source.slice(start, end), context);
  const result = await context.copyText("<concept-grid></concept-grid>");
  assert.equal(result, outcome === true);
  assert.equal(attached, false, "Temporary node must never remain attached");
  assert.deepEqual(events, ["select", "remove", "focus"]);
}
console.log("SUCCESS: clipboard fallback cleans up and restores focus on success, refusal, and exceptions.");

// Settle writes and reset timers independently to exercise overlapping clicks.
const pending = [];
const timers = [];
const messages = [];
const classes = new Set();
const button = {
  dataset: { tag: "example" }, textContent: "Copy", isConnected: true,
  closest: () => ({ querySelector: () => null }),
  classList: {
    add: name => classes.add(name),
    remove: name => classes.delete(name),
    toggle: (name, value) => value ? classes.add(name) : classes.delete(name),
  },
};
const context = vm.createContext({
  CONCEPT_BY_TAG: new Map([["example", {}]]),
  buildSnippet: () => "snippet",
  copyText: () => new Promise(resolve => pending.push(resolve)),
  announce: message => messages.push(message),
  window: { setTimeout: fn => timers.push(fn) },
});
vm.runInContext(source.slice(source.indexOf("// Delegated click handler"), source.indexOf("// Attach the delegated copy listener")), context);
const click = () => context.handleGalleryClick({
  target: { closest: selector => selector === ".concept-copy" ? button : null },
});
const first = click();
pending.shift()(true);
await first;
assert.equal(classes.has("is-copied"), true);
const second = click();
pending.shift()(false);
await second;
assert.equal(classes.has("is-copied"), false);
timers.shift()();
assert.equal(button.textContent, "Failed");
timers.shift()();
assert.equal(button.textContent, "Copy");
const slow = click();
const fast = click();
pending.pop()(true);
await fast;
pending.shift()(false);
await slow;
assert.equal(button.textContent, "Copied ✓");
assert.equal(messages.length, 3);
assert.equal(timers.length, 1);
console.log("SUCCESS: overlapping copy responses and timers preserve the latest result.");
