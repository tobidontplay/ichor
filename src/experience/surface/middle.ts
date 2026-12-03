// The middle of the climb, placed in the plan card's visit order. Every beat
// is a pure function of altitude, shared by the body (drive.ts and the
// surface shader), the crane (Director), the shaft holds (engine.ts) and the
// DOM layer (ui/Middle.tsx), so the material, the camera and the words agree.
//
//  4  the shoe takes shape, slowly            quiet build
//  5  gold to brown to black on the same shoe  quiet payoff (first color)
//  6  a messy sheet sits beside the material  quiet build
//  7  the material takes the sheet in, then    loud
//     pours the screen from the same edge
//  8  the finished screen just sits           quiet
//  9  the wall: the brand is not gold          the loudest beat
// 10  it adapted; now what can it do?         quiet, short
// 11  the screen works                         payoff of that quiet
import { clamp, rite, smooth } from "../rite";

/** the altitude windows of each beat (normalised shaft altitude) */
export const MID = {
  shoe: [0.07, 0.19] as const,
  color: [0.2, 0.31] as const,
  shoeOut: [0.33, 0.37] as const,
  mess: [0.37, 0.41] as const,
  /** the sheet is taken in: a faint cut of its grid, a gold front across
   *  it from the column's side, its readable values carried into the body */
  swallow: [0.425, 0.458] as const,
  /** the slab leaves the column's flank with a faint cut of the screen */
  cut: [0.452, 0.463] as const,
  /** the pour: a soft front from the joined edge fills the screen, the
   *  carried values settling into their rows behind it */
  clean: [0.463, 0.488] as const,
  wallHit: [0.545, 0.57] as const,
  wallFlow: [0.56, 0.61] as const,
  work: [0.645, 0.685] as const,
  screenOut: [0.8, 0.86] as const,
} as const;

/** the shaft dwells softly at each beat so it registers at any scroll speed */
export const MID_DWELLS: readonly number[] = [
  // 0.045 and 0.915 are the quiet windows of the first and last morph etch
  0.045, 0.14, 0.255, 0.42, 0.49, 0.585, 0.63, 0.71, 0.915,
];

/**
 * The three morph-reveal etches (copy in strings.ts, `morph`): two lines each,
 * the second a beat after the first, held, then given way. Altitudes are the
 * start of the first line, the gap to the second, the length of a line's etch
 * and the window it gives way in. The first is the quiet before the shoe, the
 * second sits on the sheet's dwell and gives way during the pour, the third is
 * on the approach and is gone before the summit switches appear.
 */
export const ETCH = [
  { start: 0.022, gap: 0.008, dur: 0.012, out: [0.056, 0.08] as const },
  { start: 0.404, gap: 0.008, dur: 0.01, out: [0.462, 0.484] as const },
  { start: 0.872, gap: 0.01, dur: 0.014, out: [0.952, 0.974] as const },
] as const;

const on = (w: readonly [number, number], a: number) => smooth(w[0], w[1], a);
/** linear progress through a window, for the fronts that cross the sheet and
 *  the screen at the visitor's own pace */
const run = (w: readonly [number, number], a: number) => clamp((a - w[0]) / (w[1] - w[0]));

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
  const k = climbing ? 1 : 0;
  const shoe = on(MID.shoe, a) * (1 - on(MID.shoeOut, a)) * k;
  // the auto leather walk: gold, then brown, then black
  const colorAuto = smooth(0.2, 0.255, a) + smooth(0.255, 0.31, a);
  const mess = on(MID.mess, a) * k;
  const swallow = run(MID.swallow, a) * k;
  const cut = on(MID.cut, a) * k;
  const clean = run(MID.clean, a) * k;
  const out = on(MID.screenOut, a);
  // the slab out of the body: it leaves the flank with the screen's faint
  // cut and stays out, one object, until it eases back at screenOut
  const screen = cut * (1 - out);
  const wallHit = on(MID.wallHit, a) * k;
  const wallFlow = on(MID.wallFlow, a) * k;
  // the loud part of the wall: it rises as the limit is hit and eases once
  // the material has adapted
  const wallLoud = wallHit * (1 - smooth(0.6, 0.64, a));
  const work = on(MID.work, a) * k * (1 - out);
  return {
    shoe,
    /** the product page grows a little behind the shoe */
    card: smooth(0.1, 0.2, a) * (1 - on(MID.shoeOut, a)) * k,
    colorAuto,
    /** the sheet is there until its last column has been taken */
    mess: mess * (1 - smooth(0.6, 0.66, swallow)),
    /** linear 0..1 through the swallow (Middle runs the front on it) */
    swallow,
    /** the screen's faint cut, 0..1 */
    cut,
    /** linear 0..1 through the pour (Middle runs the front on it) */
    clean,
    screen,
    /** the crane's hold on the sheet and then the screen: one object from
     *  the sheet's arrival until the screen eases back */
    frame: mess * (1 - out),
    wallHit,
    wallFlow,
    wallLoud,
    /** the quiet after the wall: "now what can it do?" */
    after: smooth(0.615, 0.635, a) * (1 - work) * k * (1 - out),
    work,
    out,
  };
}

/** Where each morph etch's two lines are at an altitude: per etch, the
 *  progress 0..1 of line one and line two, and how far it has given way. */
export function etchAt(a: number): { p: [number, number]; leave: number }[] {
  const climbing = rite.phase === "ascent" || rite.phase === "summit";
  return ETCH.map((e) => ({
    p: [0, 1].map((i) => (climbing ? clamp((a - e.start - i * e.gap) / e.dur) : 0)) as [
      number,
      number,
    ],
    leave: 1 - on(e.out, a),
  }));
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
