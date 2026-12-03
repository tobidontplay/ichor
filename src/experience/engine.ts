// The ascension shaft: one virtual altitude, magnetic engine capture, and the
// plunge that carries the viewer inside an engine. Ported from the reference
// implementation and written against the local mutable rite store.
//
// Input arrives as normalised impulses (positive = ascend). At each engine
// altitude the vertical axis locks and forward input drives the Z axis instead,
// plunging the viewer inside the engine volume. Backward input or Escape
// releases the lock and hands vertical velocity back gently.

import { clamp, rite, setPhase } from "./rite";
import { ENGINES, SUMMIT_START } from "./engines";
import { MID_DWELLS } from "./surface/middle";
import { track as sendAnalytics } from "../lib/analytics";
import { bootInput } from "./surface/boot";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Analytics seam, delegated to the site's single collector. */
export function track(event: string, data: Record<string, unknown> = {}) {
  sendAnalytics(event, data as Record<string, string | number | boolean>);
}

export const shaft = {
  /** eased altitude, 0 bedrock .. 1 zenith */
  altitude: 0,
  /** input target altitude */
  target: 0,
  /** altitude units per second, decays with friction */
  velocity: 0,
  /** eased plunge depth into the locked engine, 0 .. 1 */
  plunge: 0,
  plungeTarget: 0,
  /** plunge units per second */
  plungeVel: 0,
  /** engine index the vertical axis is locked to, or -1 */
  lock: -1,
  /** engine index that currently has any plunge depth, or -1 */
  inside: -1,
  /** forward overshoot accumulated while fully inside */
  push: 0,
  /** engine index released this pass, ignored until we clear its altitude */
  skip: -1,
  /** raw input energy, for atmospheric turbulence */
  energy: 0,
  /** honours prefers-reduced-motion: shorter travel, no parallax */
  reduced: false,
};

/** fixed integration step, keeps motion identical at 60 / 90 / 120 Hz */
const H = 1 / 120;
/** exponential friction on scroll velocity, per second */
const FRICTION = 5.2;
/** impulse to velocity gain */
const GAIN = 4.4;
const VMAX = 2.1;
/** altitude band around an engine where velocity is damped, docking rather than slamming */
const CAPTURE = 0.062;
/** soft holds at each product and at the interface: bleed speed so every
 *  form and its copy register as the camera passes, without locking the axis.
 *  One wheel notch travels about a third as far through a hold as in open
 *  shaft, so each product takes several notches to pass. */
const REVEAL_HOLDS = MID_DWELLS;
const REVEAL_BAND = 0.03;
const REVEAL_DWELL = 4.2;

let acc = 0;

function release(dir: number) {
  const i = shaft.lock;
  if (i < 0) return;
  const a = ENGINES[i]!.altitude;
  shaft.lock = -1;
  shaft.skip = i;
  shaft.plungeTarget = 0;
  shaft.plungeVel = 0;
  shaft.push = 0;
  shaft.target = clamp01(a + dir * 0.02);
  // hand velocity back gently instead of teleporting past the threshold
  shaft.velocity = dir * 0.32;
}

/** Feed one normalised input impulse. Positive means "scroll down" / ascend. */
export function input(d: number) {
  const phase = rite.phase;
  if (phase === "offering" || phase === "afterimage") {
    if (d < 0) {
      rite.offering = 0;
      rite.afterimage = 0;
      rite.flash = 0;
      setPhase("summit");
    } else return;
  }
  // Acts 0 and 1: the same scroll gathers the thread into the body
  if (phase === "void" || phase === "coalesce" || phase === "choice") {
    bootInput(d);
    return;
  }
  if (phase !== "ascent" && phase !== "summit") return;
  shaft.energy = Math.min(1, shaft.energy + Math.abs(d) * 6);

  if (shaft.lock >= 0) {
    if (d > 0) {
      if (shaft.plungeTarget < 0.999) {
        shaft.plungeVel = Math.max(-3.2, Math.min(3.2, shaft.plungeVel + d * 9));
        shaft.push = 0;
      } else {
        shaft.push += d;
        if (shaft.push > 0.5) release(1);
      }
    } else {
      shaft.push = 0;
      shaft.plungeVel = Math.max(-3.6, Math.min(3.6, shaft.plungeVel + d * 12));
    }
    return;
  }

  shaft.velocity = Math.max(-VMAX, Math.min(VMAX, shaft.velocity + d * GAIN));
}

/** Jump straight to an altitude (used by the HUD ladder click to seek). */
export function seek(altitude: number) {
  shaft.lock = -1;
  shaft.plungeTarget = 0;
  shaft.plungeVel = 0;
  shaft.push = 0;
  shaft.skip = -1;
  shaft.velocity = 0;
  shaft.target = clamp01(altitude);
}

/** Force entry into an engine interior from the outside. ICHOR has no
 *  interior: requesting it hands the visitor through its gate instead. */
export function enter(i: number) {
  const def = ENGINES[i];
  if (!def) return;
  track("engine_enter", { engine: i, name: def.name });
  if (!def.hasInterior) {
    seek(Math.min(1, def.altitude + 0.04));
    return;
  }
  shaft.target = def.altitude;
  shaft.lock = i;
  shaft.skip = -1;
  shaft.push = 0;
  shaft.velocity = 0;
  shaft.plungeVel = 0;
  shaft.plungeTarget = 1;
}

/** Leave the current interior at once and carry on through the rite:
 *  dir -1 retracts and rises back toward Act 0, dir +1 pushes on past it.
 *  Used by a wheel in the frame around the radar view. */
