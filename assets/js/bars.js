// Fig. 2: the trading bot's returns drawn to scale (x0 190, 7.6 units per percentage point).
const NS = "http://www.w3.org/2000/svg";
const motion = document.documentElement.classList.contains("motion");

export const RETURNS = [
  { label: "Buy-and-hold SPY", value: 64.9, kind: "bench" },
  { label: "My breakout strategy", value: 25.1, kind: "mine" },
  { label: "With news sentiment", value: 28.4, kind: "ghost", note: "didn't hold up, left off" },
];

function el(tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}
function arrow(x, y, dir) {
  const s = 7, w = 3;
  const d = { l: `M${x} ${y}l${s} ${-w}v${w * 2}z`, r: `M${x} ${y}l${-s} ${-w}v${w * 2}z` }[dir];
  return el("path", { d, class: "d-red-fill" });
}

for (const svg of document.querySelectorAll("svg[data-bars]")) {
  svg.setAttribute("viewBox", "0 0 760 250");
  const g = el("g", {});
  svg.append(el("title", {}, "Bar chart: buy-and-hold SPY +64.9%, my breakout strategy +25.1%, with news sentiment +28.4% (left off)"), g);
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
  const a = x0 + 25.1 * k, b = x0 + 64.9 * k, y = 76;
  const dim = el("g", { class: "dim" });
  dim.append(el("path", { class: "d-red draw-line", d: `M${a} 98V${y - 6}M${b} 52V${y + 6}M${a} ${y}H${b}`, pathLength: 1 }));
  dim.append(arrow(a, y, "l"), arrow(b, y, "r"));
  dim.append(el("text", { class: "d-label-red", x: (a + b) / 2, y: y - 7, "text-anchor": "middle" }, "39.8 points behind"));
  g.append(dim);
}
