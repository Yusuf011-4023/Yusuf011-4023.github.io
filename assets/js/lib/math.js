// Small maths shared by the drawings and the count-up.
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const lerp = (a, b, t) => a + (b - a) * t;
// Cubic ease-out, clamped to 0..1.
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