export function leaveEngine(dir: 1 | -1) {
  const phase = rite.phase;
  if (phase !== "ascent" && phase !== "summit") return;
  release(dir);
}

/** Release the current engine without handing back vertical travel. */
export function exitEngine() {
  if (shaft.lock >= 0) {
    shaft.plungeTarget = 0;
    // Escape must behave like a reverse scroll, not leave the visitor waiting
    // on a zero-velocity retract at low frame rates.
    shaft.plungeVel = -2.4;
    shaft.push = 0;
  }
}

/** One fixed substep of the input integrator. */
function substep() {
  // A phase transition must never leave the vertical axis trapped in an
  // interior lock after reverse scrolling or a route-level remount.
  if (shaft.lock >= 0 && rite.phase !== "ascent" && rite.phase !== "summit") {
    release(-1);
    return;
  }
  if (shaft.lock >= 0) {
    shaft.plungeVel *= Math.pow(0.5, H * 7.5);
    const next = clamp01(shaft.plungeTarget + shaft.plungeVel * H);
    if (next !== shaft.plungeTarget + shaft.plungeVel * H) shaft.plungeVel *= 0.3;
    const retracting = shaft.plungeVel < 0;
    shaft.plungeTarget = next;
    if (retracting && shaft.plungeTarget <= 0.0008 && shaft.plunge < 0.02) release(-1);
    return;
  }

  shaft.velocity *= Math.pow(0.5, H * FRICTION);

  // magnetic capture: bleed speed off inside the approach band of an interior
  for (let i = 0; i < ENGINES.length; i++) {
    if (i === shaft.skip || !ENGINES[i]!.hasInterior || !ENGINES[i]!.onPath) continue;
    const dist = Math.abs(shaft.target - ENGINES[i]!.altitude);
    if (dist < CAPTURE) {
      const k = 1 - dist / CAPTURE;
      shaft.velocity *= Math.pow(0.5, H * 5.5 * k);
      break;
    }
  }

  // reveal holds: soft dwell for the in-shaft morphs and their copy
  for (const r of REVEAL_HOLDS) {
    const dist = Math.abs(shaft.target - r);
    if (dist < REVEAL_BAND) {
      const k = 1 - dist / REVEAL_BAND;
      shaft.velocity *= Math.pow(0.5, H * REVEAL_DWELL * k);
    }
  }

  if (Math.abs(shaft.velocity) < 0.0008) {
    shaft.velocity = 0;
    return;
  }

  const from = shaft.target;
  const next = clamp01(from + shaft.velocity * H);
  shaft.target = next;
  if (next === 0 || next === 1) shaft.velocity = 0;

  for (let i = 0; i < ENGINES.length; i++) {
    if (i === shaft.skip || !ENGINES[i]!.hasInterior || !ENGINES[i]!.onPath) continue;
    const a = ENGINES[i]!.altitude;
    const crossed = (from - a) * (next - a) <= 0 && Math.abs(from - a) > 0.0000001;
    if (crossed) {
      shaft.target = a;
      shaft.velocity = 0;
      shaft.lock = i;
      shaft.plungeTarget = 0;
      shaft.plungeVel = 0;
      shaft.push = 0;
      return;
    }
  }
}

/** Critically damped follow, frame rate independent. */
function damp(current: number, goal: number, rate: number, dt: number) {
  return goal + (current - goal) * Math.exp(-rate * dt);
}

/** Integrate the shaft one frame and mirror the eased values into rite. */
export function stepShaft(dt: number) {
  acc = Math.min(acc + dt, 0.1);
  while (acc >= H) {
    substep();
    acc -= H;
  }

  const aRate = shaft.reduced ? 14 : 6.2;
  shaft.altitude = damp(shaft.altitude, shaft.target, aRate, dt);
  if (Math.abs(shaft.target - shaft.altitude) < 0.00012) shaft.altitude = shaft.target;

  const pRate = shaft.reduced ? 14 : shaft.plungeTarget > shaft.plunge ? 4.6 : 5.6;
  shaft.plunge = damp(shaft.plunge, shaft.plungeTarget, pRate, dt);
  if (Math.abs(shaft.plungeTarget - shaft.plunge) < 0.0005) shaft.plunge = shaft.plungeTarget;

  shaft.energy = Math.max(0, shaft.energy - dt * 1.8);
  shaft.inside = shaft.plunge > 0.002 ? (shaft.lock >= 0 ? shaft.lock : shaft.inside) : -1;

  if (shaft.skip >= 0) {
    const a = ENGINES[shaft.skip]!.altitude;
    if (Math.abs(shaft.altitude - a) > 0.038) shaft.skip = -1;
  }

  // mirror into the rite store so every reader sees the same eased values
  rite.altitude = shaft.altitude;
  rite.plunge = shaft.plunge;
  rite.plungeVel = shaft.plungeVel;
  rite.lock = shaft.lock;
  rite.engine = shaft.inside;
  rite.insideEngine = shaft.plunge > 0.55 ? 1 : 0;
}

/** Reset for a fresh rite. */
export function resetShaft() {
  shaft.altitude = 0;
  shaft.target = 0;
  shaft.velocity = 0;
  shaft.plunge = 0;
  shaft.plungeTarget = 0;
  shaft.plungeVel = 0;
  shaft.lock = -1;
  shaft.inside = -1;
  shaft.push = 0;
  shaft.skip = -1;
  shaft.energy = 0;
  acc = 0;
  rite.altitude = 0;
  rite.plunge = 0;
  rite.plungeVel = 0;
  rite.lock = -1;
  rite.engine = -1;
  rite.insideEngine = 0;
}

export { SUMMIT_START };
