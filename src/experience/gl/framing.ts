/**
 * Shared framing store for the four engine interiors.
 *
 * Every engine camera reads one zoom multiplier so the viewer can pull back and
 * see the whole machine instead of a fragment of it. Small viewports get an
 * automatic dolly out on top of the chosen step, so nothing is ever cropped.
 */

export const FRAME_STEPS = [1.34, 1.68, 2.05] as const;
export const FRAME_LABELS = ["CLOSE", "WIDE", "ORBIT"] as const;

export const framing = {
  /** index into FRAME_STEPS */
  step: 1,
  /** the multiplier engines actually read, eased toward the step */
  zoom: FRAME_STEPS[1] as number,
};

/** Viewport aware safety factor: short or narrow windows pull back further. */
export function fitFactor() {
  if (typeof window === "undefined") return 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const narrow = Math.min(1.42, Math.max(1, 1180 / Math.max(360, w)));
  const short = Math.min(1.3, Math.max(1, 760 / Math.max(320, h)));
  return Math.max(narrow, short);
}

export function frameTarget() {
  return FRAME_STEPS[framing.step]! * fitFactor();
}

/** Ease the live zoom toward the target. Called from the shaft clock. */
export function stepFraming(dt: number) {
  const target = frameTarget();
  framing.zoom += (target - framing.zoom) * (1 - Math.pow(0.5, dt * 4));
  if (Math.abs(target - framing.zoom) < 0.0008) framing.zoom = target;
}

export function setFrameStep(i: number) {
  framing.step = Math.max(0, Math.min(FRAME_STEPS.length - 1, i));
}

/** Wheel input while resident inside an interior adjusts the shared zoom
 *  instead of the shaft, so the visitor can pull back and see the whole
 *  machine. Read by the interior camera rig every frame. */
export function frameWheel(delta: number) {
  const z = framing.zoom + delta * 0.0012;
  framing.zoom = Math.min(3.0, Math.max(1.0, z));
}
