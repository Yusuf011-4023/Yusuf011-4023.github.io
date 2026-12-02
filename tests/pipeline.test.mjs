import { test } from "node:test";
import assert from "node:assert/strict";
import { STAGES, makeDots, dotState, frameState, scrollProgress, shouldPin } from "../assets/js/lib/pipeline-core.js";

// Wide geometry from the approved mockup.
const GEO = {
  start: 20, centre: 193, stages: [178, 318, 458, 598, 738], spread: 60, lane: 18, fall: 1,
  outs: Array.from({ length: 13 }, (_, i) => ({ main: 810.5, cross: 148.5 + i * 7.2 })),
};

test("five stages in order", () => assert.deepEqual(STAGES, ["Gmail", "Pre-filter", "Claude", "Rules", "SQLite"]));

test("84 dots, 30 survive, deterministic", () => {
  const dots = makeDots();
  assert.equal(dots.length, 84);
  assert.equal(dots.filter((d) => d.fate === "keep").length, 30);
  assert.equal(dots.filter((d) => d.fate === 1).length, 38);
  assert.equal(dots.filter((d) => d.fate === 2).length, 16);
  assert.deepEqual(makeDots(), dots);
  assert.ok(dots.every((d) => d.o >= 0 && d.o < 0.34 && d.sp >= 0.5 && d.sp < 0.56));
});

test("every record has a surviving dot", () => {
  const recs = new Set(makeDots().filter((d) => d.fate === "keep").map((d) => d.rec));
  assert.equal(recs.size, 13);
});

test("nothing moves at the top", () => {
  const f = frameState(makeDots(), 0, GEO);
  assert.equal(f.reached, -1);
  assert.equal(f.lit.filter(Boolean).length, 0);
});

test("run completes by 90%", () => assert.equal(frameState(makeDots(), 0.9, GEO).allLit, true));
test("not complete at 50%", () => assert.equal(frameState(makeDots(), 0.5, GEO).allLit, false));

test("stages are reached in order as progress grows", () => {
  const dots = makeDots();
  let last = -1;
  for (let p = 0; p <= 1; p += 0.05) {
    const r = frameState(dots, p, GEO).reached;
    assert.ok(r >= last, `reached went backwards at p=${p}`);
    last = r;
  }
  assert.equal(last, 4);
});

test("dropped dots are gone at the end", () => {
  const dots = makeDots();
  assert.equal(dotState(dots.find((d) => d.fate === 1), 1, GEO).opacity, 0);
  assert.equal(dotState(dots.find((d) => d.fate === 2), 1, GEO).opacity, 0);
});

test("a kept dot ends on its record", () => {
  const d = makeDots().find((x) => x.fate === "keep");
  const s = dotState(d, 1, GEO);
  assert.equal(s.opacity, 1);
  assert.equal(s.arrived, true);
  assert.ok(Math.abs(s.main - GEO.outs[d.rec].main) < 0.01);
  assert.ok(Math.abs(s.cross - GEO.outs[d.rec].cross) < 0.01);
});

test("scroll progress is clamped 0..1", () => {
  const base = { top: 500, height: 2070, stageHeight: 520, stickTop: 200, viewport: 900 };
  assert.equal(scrollProgress({ scrollY: 0, ...base }), 0);
  // scrolled to where the stage's bottom has stuck: progress 1
  assert.equal(scrollProgress({ scrollY: 1850, ...base, top: 500 - 1850 }), 1);
  const mid = scrollProgress({ scrollY: 900, ...base, top: 500 - 900 });
  assert.ok(mid > 0 && mid < 1);
});

test("pins only on wide, tall-enough viewports", () => {
  assert.equal(shouldPin(1440, 900), true);
  assert.equal(shouldPin(1366, 650), false);
  assert.equal(shouldPin(390, 844), false);
  assert.equal(shouldPin(760, 720), false); // 760 is still the phone layout in CSS (max-width: 760px)
  assert.equal(shouldPin(761, 720), true);
});

import { pinNeedsRecheck } from "../assets/js/lib/pipeline-core.js";

test("toolbar-sized height changes don't re-decide pinning", () => {
  assert.equal(pinNeedsRecheck({ width: 1024, height: 710 }, { width: 1024, height: 760 }), false);
  assert.equal(pinNeedsRecheck({ width: 1024, height: 710 }, { width: 1280, height: 710 }), true);
  assert.equal(pinNeedsRecheck({ width: 1440, height: 900 }, { width: 1440, height: 650 }), true);
});

test("frameState hands back each dot's state, matching dotState", () => {
  const dots = makeDots();
  const f = frameState(dots, 0.6, GEO);
  assert.equal(f.states.length, 84);
  assert.deepEqual(f.states[40], dotState(dots[40], 0.6, GEO));
});
