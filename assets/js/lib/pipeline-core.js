// The maths behind Fig. 1: illustrative dots stream through the Placement Tracker's five stages.
// Pure functions only (no DOM), so Node's test runner can check them.

import { clamp, lerp, easeOut as ease } from "./math.js";

export const STAGES = ["Gmail", "Pre-filter", "Claude", "Rules", "SQLite"];


// 84 dots: 0-29 reach the database and merge into the 13 records, 30-67 are dropped by the
// pre-filter (stage 1), 68-83 by Claude (stage 2). Park-Miller generator so every visit looks the same.
export function makeDots(seed = 7) {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 84 }, (_, i) => ({
    fate: i < 30 ? "keep" : i < 68 ? 1 : 2,
    rec: i % 13,
    o: rnd() * 0.34,
    sp: 0.5 + rnd() * 0.06,
    lane0: rnd() * 2 - 1,
    lane: rnd() * 2 - 1,
  }));
}

// Where one dot is at progress p. `main` runs along the pipeline, `cross` across it.
// geo = { start, centre, stages[5], outs[13]: {main, cross}, spread, lane, fall }
export function dotState(dot, p, geo) {
  const t = clamp((p - dot.o) / dot.sp);
  if (t <= 0) return { main: geo.start, cross: geo.centre, opacity: 0, arrived: false, stage: -1 };
  const s = geo.stages, span = s[4] - geo.start;
  // Travel to the database over the first 80% of the dot's run, then on to its record.
  const a = lerp(geo.start, s[4], Math.min(1, t / 0.8));
  const hit = s.findIndex((x) => a < x);
  const stage = hit === -1 ? 4 : hit - 1;
  const settle = ease(clamp((a - geo.start) / (s[0] - geo.start)));
  let cross = geo.centre + dot.lane0 * geo.spread * (1 - settle) + dot.lane * geo.lane * settle * (1 - ((a - s[0]) / span) * 0.6);
  let main = a, opacity = 1, arrived = false;
  if (dot.fate !== "keep" && a >= s[dot.fate]) {
    const f = clamp((a - s[dot.fate]) / (span * 0.1));
    main = s[dot.fate];
    cross += geo.fall * f * 46;
    opacity = 1 - f;
  }
  if (dot.fate === "keep" && t > 0.8) {
    const f = ease(clamp((t - 0.8) / 0.2)), out = geo.outs[dot.rec];
    main = lerp(s[4], out.main, f);
    cross = lerp(cross, out.cross, f);
    arrived = f > 0.9;
  }
  return { main, cross, opacity, arrived, stage };
}

// Every dot's state, which stages the dots have reached, and which of the 13 records are filled.
export function frameState(dots, p, geo) {
  const lit = new Array(13).fill(false);
  let reached = -1;
  const states = dots.map((d) => {
    const st = dotState(d, p, geo);
    reached = Math.max(reached, st.stage);
    if (st.arrived) lit[d.rec] = true;
    return st;
  });
  return { states, reached, lit, allLit: lit.every(Boolean) };
}

// How far the visitor has scrolled through the stage: 0 when it rises into view, 1 when it unpins.
// top and height are the scrolly element's bounding box; stickTop is the stage's sticky offset.
export function scrollProgress({ scrollY, top, height, stageHeight, stickTop, viewport }) {
  const start = Math.max(0, scrollY + top - viewport * 0.85);
  const end = scrollY + top + height - stageHeight - stickTop;
  return clamp((scrollY - start) / Math.max(1, end - start));
}

// Pin only where the whole stage fits: the desktop layout (wider than the CSS phone breakpoint,
// max-width: 760px) and tall enough to hold it.
export const shouldPin = (width, height) => width > 760 && height >= 720;

// Browser toolbars growing or shrinking during scroll change the height by up to ~100px.
// Re-deciding the pin then would make the page jump, so only a real resize re-decides it.
export const pinNeedsRecheck = (prev, next) => prev.width !== next.width || Math.abs(prev.height - next.height) > 120;
