import { test } from "node:test";
import assert from "node:assert/strict";
import { shouldReveal } from "../assets/js/lib/reveal-core.js";

test("reveals once 35% of the element is visible", () => {
  assert.equal(shouldReveal({ ratio: 0.35, visibleHeight: 100, viewport: 900 }), true);
  assert.equal(shouldReveal({ ratio: 0.2, visibleHeight: 100, viewport: 900 }), false);
});

test("reveals a tall element once it fills 35% of the viewport", () => {
  // 900px element on a 325px viewport (200% zoom) can never be 35% visible
  assert.equal(shouldReveal({ ratio: 0.3, visibleHeight: 270, viewport: 325 }), true);
});

test("nothing visible, nothing revealed", () => {
  assert.equal(shouldReveal({ ratio: 0, visibleHeight: 0, viewport: 325 }), false);
});
