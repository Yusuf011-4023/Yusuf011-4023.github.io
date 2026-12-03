// Fig. 1: the Placement Tracker drawn as a cutaway of its pipeline, wide for desktop and tall for phones.
// While the visitor scrolls, illustrative dots run through the five stages into 13 records.
import { STAGES, makeDots, frameState, scrollProgress, shouldPin, pinNeedsRecheck } from "./lib/pipeline-core.js";
import { el, arrow } from "./lib/svg.js";

// data-final on #scrolly (the case study) shows the finished drawing with no dots and no pinning.
const scrolly = document.getElementById("scrolly");
const motion = document.documentElement.classList.contains("motion") && !scrolly?.hasAttribute("data-final");
// Lines between the stages: fewer emails survive each one.
const LANES = [9, 6, 4, 2];

// An oblique 3D block: top face, side face, front.
function box(g, x, y, w, h, dx, dy) {
  g.append(el("path", { class: "d-top", d: `M${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}z` }));
  g.append(el("path", { class: "d-side", d: `M${x + w} ${y}l${dx} ${dy}v${h}l${-dx} ${-dy}z` }));
  g.append(el("rect", { class: "d-ink-fill", x, y, width: w, height: h }));
}
function callout(g, cx, cy, n) {
  const c = el("g", { class: "call" });
  c.append(el("circle", { class: "d-callout", cx, cy, r: 11 }));
  c.append(el("text", { class: "d-callnum", x: cx, y: cy }, String(n)));
  g.append(c);
  return c;
}

function drawWide(svg, g, calls, outs) {
  svg.setAttribute("viewBox", "0 0 860 330");
  const bw = 96, bh = 86, top = 150, dx = 16, dy = -14, x0 = 130, step = 140;
  g.append(el("path", { class: "d-red", d: "M20 18V120M840 18V140M20 34H840" }));
  g.append(arrow(20, 34, "l"), arrow(840, 34, "r"));
  g.append(el("text", { class: "d-label-red", x: 30, y: 26 }, "2,200 emails in"));
  const outLabel = el("text", { class: "d-label-red out-label", x: 830, y: 26, "text-anchor": "end" }, "13 applications out");
  g.append(outLabel);
  for (let i = 0; i < 22; i++) {
    const y = 128 + i * 6;
    g.append(el("path", { class: "d-line", d: `M20 ${y}C70 ${y} 80 ${top + bh / 2 - 10 + i} ${x0} ${top + bh / 2 - 10 + i}` }));
  }
  STAGES.forEach((name, i) => {
    const x = x0 + i * step;
    box(g, x, top, bw, bh, dx, dy);
    g.append(el("text", { class: "d-label-sm", x: x + bw / 2, y: top + bh + 22, "text-anchor": "middle" }, name));
    const cx = x + bw / 2 + 8, cy = top - 46;
    g.append(el("path", { class: "d-line", d: `M${cx} ${cy + 11}L${cx} ${top - 7}` }));
    calls.push(callout(g, cx, cy, i + 1));
    if (i < LANES.length) {
      const n = LANES[i];
      for (let k = 0; k < n; k++) {
        const y = top + bh / 2 + (k - (n - 1) / 2) * 5;
        g.append(el("path", { class: "d-line", d: `M${x + bw} ${y}H${x + step}` }));
      }
    }
  });
  const qx = x0 + 3 * step;
  g.append(el("path", { class: "d-dash", d: `M${qx + bw / 2} ${top + bh + 30}V${top + bh + 56}` }));
  g.append(el("rect", { class: "d-ink-fill", x: qx - 8, y: top + bh + 56, width: bw + 16, height: 26, rx: 2 }));
  g.append(el("text", { class: "d-label-sm", x: qx + bw / 2, y: top + bh + 73, "text-anchor": "middle" }, "Please check"));
  const ox = x0 + 4 * step + bw + 22;
  g.append(el("path", { class: "d-line", d: `M${x0 + 4 * step + bw} ${top + bh / 2}H${ox - 4}` }));
  for (let i = 0; i < 13; i++) {
    const y = top - 4 + i * 7.2;
    outs.push({ el: g.appendChild(el("rect", { class: "out", x: ox, y, width: 5, height: 5 })), main: ox + 2.5, cross: y + 2.5 });
  }
  return { axis: "x", r: 2.4, outLabel, geo: { start: 20, centre: top + bh / 2, stages: STAGES.map((_, i) => x0 + i * step + bw / 2), spread: 60, lane: 18, fall: 1, outs } };
}

