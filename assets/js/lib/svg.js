// Builders for the line drawings (Fig. 1 and Fig. 2).
const NS = "http://www.w3.org/2000/svg";

export function el(tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}

// A red arrowhead pointing left, right, up or down, its tip at (x, y).
export function arrow(x, y, dir) {
  const s = 7, w = 3;
  const d = { l: `M${x} ${y}l${s} ${-w}v${w * 2}z`, r: `M${x} ${y}l${-s} ${-w}v${w * 2}z`, u: `M${x} ${y}l${-w} ${s}h${w * 2}z`, d: `M${x} ${y}l${-w} ${-s}h${w * 2}z` }[dir];
  return el("path", { d, class: "d-red-fill" });
}
