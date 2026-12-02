// Fig. 2: the trading bot's returns drawn to scale (x0 190, 7.6 units per percentage point).
// The same three numbers are written in the Fig. 2 caption of index.html and trading-bot/index.html.
import { el, arrow } from "./lib/svg.js";

const motion = document.documentElement.classList.contains("motion");
const [SPY, MINE, NEWS] = [
  { label: "Buy-and-hold SPY", value: 64.9, kind: "bench" },
  { label: "My breakout strategy", value: 25.1, kind: "mine" },
  { label: "With news sentiment", value: 28.4, kind: "ghost", note: "didn't hold up, left off" },
];
const RETURNS = [SPY, MINE, NEWS];

for (const svg of document.querySelectorAll("svg[data-bars]")) {
  svg.setAttribute("viewBox", "0 0 760 250");
  const g = el("g", {});
  svg.append(el("title", {}, `Bar chart: ${RETURNS.map((r) => `${r.label} +${r.value}%`).join(", ")}; news sentiment is left off`), g);
  const x0 = 190, k = 7.6;
  for (let t = 0; t <= 70; t += 10) {
    const x = x0 + t * k;
    g.append(el("path", { class: "d-line", d: `M${x} 214V220` }));
    g.append(el("text", { class: "d-label-sm", x, y: 236, "text-anchor": "middle" }, `${t}%`));
  }
  g.append(el("path", { class: "d-ink grow-line", d: `M${x0} 20V214H${x0 + 70 * k}`, pathLength: 1 }));
  RETURNS.forEach((r, i) => {
    const y = [20, 102, 158][i], w = r.value * k;
    g.append(el("text", { class: "d-label", x: x0 - 14, y: y + 18, "text-anchor": "end" }, r.label));
    const cls = r.kind === "mine" ? "bar bar--mine" : r.kind === "ghost" ? "bar d-dash" : "bar d-side";
    const bar = el("rect", { x: x0, y, width: w, height: 28, class: cls });
    bar.style.setProperty("--i", i);
    g.append(bar);
    const v = el("text", { class: `val ${r.kind === "mine" ? "d-label-red" : "d-label"}`, x: x0 + w + 10, y: y + 18 });
    v.style.setProperty("--i", i);
    v.append(el("tspan", { "data-to": r.value }, motion ? "+0.0%" : `+${r.value}%`));
    if (r.note) v.append(document.createTextNode(`, ${r.note}`));
    g.append(v);
  });
  // The gap between my strategy and buy-and-hold, dimensioned like a drawing.
  const a = x0 + MINE.value * k, b = x0 + SPY.value * k, y = 76;
  const dim = el("g", { class: "dim" });
  dim.append(el("path", { class: "d-red draw-line", d: `M${a} 98V${y - 6}M${b} 52V${y + 6}M${a} ${y}H${b}`, pathLength: 1 }));
  dim.append(arrow(a, y, "l"), arrow(b, y, "r"));
  dim.append(el("text", { class: "d-label-red", x: (a + b) / 2, y: y - 7, "text-anchor": "middle" }, `${(SPY.value - MINE.value).toFixed(1)} points behind`));
  g.append(dim);
}
