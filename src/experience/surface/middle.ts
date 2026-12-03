// The middle of the climb, placed in the plan card's visit order. Every beat
// is a pure function of altitude, shared by the body (drive.ts and the
// surface shader), the crane (Director), the shaft holds (engine.ts) and the
// DOM layer (ui/Middle.tsx), so the material, the camera and the words agree.
//
//  4  the shoe takes shape, slowly            quiet build
//  5  gold to brown to black on the same shoe  quiet payoff (first color)
//  6  a messy sheet sits beside the material  quiet build
//  7  the material swallows it, pours a screen loud
//  8  the clean screen just sits              quiet
//  9  the wall: the brand is not gold          the loudest beat
// 10  it adapted; now what can it do?         quiet, short
// 11  the screen works                         payoff of that quiet
import { clamp, rite, smooth } from "../rite";

/** the altitude windows of each beat (normalised shaft altitude) */
export const MID = {
  shoe: [0.085, 0.151] as const,
  color: [0.107, 0.165] as const,
  /** beat two: the grown form leaves the column and stands clear in open space */
  detach: [0.107, 0.151] as const,
  shoeOut: [0.151, 0.165] as const,
  bottle: [0.18, 0.246] as const,
  bottleDetach: [0.202, 0.246] as const,
  bottleOut: [0.246, 0.26] as const,
  ring: [0.275, 0.341] as const,
  ringDetach: [0.297, 0.341] as const,
  ringOut: [0.341, 0.355] as const,
  mess: [0.37, 0.41] as const,
  swallow: [0.435, 0.485] as const,
  cut: [0.45, 0.47] as const,
  clean: [0.47, 0.51] as const,
  wallHit: [0.545, 0.57] as const,
  wallFlow: [0.56, 0.61] as const,
  work: [0.645, 0.685] as const,
  screenOut: [0.8, 0.86] as const,
} as const;

/** the shaft dwells softly at each beat so it registers at any scroll speed.
 *  The first hold is in the leather walk (color 0.2-0.31) so a leather variant
 *  is visible at the product moment; 0.14 sat before any tint. */
export const MID_DWELLS: readonly number[] = [
  0.05, 0.107, 0.135, 0.202, 0.23, 0.297, 0.325, 0.42, 0.49, 0.585, 0.63, 0.71,
];

export const PRODUCTS = [
  { id: "shoe", attach: MID.shoe, detach: MID.detach, exit: MID.shoeOut },
  { id: "bottle", attach: MID.bottle, detach: MID.bottleDetach, exit: MID.bottleOut },
  { id: "ring", attach: MID.ring, detach: MID.ringDetach, exit: MID.ringOut },
] as const;

const on = (w: readonly [number, number], a: number) => smooth(w[0], w[1], a);

/** The leather the shoe can turn: 0 gold, 1 brown, 2 black (linear rgb). */
export const LEATHER: readonly [number, number, number][] = [
  [1, 1, 1],
  [0.26, 0.12, 0.05],
  [0.028, 0.025, 0.024],
];

/** The brands the wall can ask for; the visitor can nudge between them. */
export const BRANDS = [
  { id: "cobalt", css: "#3f68f2", lin: [0.05, 0.14, 0.88] as const },
  { id: "emerald", css: "#1fae7a", lin: [0.013, 0.42, 0.19] as const },
  { id: "crimson", css: "#e0465c", lin: [0.75, 0.06, 0.1] as const },
] as const;

const PRODUCT_PALETTES = [
  LEATHER,
  [
    [1, 1, 1],
    [0.05, 0.14, 0.88],
    [0.013, 0.42, 0.19],
  ],
  [
    [1, 1, 1],
    [0.75, 0.06, 0.1],
    [0.72, 0.76, 0.82],
  ],
] as const;

/** The live middle: eased picks and the projected screen rect. */
export const mid = {
  /** the leather the visitor picked, or null to let the climb choose */
  pick: null as null | 0 | 1 | 2,
  /** eased leather position 0..2 */
  leather: 0,
  /** which brand the wall asks for (the visitor can nudge it) */
  brand: 0,
  /** eased brand color, linear rgb */
  brandLin: [0.05, 0.14, 0.88] as [number, number, number],
  /** a brief re-flow pulse when the visitor nudges the brand, 0..1 */
  nudge: 0,
  /** the screen slab projected to CSS pixels (written by the surface) */
  rect: { x: 0, y: 0, w: 0, h: 0 },
};

export type MidState = ReturnType<typeof midAt>;

