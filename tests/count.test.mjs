import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPct } from "../assets/js/lib/count.js";
import { easeOut } from "../assets/js/lib/math.js";

test("formats a share of the final value as a signed percentage", () => {
  assert.equal(formatPct(25.1, 1), "+25.1%");
  assert.equal(formatPct(64.9, 0), "+0.0%");
  assert.equal(formatPct(28.4, 0.5), "+14.2%");
});

test("cubic ease-out runs 0 to 1 and is clamped", () => {
  assert.equal(easeOut(0), 0);
  assert.equal(easeOut(1), 1);
  assert.equal(easeOut(-1), 0);
  assert.equal(easeOut(2), 1);
  assert.ok(easeOut(0.5) > 0.5);
});

test("negative values keep a single minus sign", () => {
  assert.equal(formatPct(-2.2, 1), "-2.2%");
  assert.equal(formatPct(0, 1), "+0.0%");
});
