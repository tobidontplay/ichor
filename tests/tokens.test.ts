import { describe, expect, test } from "bun:test";
import { GOLD_RAMP, PATH_MARK, TIMING, goldAt } from "../src/experience/core/tokens";

describe("design tokens", () => {
  test("goldAt walks the frozen ramp and clamps outside 0..1", () => {
    expect(goldAt(0)).toEqual([...GOLD_RAMP.platinum]);
    expect(goldAt(0.5)).toEqual([...GOLD_RAMP.amber]);
    expect(goldAt(1)).toEqual([...GOLD_RAMP.whiteHot]);
    expect(goldAt(-1)).toEqual([...GOLD_RAMP.platinum]);
    expect(goldAt(2)).toEqual([...GOLD_RAMP.whiteHot]);
    const mid = goldAt(0.25);
    expect(mid[0]).toBeCloseTo((GOLD_RAMP.platinum[0] + GOLD_RAMP.amber[0]) / 2, 10);
    expect(mid[1]).toBeCloseTo((GOLD_RAMP.platinum[1] + GOLD_RAMP.amber[1]) / 2, 10);
    expect(mid[2]).toBeCloseTo((GOLD_RAMP.platinum[2] + GOLD_RAMP.amber[2]) / 2, 10);
  });

  test("path marks lean founder hotter and engineer cooler", () => {
    expect(PATH_MARK.founder.temp).toBeGreaterThan(0);
    expect(PATH_MARK.engineer.temp).toBeLessThan(0);
  });

  test("reduced motion compresses Act 1 instead of skipping it", () => {
    expect(TIMING.reducedScale).toBeGreaterThan(0);
    expect(TIMING.reducedScale).toBeLessThan(1);
  });
});
