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
// interface panel with its card, button, field and toggle), the Act 2 lenses
// on liquid tethers with the seal ring, the Act 3 vertebrae, collars and gate
// pools, and the Act 7 gathering crown. Later acts add
// their fields here and drive their weights from the altitude map. Nothing outside this module and its shader
// needs to know how a form is built.

export const FORMS = ["column", "sphere", "ring", "panel"] as const;
export type Form = (typeof FORMS)[number];

export type Swell = { y: number; amount: number; width: number };

/** A lens budded from the body: a disc held out on a liquid tether. */
export type Lobe = {
  /** world center; radius 0 means the lobe is absent */
  x: number;
  y: number;
  z: number;
  radius: number;
  /** temperature offset (negative cools toward platinum) */
  heat: number;
  /** self-glow added where the lobe is */
  glow: number;
};

/** A collar around the column: one rung of the vertebra ladder. */
export type Rung = { y: number; amount: number };

/** A gate pool: the column spreads into a flat reservoir at an engine gate. */
export type Gate = { y: number; amount: number };

/** The seal ring: a thin gold ring that travels from the chosen lens onto the column. */
export type SealRing = { x: number; y: number; radius: number; amount: number; tube: number };

export const MAX_RUNGS = 6;
export const MAX_GATES = 2;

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
  /** how far the active product has pulled away from the column, 0..1 */
  productDetach: number;
  /** active product: 0 shoe, 1 bottle, 2 ring */
  productIndex: number;
  /** how far the interface panel has grown out of the column, 0..1 */
  panelGrow: number;
  /** Act 2: the two lenses (founder, engineer) and their tether thickness */
  lobes: [Lobe, Lobe];
  tether: number;
  seal: SealRing;
  /** Act 3: periodic vertebra ridges along the column, 0..1 */
  vertebrae: number;
  /** Act 3: collars at the act altitudes (the ladder rungs) */
  rungs: Rung[];
  /** Act 3: pools at the engine gates */
  gates: Gate[];
  /** Act 7: the column gathers into the Forge's seed as the summit nears */
  approach: number;
  approachY: number;
  /** Acts 0 and 1: the beating gold thread on the axis, 0 = absent */
  thread: number;
  /** the heartbeat, 0..1 (the thread swells and glows with it, as does the mass) */
  beat: number;
  /** 0..1 where this beat's pulse has travelled up the thread */
  beatPhase: number;
  /** the carved form's own color: rgb and how far it leaves gold (shoe, screen) */
  formTint: [number, number, number, number];
  /** 1: the panel is the plain screen slab of the middle, 0: the carved Forge plate */
  screenMode: number;
  /** the screen slab's swell and glow at the wall, 0..1 */
  wall: number;
};

const lobe = (): Lobe => ({ x: 0, y: 0, z: 0, radius: 0, heat: 0, glow: 0 });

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
  productDetach: 0,
  productIndex: 0,
  panelGrow: 0,
  lobes: [lobe(), lobe()],
  tether: 0,
  seal: { x: 0, y: 0, radius: 0, amount: 0, tube: 1 },
  vertebrae: 0,
  rungs: Array.from({ length: MAX_RUNGS }, () => ({ y: 0, amount: 0 })),
  gates: Array.from({ length: MAX_GATES }, () => ({ y: 0, amount: 0 })),
  approach: 0,
  approachY: 0,
  thread: 0,
  beat: 0,
  beatPhase: 0,
  formTint: [1, 1, 1, 0],
  screenMode: 0,
  wall: 0,
};

/** Clear the swells; callers then set the ones they own this frame. */
export function resetSwells() {
  for (const s of surface.swells) s.amount = 0;
}
