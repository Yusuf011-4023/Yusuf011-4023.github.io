// Reveal on scroll: each [data-reveal] block gets .in once when 35% of it is in view
// (bars grow, lines draw from the left) and its numbers count up.
import { formatPct } from "./lib/count.js";
import { easeOut } from "./lib/math.js";
import { shouldReveal } from "./lib/reveal-core.js";

const motion = document.documentElement.classList.contains("motion");

function countUp(node) {
  node.querySelectorAll("tspan[data-to]").forEach((t, i) => {
    const to = parseFloat(t.dataset.to), t0 = performance.now() + 150 + i * 160, dur = 1100;
    const tick = (now) => {
      const f = easeOut((now - t0) / dur);
      t.textContent = formatPct(to, f);
      if (f < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

const blocks = document.querySelectorAll("[data-reveal]");
const finish = (n) => {
  n.classList.add("in");
  n.querySelectorAll("tspan[data-to]").forEach((t) => { t.textContent = formatPct(parseFloat(t.dataset.to), 1); });
};
// Printing or saving as PDF shows every block finished, scrolled to or not.
addEventListener("beforeprint", () => blocks.forEach(finish));
if (motion && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!shouldReveal({ ratio: e.intersectionRatio, visibleHeight: e.intersectionRect.height, viewport: innerHeight })) continue;
      e.target.classList.add("in");
      countUp(e.target);
      io.unobserve(e.target);
    }
  }, { threshold: [0, 0.1, 0.2, 0.35] });
  blocks.forEach((n) => io.observe(n));
} else {
  blocks.forEach(finish);
}
