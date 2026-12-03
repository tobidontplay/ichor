import { beforeEach, describe, expect, test } from "bun:test";
import {
  enter,
  exitEngine,
  input,
  leaveEngine,
  resetShaft,
  seek,
  shaft,
  stepShaft,
} from "../src/experience/engine";
import { ENGINES } from "../src/experience/engines";
import { rite } from "../src/experience/rite";
import { boot } from "../src/experience/surface/boot";
import { MID_DWELLS } from "../src/experience/surface/middle";
import { resetExperience } from "./reset";

const frames = (n: number, dt = 1 / 60) => {
  for (let i = 0; i < n; i++) stepShaft(dt);
};

const travelFrom = (start: number, impulse: number, n = 45) => {
  resetExperience();
  rite.phase = "ascent";
  shaft.target = start;
  shaft.altitude = start;
  rite.altitude = start;
  input(impulse);
  frames(n);
  return shaft.target - start;
};

describe("shaft integrator and engine integration", () => {
  beforeEach(() => resetExperience());

  test("resetShaft returns the shaft and the mirrored rite fields to bedrock", () => {
    shaft.altitude = 0.4;
    shaft.target = 0.4;
    shaft.velocity = 1;
    shaft.lock = 1;
    shaft.plunge = 0.5;
    rite.phase = "ascent";
    resetShaft();
    expect(shaft.altitude).toBe(0);
    expect(shaft.target).toBe(0);
    expect(shaft.velocity).toBe(0);
    expect(shaft.lock).toBe(-1);
    expect(shaft.plunge).toBe(0);
    expect(rite.altitude).toBe(0);
    expect(rite.lock).toBe(-1);
    expect(rite.engine).toBe(-1);
    expect(rite.insideEngine).toBe(0);
  });

  test("input in void and coalesce feeds the boot clock, not shaft velocity", () => {
    rite.phase = "void";
    input(0.4);
    expect(shaft.velocity).toBe(0);
    expect(boot.vel).toBeGreaterThan(0);
    const gathered = boot.vel;
    resetExperience();
    rite.phase = "coalesce";
    input(0.4);
    expect(shaft.velocity).toBe(0);
    expect(boot.vel).toBeCloseTo(gathered, 8);
  });

  test("input in an unpicked choice leans the boot velocity and still leaves the shaft still", () => {
    rite.phase = "choice";
    input(0.4);
    expect(shaft.velocity).toBe(0);
    expect(boot.vel).toBeGreaterThan(0);
  });

  test("input is ignored once the climb has left ascent and summit", () => {
    rite.phase = "offering";
    input(0.5);
    expect(shaft.velocity).toBe(0);
    expect(boot.vel).toBe(0);
  });

  test("ascent input builds velocity and stepShaft eases altitude toward the target", () => {
    rite.phase = "ascent";
    input(0.3);
    expect(shaft.velocity).toBeGreaterThan(0);
    frames(60);
    expect(shaft.target).toBeGreaterThan(0);
    expect(shaft.altitude).toBeGreaterThan(0);
    expect(rite.altitude).toBe(shaft.altitude);
    expect(shaft.altitude).toBeLessThanOrEqual(shaft.target + 1e-9);
  });

  test("negative input descends, and the shaft clamps at 0 and 1", () => {
    rite.phase = "ascent";
    seek(0);
    input(-1);
    frames(30);
    expect(shaft.target).toBe(0);
    expect(shaft.velocity).toBe(0);

    seek(1);
    shaft.altitude = 1;
    rite.altitude = 1;
    input(1);
    frames(30);
    expect(shaft.target).toBe(1);
    expect(shaft.velocity).toBe(0);
  });

  test("seek jumps the target, clears a lock, and drops velocity", () => {
    rite.phase = "ascent";
    shaft.lock = 1;
    shaft.plunge = 0.4;
    shaft.plungeTarget = 0.4;
    shaft.velocity = 1;
    seek(0.5);
    expect(shaft.lock).toBe(-1);
    expect(shaft.target).toBe(0.5);
    expect(shaft.velocity).toBe(0);
    expect(shaft.skip).toBe(-1);
    expect(shaft.plungeTarget).toBe(0);
  });

  test("enter on an engine with no interior hands the visitor through the gate", () => {
    rite.phase = "ascent";
    const ichor = ENGINES[0]!;
    expect(ichor.hasInterior).toBe(false);
    enter(0);
    expect(shaft.lock).toBe(-1);
    expect(shaft.target).toBeCloseTo(Math.min(1, ichor.altitude + 0.04), 10);
  });

  test("enter on an interior locks the shaft and aims the plunge at 1", () => {
    rite.phase = "ascent";
    const radar = ENGINES[1]!;
    expect(radar.hasInterior).toBe(true);
    enter(1);
    expect(shaft.lock).toBe(1);
    expect(shaft.target).toBe(radar.altitude);
    expect(shaft.plungeTarget).toBe(1);
    expect(shaft.velocity).toBe(0);
    frames(90);
    expect(shaft.plunge).toBeGreaterThan(0.8);
    expect(rite.lock).toBe(1);
    expect(rite.plunge).toBe(shaft.plunge);
    expect(rite.insideEngine).toBe(1);
  });

  test("enter with a missing index is a no-op", () => {
    rite.phase = "ascent";
    enter(-1);
    enter(99);
    expect(shaft.lock).toBe(-1);
    expect(shaft.target).toBe(0);
  });

  test("exitEngine retracts the plunge without handing back vertical travel", () => {
    rite.phase = "ascent";
    enter(1);
    frames(90);
    const alt = shaft.target;
    exitEngine();
    expect(shaft.lock).toBe(1);
    expect(shaft.plungeTarget).toBe(0);
    expect(shaft.target).toBe(alt);
  });

  test("leaveEngine releases the lock and returns a gentle vertical velocity", () => {
    rite.phase = "ascent";
    enter(1);
    frames(20);
    leaveEngine(1);
    expect(shaft.lock).toBe(-1);
    expect(shaft.skip).toBe(1);
    expect(shaft.velocity).toBeGreaterThan(0);
    expect(shaft.target).toBeGreaterThan(ENGINES[1]!.altitude);
  });

  test("leaveEngine is ignored outside the climb", () => {
    rite.phase = "choice";
    shaft.lock = 1;
    leaveEngine(1);
    expect(shaft.lock).toBe(1);
  });

  test("while locked, forward input drives the plunge, then a push releases past the engine", () => {
    rite.phase = "ascent";
    enter(1);
    expect(shaft.plungeTarget).toBe(1);
    frames(180);
    expect(shaft.plunge).toBeGreaterThan(0.99);
    const lockedAlt = shaft.target;
    // once fully inside, further forward input accumulates push and releases
    for (let i = 0; i < 8; i++) input(0.2);
    expect(shaft.lock).toBe(-1);
    expect(shaft.skip).toBe(1);
    expect(shaft.target).toBeGreaterThan(lockedAlt);
  });

  test("engines currently off the path are never auto-captured by a crossing", () => {
    rite.phase = "ascent";
    expect(ENGINES.every((e) => e.onPath === false)).toBe(true);
    seek(0);
    input(2);
    frames(400);
    expect(shaft.lock).toBe(-1);
    expect(shaft.target).toBeGreaterThan(0.2);
  });

  test("a reveal hold bleeds speed so the same impulse travels less than in open shaft", () => {
    // a small impulse so the target stays inside the 0.03 hold band
    const open = travelFrom(0.02, 0.04, 12);
    const held = travelFrom(MID_DWELLS[0]!, 0.04, 12);
    expect(open).toBeGreaterThan(0);
    expect(held).toBeGreaterThan(0);
    expect(held).toBeLessThan(open);
  });

  test("each middle dwell is a hold: travel through it is slower than in a gap", () => {
    const gap = travelFrom(0.18, 0.04, 12);
    for (const d of MID_DWELLS) {
      const held = travelFrom(d, 0.04, 12);
      expect(held).toBeLessThan(gap);
    }
  });

  test("reduced motion reaches a seek target faster, without changing the target itself", () => {
    rite.phase = "ascent";
    seek(0.4);
    frames(20);
    const normal = shaft.altitude;

    resetExperience();
    rite.phase = "ascent";
    shaft.reduced = true;
    rite.reduced = true;
    seek(0.4);
    frames(20);
    const reduced = shaft.altitude;

    expect(shaft.target).toBe(0.4);
    expect(reduced).toBeGreaterThan(normal);
    expect(reduced).toBeLessThanOrEqual(0.4);
  });

  test("reduced motion also shortens plunge travel into an interior", () => {
    rite.phase = "ascent";
    enter(1);
    frames(20);
    const normal = shaft.plunge;

    resetExperience();
    rite.phase = "ascent";
    shaft.reduced = true;
    rite.reduced = true;
    enter(1);
    frames(20);
    expect(shaft.plunge).toBeGreaterThan(normal);
  });

  test("stepShaft snaps the eased altitude onto the target once they are close", () => {
    rite.phase = "ascent";
    shaft.target = 0.2;
    shaft.altitude = 0.2 - 0.00005;
    stepShaft(1 / 120);
    expect(shaft.altitude).toBe(0.2);
  });

  test("a huge frame is capped so the integrator cannot run away", () => {
    rite.phase = "ascent";
    input(0.2);
    stepShaft(8);
    expect(shaft.target).toBeGreaterThan(0);
    expect(shaft.target).toBeLessThan(1);
    expect(Number.isFinite(shaft.altitude)).toBe(true);
  });
});
