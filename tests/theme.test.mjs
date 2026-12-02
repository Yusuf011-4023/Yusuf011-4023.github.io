import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { nextTheme, STORAGE_KEY } from "../assets/js/lib/theme.js";

// Runs the real head script (assets/js/motion-flag.js) against a fake page.
const SOURCE = readFileSync(new URL("../assets/js/motion-flag.js", import.meta.url), "utf8");
function boot({ stored = null, systemDark = false, reduced = false, storageThrows = false } = {}) {
  const classes = new Set();
  const root = { dataset: {}, classList: { add: (c) => classes.add(c) } };
  const localStorage = { getItem: (k) => { if (storageThrows) throw new Error("blocked"); return k === "theme" ? stored : null; } };
  const matchMedia = (q) => ({ matches: q.includes("prefers-color-scheme: dark") ? systemDark : q.includes("prefers-reduced-motion") ? reduced : false });
  runInNewContext(SOURCE, { document: { documentElement: root }, localStorage, matchMedia });
  return { theme: root.dataset.theme, classes };
}

test("follows the system when nothing is stored", () => {
  assert.equal(boot({ systemDark: false }).theme, "light");
  assert.equal(boot({ systemDark: true }).theme, "dark");
});

test("a stored choice beats the system", () => {
  assert.equal(boot({ stored: "light", systemDark: true }).theme, "light");
  assert.equal(boot({ stored: "dark", systemDark: false }).theme, "dark");
});

test("junk or blocked storage falls back to the system", () => {
  assert.equal(boot({ stored: "purple", systemDark: true }).theme, "dark");
  assert.equal(boot({ storageThrows: true, systemDark: false }).theme, "light");
});

test("motion is on unless reduced motion is requested", () => {
  assert.ok(boot().classes.has("motion"));
  assert.ok(!boot({ reduced: true }).classes.has("motion"));
  assert.ok(boot({ reduced: true }).classes.has("js"));
});

test("nextTheme flips and the storage key matches the head script", () => {
  assert.equal(nextTheme("light"), "dark");
  assert.equal(nextTheme("dark"), "light");
  assert.equal(STORAGE_KEY, "theme");
  assert.ok(SOURCE.includes(`getItem("${STORAGE_KEY}")`));
});
