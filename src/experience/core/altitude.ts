// The frozen scroll altitude map. One config every workstream reads.
//
// Acts 0 to 2 run on the phase clock before any scroll input exists, so they
// sit at altitude 0 and are ordered by `phase`. From Act 3 on, the visitor's
// scroll drives a normalized altitude 0..1 up the shaft (see engine.ts).

export type ActId =
  | "void"
  | "coalescence"
  | "choice"
  | "ascent"
  | "product"
  | "interface"
  | "radar"
  | "approach"
  | "forge"
  | "brief"
  | "afterimage";

export type Act = {
  index: number;
  id: ActId;
  title: string;
  /** "clock" acts run on phase time; "altitude" acts are placed by scroll */
  drive: "clock" | "altitude";
  /** normalized altitude where the act peaks (or starts, for clock acts) */
  at: number;
  /** half-width of the altitude band the act owns, 0 for clock acts */
  band: number;
};

/** The canonical heights. Everything else derives from these numbers. */
export const ALT = {
  ascentStart: 0.0,
  product: 0.3,
  ichorGate: 0.42,
  interface: 0.5,
  radar: 0.7,
  approach: 0.98,
} as const;

export const ACTS: readonly Act[] = [
  { index: 0, id: "void", title: "VOID", drive: "clock", at: 0, band: 0 },
  { index: 1, id: "coalescence", title: "COALESCENCE", drive: "clock", at: 0, band: 0 },
  { index: 2, id: "choice", title: "CHOICE", drive: "clock", at: 0, band: 0 },
  { index: 3, id: "ascent", title: "ASCENT", drive: "altitude", at: ALT.ascentStart, band: 0 },
  { index: 4, id: "product", title: "PRODUCT", drive: "altitude", at: ALT.product, band: 0.06 },
  {
    index: 5,
    id: "interface",
    title: "INTERFACE",
    drive: "altitude",
    at: ALT.interface,
    band: 0.06,
  },
  { index: 6, id: "radar", title: "RADAR", drive: "altitude", at: ALT.radar, band: 0.055 },
  { index: 7, id: "approach", title: "APPROACH", drive: "altitude", at: ALT.approach, band: 0.02 },
  { index: 8, id: "forge", title: "FORGE", drive: "clock", at: 1, band: 0 },
  { index: 9, id: "brief", title: "BRIEF", drive: "clock", at: 1, band: 0 },
  { index: 10, id: "afterimage", title: "AFTERIMAGE", drive: "clock", at: 1, band: 0 },
];

/**
 * Act 4 holds three products, each in its own altitude window around these
 * centers (sneaker, bottle, ring). The shaft dwells at each center so every
 * form stays on screen long enough to register.
 */
export const PRODUCT_FORMS = [0.285, 0.33, 0.375] as const;
/** half-width of each product's window; neighbours crossfade at the seams */
export const PRODUCT_FORM_BAND = 0.0225;

/** Shaft height in world units: altitude 1 sits this high above the base. */
export const SHAFT_HEIGHT = 46;

/** World y of a normalized altitude. */
export const altitudeToY = (a: number) => a * SHAFT_HEIGHT;

/** 0..1 presence of an altitude act at the given altitude (soft bell). */
export function actPresence(act: Act, altitude: number): number {
  if (act.drive !== "altitude" || act.band <= 0) return 0;
  const d = Math.abs(altitude - act.at) / act.band;
  return d >= 1 ? 0 : 1 - d * d * (3 - 2 * d);
}

export const actById = (id: ActId): Act => ACTS.find((a) => a.id === id)!;

/** The instrument's altitude scale: the summit reads this many meters. */
export const SUMMIT_METERS = 9840;

/** Meters shown by the HUD for a normalized altitude: the real climb, scaled. */
export const altitudeMeters = (a: number) => Math.round(Math.max(0, a) * SUMMIT_METERS);

export type RungId = "product" | "screen" | "wall" | "working" | "approach";

/**
 * The ladder rungs: one Ichor collar on the column at each beat of the
 * middle (see surface/middle.ts), in the order the visitor meets them. The
 * old ICHOR and TOMOGRAPHY RADAR gates are off the path, so none is a gate.
 */
export const RUNGS: readonly { id: RungId; at: number; gate: boolean }[] = [
  { id: "product", at: 0.255, gate: false },
  { id: "screen", at: 0.49, gate: false },
  { id: "wall", at: 0.585, gate: false },
  { id: "working", at: 0.71, gate: false },
  { id: "approach", at: ALT.approach, gate: false },
];
