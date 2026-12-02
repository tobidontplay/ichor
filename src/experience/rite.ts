// The mutable frame store: the organism's vital signs.
// Nothing here is React state. Hot paths read and write these fields directly.

import { ENGINES } from "./engines";
import { SHAFT_HEIGHT } from "./core/altitude";
import { goldAt, TIMING } from "./core/tokens";

export { SHAFT_HEIGHT };

export type Phase =
  "void" | "coalesce" | "choice" | "ascent" | "summit" | "offering" | "afterimage";

export type PathChoice = "founder" | "engineer";

export const LENS_LABEL: Record<PathChoice, string> = {
  founder: "FOUNDER",
  engineer: "ENGINEER",
};

export function selectPath(p: PathChoice) {
  if (rite.path) return;
  rite.path = p;
}

export type Threshold = {
  at: number;
  label: string;
  morph: "pool" | "lattice";
};

// The capability gates, derived from the engine defs so altitudes can never
// drift out of sync with the interiors themselves.
export const THRESHOLDS: Threshold[] = ENGINES.map((e) => ({
  at: e.altitude,
  label: e.name,
  morph: e.hasInterior ? "lattice" : "pool",
}));

/** the Forge hangs just above the shaft summit, at eye level for the crane */
export const FORGE_Y = SHAFT_HEIGHT + 2;

export type Rite = {
  t: number;
  dt: number;
  timeScale: number;
  phase: Phase;
  phaseT: number;
  reduced: boolean;
  // Act 1, all pure functions of the coalesce clock (see Director)
  /** 0..1 presence of the drifting dust */
  dust: number;
  /** 0..1 the dust gathering into the sphere */
  gather: number;
  /** 0..1 the sphere's restless churn before it flattens */
  churn: number;
  /** 0..1 the sphere flattening into the APOTHEOSIS slab */
  slab: number;
  /** per letter 0..1, how far each APOTHEOSIS letter has poured in */
  letters: number[];
  /** the random order the letters pour in, fixed per visit */
  letterOrder: number[] | null;
  /** 0..1 the slab melting into the droplets */
  shatter: number;
  /** 0..1 progress of the spiral and merge into the column */
  coalesce: number;
  /** 0..1 the column smoothing from accretion into a mirror */
  polish: number;
  /** system lines etched so far, 0..STRINGS.systemLines.length (fractional) */
  etch: number;
  /** 0..1 corner HUD presence */
  hudIn: number;
  /** 0..1 the boot as a whole; later acts gate on it */
  bootDone: number;
  // choice: the sealed lens
  path: PathChoice | null;
  hovered: number;
  choiceReveal: number;
  sealLock: number;
  choiceFlare: number;
  // per-disc analog bloom from pointer proximity, and the projected screen
  // positions of the two discs for the DOM labels to track
  discBloom: [number, number];
  // two discs, each a screen-space x and y for its tracking label
  discLabel: [number, number, number, number];
  discLabelOn: number;
  // ascent
  altitude: number;
  flow: number;
  temp: number;
  density: number;
  turbulence: number;
  nearSeal: number;
  nearIndex: number;
  membrane: number;
  insideEngine: number;
  // ascension: lock + plunge
  lock: number;
  plunge: number;
  plungeVel: number;
  engine: number;
  // summit
  spiral: number;
  offering: number;
  discHeat: number;
  flash: number;
  afterimage: number;
  // the projected center of the Forge accretion disk, for the brief sparks
  diskScreen: [number, number];
  // the forge: summit playground
  forge: number;
  forgeCycle: number;
  forgeUi: number;
  forgeSlice: number;
  forgeSpin: number;
  // input
  px: number;
  py: number;
  breath: number;
  quality: number;
};

export const rite: Rite = {
  t: 0,
  dt: 0,
  timeScale: 1,
  phase: "void",
  phaseT: 0,
  reduced: false,
  dust: 0,
  gather: 0,
  churn: 0,
  slab: 0,
  letters: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  letterOrder: null,
  shatter: 0,
  coalesce: 0,
  polish: 0,
  etch: 0,
  hudIn: 0,
  bootDone: 0,
  path: null,
  hovered: 0,
  choiceReveal: 0,
  sealLock: 0,
  choiceFlare: 0,
  discBloom: [0, 0],
  discLabel: [0, 0, 0, 0],
  discLabelOn: 0,
  altitude: 0,
  flow: 0,
  temp: 0,
  density: 0,
  turbulence: 0,
  nearSeal: 0,
  nearIndex: -1,
  membrane: 0,
  insideEngine: 0,
  lock: -1,
  plunge: 0,
  plungeVel: 0,
  engine: -1,
  spiral: 0,
  offering: 0,
  discHeat: 0,
  flash: 0,
  afterimage: 0,
  diskScreen: [0, 0],
  forge: 0,
  forgeCycle: 0,
  forgeUi: 0,
  forgeSlice: 0.5,
  forgeSpin: 0,
  px: 0,
  py: 0,
  breath: 0,
  quality: 1,
};

type Listener = (p: Phase) => void;
const listeners = new Set<Listener>();

export function onPhase(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setPhase(p: Phase) {
  if (rite.phase === p) return;
  rite.phase = p;
  rite.phaseT = 0;
  listeners.forEach((l) => l(p));
}

// Weighted helpers: nothing linear ever reaches the screen.
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const expo = (v: number, target: number, rate: number, dt: number) =>
  v + (target - v) * (1 - Math.exp(-rate * dt));

export function spring(
  value: number,
  velocity: number,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): [number, number] {
  const a = (target - value) * stiffness - velocity * damping;
  const v = velocity + a * dt;
  return [value + v * dt, v];
}

export function hurry() {
  // a click in the void begins Act 1 at once, at its full pace, so the slab is
  // always seen; a click during Act 1 quickens the rest of it
  if (rite.phase === "void") {
    rite.timeScale = 1;
    setPhase("coalesce");
    return;
  }
  if (rite.phase !== "coalesce") return;
  rite.timeScale = TIMING.quicken;
}

/** cold platinum-gold -> amber temple gold -> white-hot ichor (see core/tokens) */
export function goldRamp(temp: number): [number, number, number] {
  return goldAt(temp);
}
