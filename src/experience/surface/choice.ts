// Act 2 (Choice): the two lenses the column buds. Pure functions of the rite,
// so drive.ts (the body) and ChoiceLobes.tsx (picking, labels) agree exactly.
import { clamp, rite, smooth, type PathChoice } from "../rite";
import { boot } from "./boot";

export const LENSES: readonly { id: PathChoice; side: -1 | 1 }[] = [
  { id: "founder", side: -1 },
  { id: "engineer", side: 1 },
];

export const LENS = {
  /** how far the lens is held from the axis, world units */
  reach: 1.6,
  /** world height of the lens centers: the discs' original height */
  y: 0.9,
  z: 0.15,
  radius: 0.5,
} as const;

export type LensState = {
  x: number;
  y: number;
  z: number;
  radius: number;
  heat: number;
  glow: number;
  /** 0..1 how present and pickable the lens is */
  presence: number;
  /** 0..1 label opacity: only once the lens has cleared the column */
  label: number;
};

/** The lens geometry and heat for index 0 (founder) or 1 (engineer). */
export function lensState(i: 0 | 1): LensState {
  const lens = LENSES[i]!;
  // the lenses belong to the choice, and stay drawn after a path is picked
  // (through the phase change into the ascent) so they can finish pouring
  // back into the column instead of being cut at the hand-off
  const present = rite.phase === "choice" || rite.path !== null;
  const rev = present ? smooth(0, 1, rite.choiceReveal) : 0;
  const chosen = rite.path === lens.id;
  const other = rite.path !== null && !chosen;
  const flare = chosen ? rite.choiceFlare : 0;
  const plat = other ? smooth(0, 1, rite.choiceFlare) : 0;
  // once sealed, both lenses pour back into the column
  const absorb = rite.path ? smooth(0.35, 1, rite.sealLock) : 0;
  const bud = smooth(0.0, 0.85, rev);
  // scroll in the choice is not ignored: the reach breathes a little further
  // out with it, then settles back, without ever making the pick
  const lean = rite.path === null && rite.phase === "choice" ? Math.min(1, boot.vel / 3) : 0;
  const spread = bud * (1 - absorb) * (1 + 0.07 * lean);
  const bloom = rite.discBloom[i];
  const scale = (1 + bloom * 0.14) * (1 + flare * 0.1) * (1 - plat * 0.18);
  // the last of the lens melts away on a ramp, never a hard zero
  const melt = 1 - smooth(0.93, 1, absorb);
  const radius = LENS.radius * smooth(0.1, 0.7, rev) * (1 - absorb * 0.9) * scale * melt;
  return {
    x: lens.side * LENS.reach * spread,
    y: LENS.y,
    // a hovered lens leans toward the visitor
    z: LENS.z * spread + bloom * 0.25 * (1 - absorb),
    radius,
    heat: flare * 0.3 + bloom * 0.22 - plat * 0.55,
    glow: bloom * 0.45 + flare * 0.55,
    presence: clamp(rev * (1 - absorb)),
    label: smooth(0.6, 0.95, rev) * (1 - smooth(0.0, 0.5, absorb)),
  };
}
