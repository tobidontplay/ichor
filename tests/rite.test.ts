import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  clamp,
  expo,
  goldRamp,
  onPhase,
  rite,
  selectPath,
  setPhase,
  smooth,
  spring,
} from "../src/experience/rite";
import { GOLD_RAMP } from "../src/experience/core/tokens";
import { resetExperience } from "./reset";

describe("rite helpers and path selection", () => {
  beforeEach(() => resetExperience());

  test("clamp pins to the given range, defaulting to 0..1", () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(0.4)).toBe(0.4);
    expect(clamp(3, 1, 2)).toBe(2);
    expect(clamp(-4, 1, 2)).toBe(1);
  });

  test("smooth is a cubic hermite step from e0 to e1", () => {
    expect(smooth(0, 1, -1)).toBe(0);
    expect(smooth(0, 1, 0)).toBe(0);
    expect(smooth(0, 1, 1)).toBe(1);
    expect(smooth(0, 1, 2)).toBe(1);
    expect(smooth(0, 1, 0.5)).toBeCloseTo(0.5, 10);
    // at 0.25: t^2 * (3-2t) = 0.0625 * 2.5 = 0.15625
    expect(smooth(0, 1, 0.25)).toBeCloseTo(0.15625, 10);
    expect(smooth(2, 4, 3)).toBeCloseTo(0.5, 10);
  });

  test("expo eases toward the target without overshooting a constant goal", () => {
    let v = 0;
    for (let i = 0; i < 40; i++) v = expo(v, 1, 4, 1 / 60);
    expect(v).toBeGreaterThan(0.9);
    expect(v).toBeLessThanOrEqual(1);
    expect(expo(1, 1, 8, 1 / 60)).toBe(1);
  });

  test("spring moves toward the target and can be run to rest", () => {
    let value = 0;
    let velocity = 0;
    for (let i = 0; i < 240; i++) {
      [value, velocity] = spring(value, velocity, 1, 40, 12, 1 / 60);
    }
    expect(value).toBeCloseTo(1, 2);
    expect(Math.abs(velocity)).toBeLessThan(0.05);
  });

  test("goldRamp matches the frozen token anchors", () => {
    expect(goldRamp(0)).toEqual([...GOLD_RAMP.platinum]);
    expect(goldRamp(0.5)).toEqual([...GOLD_RAMP.amber]);
    expect(goldRamp(1)).toEqual([...GOLD_RAMP.whiteHot]);
    expect(goldRamp(-2)).toEqual([...GOLD_RAMP.platinum]);
    expect(goldRamp(4)).toEqual([...GOLD_RAMP.whiteHot]);
  });

  test("selectPath records the first pick and ignores a later one", () => {
    expect(rite.path).toBeNull();
    selectPath("engineer");
    expect(rite.path).toBe("engineer");
    selectPath("founder");
    expect(rite.path).toBe("engineer");
  });

  test("setPhase changes the phase, resets phase time, and notifies listeners once", () => {
    const seen: string[] = [];
    const off = onPhase((p) => {
      seen.push(p);
    });
    setPhase("choice");
    expect(rite.phase).toBe("choice");
    expect(rite.phaseT).toBe(0);
    rite.phaseT = 1.2;
    setPhase("choice");
    expect(rite.phaseT).toBe(1.2);
    setPhase("ascent");
    expect(rite.phase).toBe("ascent");
    expect(rite.phaseT).toBe(0);
    expect(seen).toEqual(["choice", "ascent"]);
    off();
    setPhase("summit");
    expect(seen).toEqual(["choice", "ascent"]);
  });
});

afterEach(() => resetExperience());
