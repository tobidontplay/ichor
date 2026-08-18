/**
 * Shared engine state. The HUD mutates `targets` directly; the render loop
 * spring-damps live values toward them. Keeping this outside React avoids
 * re-rendering the scene graph on every slider tick.
 */

export type LensId = "allocator" | "freight" | "matcher";

export interface FieldTargets {
  wave: number;
  spike: number;
  flow: number;
  fission: number;
  terrain: number;
  turbulence: number;
  freeze: number;
  magnet: number;
  load: number;
  accent: number;
}

export const NEUTRAL: FieldTargets = {
  wave: 0.24,
  spike: 0.18,
  flow: 0.32,
  fission: 0,
  terrain: 0,
  turbulence: 0,
  freeze: 0,
  magnet: 0,
  load: 0.5,
  accent: 0,
};

export const LENS_FIELD: Record<LensId, Partial<FieldTargets>> = {
  allocator: { wave: 0.16, spike: 0.1, flow: 0.4, fission: 1, terrain: 0, freeze: 0, accent: 0.35 },
  freight: { wave: 0.2, spike: 0.06, flow: 0.22, fission: 0, terrain: 1, freeze: 0, accent: 0.2 },
  matcher: { wave: 0.3, spike: 0.34, flow: 0.7, fission: 0, terrain: 0, freeze: 0, accent: 0.6 },
};

export interface LensMeta {
  id: LensId;
  index: string;
  name: string;
  domain: string;
  readout: string;
  value: string;
}

export const LENSES: LensMeta[] = [
  {
    id: "allocator",
    index: "01",
    name: "CLOUD ALLOCATOR",
    domain: "ELASTIC CAPACITY",
    readout: "CLUSTER_HEALTH",
    value: "99.999%",
  },
  {
    id: "freight",
    index: "02",
    name: "FREIGHT COMMAND",
    domain: "GLOBAL LOGISTICS",
    readout: "OPTIMIZATION",
    value: "COMPLETE",
  },
  {
    id: "matcher",
    index: "03",
    name: "ORDER MATCHER",
    domain: "LOW LATENCY EXECUTION",
    readout: "MATCH_LATENCY",
    value: "0.38ms",
  },
];

/** Live mutable field, written by the HUD and read inside the render loop. */
export const targets: FieldTargets = { ...NEUTRAL };
export const pointer = { x: 0, y: 0, pressure: 0 };

export function setLens(id: LensId) {
  Object.assign(targets, NEUTRAL, LENS_FIELD[id]);
}

export function set<K extends keyof FieldTargets>(key: K, value: number) {
  targets[key] = value;
}

/** Critically damped spring step. Motion with mass, never a linear lerp. */
export function spring(
  current: number,
  target: number,
  velocity: number,
  dt: number,
  stiffness = 90,
  damping = 14,
) {
  const accel = (target - current) * stiffness - velocity * damping;
  const v = velocity + accel * dt;
  return { value: current + v * dt, velocity: v };
}

/** Deterministic pseudo random so mock data never jitters between renders. */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const NODE_NAMES = ["EU-WEST-1A", "US-EAST-2C", "AP-SOUTH-1B", "SA-EAST-3A"];

export const LANES = [
  { code: "SHA / RTM", base: 26.4 },
  { code: "SIN / LAX", base: 18.1 },
  { code: "JEB / HAM", base: 21.7 },
  { code: "BUS / OAK", base: 14.9 },
  { code: "ANR / NYC", base: 9.3 },
];
