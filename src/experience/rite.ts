// The mutable frame store: the organism's vital signs.
// Nothing here is React state. Hot paths read and write these fields directly.

import { ENGINES } from "./engines";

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

export const SHAFT_HEIGHT = 46;

/** the Forge hangs just above the shaft summit, at eye level for the crane */
export const FORGE_Y = SHAFT_HEIGHT + 2;

export type Rite = {
  t: number;
  dt: number;
  timeScale: number;
  phase: Phase;
  phaseT: number;
  reduced: boolean;
  // boot: coalescence
  coalesce: number;
  bootDone: number;
  // gather: the dust convergence and sphere growth, a slower sibling of
  // coalesce so the sphere reaches full size before it turns restless
  gather: number;
  // landing: wordmark slab, its shatter, and the droplets converging to vein
  wordmark: number;
  shatter: number;
  veinForm: number;
  // the letters of the wordmark pour in one by one, in a random order
  wordmarkOrder: number[] | null;
  wordmarkReveal: number[];
  wordmarkT: number;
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
  coalesce: 0,
  bootDone: 0,
  gather: 0,
  wordmark: 0,
  shatter: 0,
  veinForm: 0,
  wordmarkOrder: null,
  wordmarkReveal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  wordmarkT: 0,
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
  if (rite.phase !== "void" && rite.phase !== "coalesce") return;
  rite.timeScale = 3.4;
}

export function goldRamp(temp: number): [number, number, number] {
  // cold platinum-gold -> amber temple gold -> white-hot ichor
  const cool: [number, number, number] = [0.72, 0.6, 0.44];
  const mid: [number, number, number] = [1.0, 0.62, 0.19];
  const hot: [number, number, number] = [1.0, 0.93, 0.76];
  const t = clamp(temp);
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  if (t < 0.5) {
    const k = t / 0.5;
    return [mix(cool[0], mid[0], k), mix(cool[1], mid[1], k), mix(cool[2], mid[2], k)];
  }
  const k = (t - 0.5) / 0.5;
  return [mix(mid[0], hot[0], k), mix(mid[1], hot[1], k), mix(mid[2], hot[2], k)];
}
