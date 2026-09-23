/**
 * Shared framing store for the engine interiors.
 *
 * Every engine camera reads one zoom multiplier so the viewer can pull back and
 * see the whole machine instead of a fragment of it.
 */

export const framing = {
  /** the multiplier engines actually read */
  zoom: 1.68 as number,
};

/** Wheel input while resident inside an interior adjusts the shared zoom
 *  instead of the shaft, so the visitor can pull back and see the whole
 *  machine. Read by the interior camera rig every frame. */
export function frameWheel(delta: number) {
  const z = framing.zoom + delta * 0.0012;
  framing.zoom = Math.min(3.0, Math.max(1.0, z));
}
