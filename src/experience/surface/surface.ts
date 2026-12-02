// The Ichor body: ONE continuous surface for the whole rite.
//
// Architecture (rite-v2): the body is a single signed distance field (SDF),
// raymarched inside one proxy mesh in the main scene and written to the depth
// buffer, so it composites with every other object like an ordinary mesh.
// Each "form" the body can take is a shape field: a distance function placed
// at the body's anchor. The rendered surface is the weighted blend of the
// active fields, so a morph is nothing more than weights moving over time:
//
//   d(p) = sum_i w_i * d_i(p) / sum_i w_i       (a convex blend of fields)
//
// Because the blend happens in the distance field itself (not by swapping
// meshes), the column can flatten into a panel, swell into a sphere or carve
// a ring while staying one unbroken liquid skin with one material. Color
// morphs the same way: `temp` walks the frozen gold ramp, `tint` and
// `tintAmount` pull the whole body toward another hue (for example a later
// section that wants a cooler cast) without changing the material law.
//
// Implemented fields: column (Act 1 onward), sphere, ring, panel, and the
// carved forms of Acts 4 and 5 (sneaker, bottle, ring product, and the
// interface panel with its card, button, field and toggle). Later acts add
// their fields here and drive their weights from the altitude map. Nothing outside this module and its shader
// needs to know how a form is built.

export const FORMS = ["column", "sphere", "ring", "panel"] as const;
export type Form = (typeof FORMS)[number];

export type Swell = { y: number; amount: number; width: number };

export type SurfaceState = {
  /** per-form blend weight; the shader normalizes the sum */
  weights: Record<Form, number>;
  /** world-space center of the non-column forms */
  anchor: [number, number, number];
  /** 0 = only dust, 1 = the column fully condensed */
  birth: number;
  /** 0 = raw, lumpy accretion; 1 = settled mirror */
  polish: number;
  /** gold ramp temperature, 0 platinum .. 0.5 amber .. 1 white-hot */
  temp: number;
  /** color morph: target hue and how far the body leans into it */
  tint: [number, number, number];
  tintAmount: number;
  /** upward flow speed multiplier (1 = resting flow) */
  flow: number;
  /** self-glow added to the mirror, for birth heat and hot sections */
  glow: number;
  /** column radius multiplier */
  radius: number;
  /** up to three local swells along the column (reveals, gates, flare) */
  swells: [Swell, Swell, Swell];
  /** overall presence, 0 hides the body */
  fade: number;
  /** Act 4 and 5 forms: sneaker, bottle, ring (relative blend) and panel */
  forms: [number, number, number, number];
  /** how far the products have grown out of the column, 0..1 */
  productGrow: number;
  /** how far the interface panel has grown out of the column, 0..1 */
  panelGrow: number;
};

const swell = (): Swell => ({ y: 0, amount: 0, width: 1 });

export const surface: SurfaceState = {
  weights: { column: 1, sphere: 0, ring: 0, panel: 0 },
  anchor: [0, 1.0, 0],
  birth: 0,
  polish: 0,
  temp: 0.42,
  tint: [1, 1, 1],
  tintAmount: 0,
  flow: 1,
  glow: 0,
  radius: 1,
  swells: [swell(), swell(), swell()],
  fade: 1,
  forms: [0, 0, 0, 0],
  productGrow: 0,
  panelGrow: 0,
};

/** Clear the swells; callers then set the ones they own this frame. */
export function resetSwells() {
  for (const s of surface.swells) s.amount = 0;
}
