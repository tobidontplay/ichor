// Shared mutable pointer state, read every frame by the engine interiors and
// the spatial tilt. No React state: hot paths write and read directly.
export const pointer = {
  x: 0,
  y: 0,
  nx: 0.5,
  ny: 0.5,
  vx: 0,
  vy: 0,
  down: false,
  hasMoved: false,
};
