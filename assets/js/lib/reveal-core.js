// When a block counts as "in view": 35% of it is visible, or, for a block taller than the
// screen (short or zoomed viewports), it fills at least 35% of the viewport.
export const shouldReveal = ({ ratio, visibleHeight, viewport }) =>
  visibleHeight > 0 && (ratio >= 0.35 || visibleHeight >= viewport * 0.35);
