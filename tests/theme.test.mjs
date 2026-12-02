import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveTheme, nextTheme, STORAGE_KEY } from "../assets/js/lib/theme.js";

test("follows the system when nothing is stored", () => {
  assert.equal(resolveTheme(null, false), "light");
  assert.equal(resolveTheme(null, true), "dark");
});

test("a stored choice beats the system", () => {
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});

test("junk in storage is ignored", () => {
  assert.equal(resolveTheme("purple", true), "dark");
  assert.equal(resolveTheme("", false), "light");
});

test("nextTheme flips", () => {
  assert.equal(nextTheme("light"), "dark");
  assert.equal(nextTheme("dark"), "light");
});

test("storage key is theme", () => assert.equal(STORAGE_KEY, "theme"));