function drawTall(svg, g, calls, outs) {
  svg.setAttribute("viewBox", "0 0 340 650");
  g.append(el("path", { class: "d-red", d: "M14 16V634M8 16H60M8 634H60" }));
  g.append(arrow(14, 16, "u"), arrow(14, 634, "d"));
  g.append(el("text", { class: "d-label-red", x: 30, y: 12 }, "2,200 emails in"));
  const outLabel = el("text", { class: "d-label-red out-label", x: 30, y: 648 }, "13 applications out");
  g.append(outLabel);
  for (let i = 0; i < 14; i++) {
    const x = 90 + i * 9;
    g.append(el("path", { class: "d-line", d: `M${x} 26C${x} 50 ${160 + i * 2} 50 ${160 + i * 2} 70` }));
  }
  const bw = 140, bh = 62, x = 110, dx = 14, dy = -12;
  STAGES.forEach((name, i) => {
    const y = 84 + i * 104;
    box(g, x, y, bw, bh, dx, dy);
    g.append(el("text", { class: "d-label-sm", x: x - 10, y: y + bh / 2 + 4, "text-anchor": "end" }, name));
    g.append(el("path", { class: "d-line", d: `M${x + bw + 14} ${y + 12}H${x + bw + 34}` }));
    calls.push(callout(g, x + bw + 46, y + 12, i + 1));
    if (i < LANES.length) {
      const n = LANES[i];
      for (let k = 0; k < n; k++) {
        const lx = x + bw / 2 + (k - (n - 1) / 2) * 6;
        g.append(el("path", { class: "d-line", d: `M${lx} ${y + bh}V${y + 104 - 12}` }));
      }
    }
  });
  g.append(el("path", { class: "d-line", d: `M180 ${84 + 4 * 104 + 62}V604` }));
  for (let i = 0; i < 13; i++) {
    const x0 = 120 + i * 9.5;
    outs.push({ el: g.appendChild(el("rect", { class: "out", x: x0, y: 610, width: 5, height: 5 })), main: 612.5, cross: x0 + 2.5 });
  }
  return { axis: "y", r: 2.6, outLabel, geo: { start: 30, centre: 180, stages: STAGES.map((_, i) => 84 + i * 104 + 31), spread: 50, lane: 16, fall: -1, outs } };
}

function build(svg, tall) {
  const g = el("g", {});
  // Hidden from screen readers (aria-hidden): the key and the caption carry every fact the drawing shows.
  svg.append(g);
  const calls = [], outs = [];
  const D = (tall ? drawTall : drawWide)(svg, g, calls, outs);
  D.svg = svg;
  D.calls = calls;
  D.dots = motion ? makeDots().map((d) => ({ ...d, node: g.appendChild(el("circle", { class: "dotm", r: D.r })) })) : [];
  return D;
}

function render(D, p) {
  // Without motion there are no dots: show the finished state.
  const f = motion ? frameState(D.dots, p, D.geo) : { states: [], reached: 4, lit: new Array(13).fill(true), allLit: true };
  f.states.forEach((s, i) => {
    const [x, y] = D.axis === "x" ? [s.main, s.cross] : [s.cross, s.main];
    const node = D.dots[i].node;
    node.setAttribute("cx", x.toFixed(1));
    node.setAttribute("cy", y.toFixed(1));
    node.style.setProperty("opacity", s.opacity.toFixed(2));
  });
  D.calls.forEach((c, i) => c.classList.toggle("on", i <= f.reached));
  D.geo.outs.forEach((o, i) => o.el.classList.toggle("on", f.lit[i]));
  D.outLabel.classList.toggle("on", f.allLit);
  return f.reached;
}

const wide = document.getElementById("pipe-wide"), tall = document.getElementById("pipe-tall");
if (scrolly && wide && tall) {
  const stage = scrolly.querySelector(".stage");
  const keyItems = [...document.querySelectorAll("#key li")];
  const drawings = [build(wide, false), build(tall, true)];

  // Layout is measured once per resize (and when the page reflows), never per scroll frame.
  let size = null, box = null, shown = [], lastP = -1;
  const measure = () => {
    const r = scrolly.getBoundingClientRect();
    box = { top: r.top + scrollY, height: r.height, stageHeight: stage.offsetHeight, stickTop: parseFloat(getComputedStyle(stage).top) || 0 };
    shown = drawings.filter((D) => D.svg.getBoundingClientRect().width > 0);
    lastP = -1;
  };
  const frame = () => {
    const p = motion ? scrollProgress({ scrollY, top: box.top - scrollY, height: box.height, stageHeight: box.stageHeight, stickTop: box.stickTop, viewport: innerHeight }) : 1;
    if (p === lastP) return;
    lastP = p;
    let reached = -1;
    for (const D of shown) reached = Math.max(reached, render(D, p));
    keyItems.forEach((li, i) => li.classList.toggle("on", i <= reached));
  };
  const layout = () => {
    const next = { width: innerWidth, height: innerHeight };
    if (!size || pinNeedsRecheck(size, next)) {
      size = next;
      scrolly.classList.toggle("pinned", motion && shouldPin(next.width, next.height));
    }
    measure();
    frame();
  };

  if (motion) {
    let queued = false;
    addEventListener("scroll", () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { frame(); queued = false; });
    }, { passive: true });
  }
  addEventListener("resize", layout);
  // Fonts or images arriving can move or resize the figure; re-measure when the page or the stage changes size.
  const ro = new ResizeObserver(() => { measure(); frame(); });
  ro.observe(document.body);
  ro.observe(stage);
  layout();
}
