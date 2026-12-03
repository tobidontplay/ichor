// Acts 0 and 1 on the visitor's scroll. The page opens on one thin gold
// thread that is already beating. Scroll feeds the coalescence clock: specks
// drift in and stick to the beating thread, the thread gathers into the mass,
// the name, then the shape. The clock follows scroll in both directions,
// while the heartbeat remains wall-time driven. There is no click to start or
// to skip.
import { clamp, rite, smooth } from "../rite";
import { TIMING } from "../core/tokens";

export const boot = {
  /** Act 1 phase time, in the same seconds coalesceAt has always used */
  clock: 0,
  /** act seconds per second, fed by scroll and bled by friction */
  vel: 0,
};

const B = TIMING.boot;

/** Feed one normalised scroll impulse (positive is "scroll down"). */
export function bootInput(d: number) {
  // In choice, forward scroll keeps the reach moving; reverse scroll rewinds
  // the birth so the visitor can always go back.
  if (rite.phase === "choice") {
    boot.vel = Math.max(-3, Math.min(3, boot.vel + d * B.gain * 0.5));
    return;
  }
  if (rite.phase !== "void" && rite.phase !== "coalesce") return;
  boot.vel = Math.max(-B.vmax, Math.min(B.vmax, boot.vel + d * B.gain));
}

/** the act-clock speed cap: the name gets a held beat however fast the scroll */
function cap(clock: number) {
  const h = B.nameHold;
  const inHold = smooth(h[0] - 0.3, h[0], clock) * (1 - smooth(h[1], h[1] + 0.3, clock));
  // the intro lines get a reading pace however fast the scroll
  const I = TIMING.intro;
  const inIntro = smooth(I.start - 0.4, I.start, clock);
  const c = B.vmax + (B.nameVmax - B.vmax) * inHold;
  return c + (I.vmax - c) * inIntro;
}

/** Advance the scroll-fed clock by dt seconds of wall time. */
export function stepBoot(dt: number) {
  const k = rite.reduced ? TIMING.reducedScale : 1;
  const capSpeed = cap(boot.clock / k) * k;
  boot.vel = Math.max(-capSpeed, Math.min(boot.vel, capSpeed));
  let v = boot.vel;
  // once the column has settled, the last of Act 1 (the system lines, the
  // HUD) runs on to the choice by itself, so the mass never stalls at the
  // edge of reaching outward
  if (boot.clock >= B.autoFrom * k && v >= 0) v = Math.max(v, 1);
  boot.clock = clamp(boot.clock + v * dt, 0, TIMING.intro.end * k);
  boot.vel *= Math.exp(-B.friction * dt);
}

/**
 * The heartbeat, 0..1, on wall time so it never restarts or freezes: a soft
 * lub and a smaller dub, then rest. It glows a little, eases, glows again.
 */
export function heartbeat(t: number) {
  const ph = (t / B.period) % 1;
  const g = (c: number, w: number) => {
    const x = (ph - c) / w;
    return Math.exp(-x * x);
  };
  return clamp(g(0.1, 0.085) + 0.55 * g(0.33, 0.095) + g(1.1, 0.085));
}

/** where the travelling pulse is along the thread this beat, 0..1 */
export const beatPhase = (t: number) => (t / B.period) % 1;
