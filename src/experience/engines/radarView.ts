// Where a wheel event lands inside the Tomography Radar interior decides what
// it does: on the radar view itself it keeps zooming, in the surrounding frame
// (the chassis and HUD panels, and the margin band around the view) it leaves
// the interior and carries on through the rite.

/** the margin band around the radar view, as a fraction of the viewport */
export const RADAR_FRAME = { x: 0.07, y: 0.1 } as const;

/** True when the pointer is over the radar view proper: its canvas, clear of
 *  every HUD panel and clear of the surrounding margin band. */
export function overRadarView(e: { target: EventTarget | null; clientX: number; clientY: number }) {
  const el = e.target;
  if (!(el instanceof HTMLCanvasElement)) return false;
  if (!el.closest("[data-engine-interior]")) return false;
  const w = window.innerWidth;
  const h = window.innerHeight;
  return (
    e.clientX > w * RADAR_FRAME.x &&
    e.clientX < w * (1 - RADAR_FRAME.x) &&
    e.clientY > h * RADAR_FRAME.y &&
    e.clientY < h * (1 - RADAR_FRAME.y)
  );
}