/** All the beats at one altitude. Everything is 0..1. */
export function midAt(a: number) {
  const climbing = rite.phase === "ascent" || rite.phase === "summit";
  // Once an engine captures the shaft, the engine owns the frame. This keeps
  // the interface/project act from showing beneath Mercury, Radar, or Vault.
  const k = climbing && rite.lock < 0 ? 1 : 0;
  const shoe = on(MID.shoe, a) * (1 - on(MID.shoeOut, a)) * k;
  const bottle = on(MID.bottle, a) * (1 - on(MID.bottleOut, a)) * k;
  const ring = on(MID.ring, a) * (1 - on(MID.ringOut, a)) * k;
  const productIndex = a < MID.bottle[0] ? 0 : a < MID.ring[0] ? 1 : 2;
  const productPresence = [shoe, bottle, ring][productIndex]!;
  const productDetach =
    [on(MID.detach, a), on(MID.bottleDetach, a), on(MID.ringDetach, a)][productIndex]! * k;
  const productColor =
    productIndex === 0
      ? smooth(MID.detach[0], MID.detach[1], a) + smooth(MID.detach[1], MID.shoeOut[0], a)
      : smooth(PRODUCTS[productIndex]!.detach[0], PRODUCTS[productIndex]!.exit[0], a) * 2;
  // the auto leather walk: gold, then brown, then black
  const colorAuto = smooth(0.2, 0.255, a) + smooth(0.255, 0.31, a);
  const mess = on(MID.mess, a) * k;
  const swallow = on(MID.swallow, a) * k;
  const clean = on(MID.clean, a) * k;
  const cut = on(MID.cut, a) * k;
  const out = on(MID.screenOut, a);
  const screen = swallow * (1 - out);
  const wallHit = on(MID.wallHit, a) * k;
  const wallFlow = on(MID.wallFlow, a) * k;
  // the loud part of the wall: it rises as the limit is hit and eases once
  // the material has adapted
  const wallLoud = wallHit * (1 - smooth(0.6, 0.64, a));
  const work = on(MID.work, a) * k * (1 - out);
  const frame = Math.max(mess, cut);
  const wallCopy = Math.max(wallHit * (1 - work), smooth(0.615, 0.635, a) * (1 - work) * k);
  return {
    shoe,
    /** the product page grows a little behind the shoe */
    card: Math.max(smooth(0.02, 0.044, a), productPresence) * (1 - on(MID.ringOut, a)) * k,
    /** 0 while the form is joined to the column, 1 once it stands clear */
    detach: on(MID.detach, a) * k,
    productIndex,
    productPresence,
    productDetach,
    productColor,
    colorAuto,
    mess: mess * (1 - smooth(0.0, 1.0, swallow)),
    swallow,
    cut,
    clean: clean * (1 - out),
    screen,
    frame,
    wallHit,
    wallFlow,
    wallLoud,
    /** the quiet after the wall: "now what can it do?" */
    after: smooth(0.615, 0.635, a) * (1 - work) * k * (1 - out),
    wallCopy,
    work,
    out,
  };
}

/** Ease the picks once per frame. */
export function stepMiddle(dt: number) {
  const s = midAt(rite.altitude);
  const want = mid.pick ?? s.colorAuto;
  mid.leather += (want - mid.leather) * (1 - Math.exp(-2.6 * dt));
  const b = BRANDS[mid.brand]!.lin;
  const kb = 1 - Math.exp(-2.2 * dt);
  for (let i = 0; i < 3; i++) mid.brandLin[i]! += (b[i]! - mid.brandLin[i]!) * kb;
  mid.nudge = Math.max(0, mid.nudge - dt * 0.9);
}

/** Nudge the brand the wall asks for; the screen re-flows to it. */
export function nudgeBrand(i: number) {
  if (i === mid.brand) return;
  mid.brand = clamp(i, 0, BRANDS.length - 1);
  mid.nudge = 1;
}

/** the leather tint for the eased leather position: rgb, and how far the
 *  gold has given way to it */
export function leatherTint(l: number): [number, number, number, number] {
  const brown = LEATHER[1]!;
  const black = LEATHER[2]!;
  if (l <= 1) return [brown[0], brown[1], brown[2], clamp(l)];
  const f = clamp(l - 1);
  return [
    brown[0] + (black[0] - brown[0]) * f,
    brown[1] + (black[1] - brown[1]) * f,
    brown[2] + (black[2] - brown[2]) * f,
    1,
  ];
}

/** Scroll-driven palette for each product. Stop 0 is gold; later stops are
 * deliberately reused from the wall palette rather than invented selectors. */
export function productTint(index: number, walk: number): [number, number, number, number] {
  const palette = PRODUCT_PALETTES[Math.max(0, Math.min(2, index))]!;
  const t = clamp(walk, 0, 2);
  const stop = Math.min(1, Math.floor(t));
  const f = t - stop;
  const a = palette[stop] ?? palette[0]!;
  const b = palette[stop + 1] ?? a;
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, clamp(t)];
}
