import { beforeEach, describe, expect, test } from "bun:test";
import { TIMING } from "../src/experience/core/tokens";
import { rite } from "../src/experience/rite";
import { coalesceAt, scaleT } from "../src/experience/surface/act1";
import { resetExperience } from "./reset";

const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

describe("coalescence as a function of phase time", () => {
  beforeEach(() => {
    resetExperience();
    rite.letterOrder = [...order];
  });

  test("scaleT compresses time under reduced motion by the frozen factor", () => {
    expect(scaleT(10, false)).toBe(10);
    expect(scaleT(10, true)).toBeCloseTo(10 * TIMING.reducedScale, 10);
  });

  test("at t=0 the birth has not started", () => {
    coalesceAt(0, false);
    expect(rite.dust).toBe(0);
    expect(rite.gather).toBe(0);
    expect(rite.slab).toBe(0);
    expect(rite.shatter).toBe(0);
    expect(rite.coalesce).toBe(0);
    expect(rite.hudIn).toBe(0);
    expect(rite.letters.every((n) => n === 0)).toBe(true);
  });

  test("the settled end is fully condensed, polished, and the HUD is in", () => {
    coalesceAt(TIMING.coalesce.end, false);
    expect(rite.gather).toBe(1);
    expect(rite.slab).toBe(1);
    expect(rite.shatter).toBe(1);
    expect(rite.coalesce).toBe(1);
    expect(rite.polish).toBe(1);
    expect(rite.hudIn).toBe(1);
    expect(rite.bootDone).toBe(1);
    expect(rite.letters.every((n) => n >= 1)).toBe(true);
    expect(rite.churn).toBe(0);
  });

  test("infinity pins the same settled end", () => {
    coalesceAt(Number.POSITIVE_INFINITY, false);
    expect(rite.bootDone).toBe(1);
    expect(rite.polish).toBe(1);
    expect(rite.hudIn).toBe(1);
  });

  test("the sphere churns after it has gathered and stops as the slab flattens", () => {
    const C = TIMING.coalesce;
    coalesceAt(C.gatherStart + C.gatherDur * 0.7 + 0.5, false);
    expect(rite.churn).toBeGreaterThan(0.5);
    expect(rite.slab).toBeLessThan(0.2);
    coalesceAt(C.slabStart + C.slabDur, false);
    expect(rite.slab).toBe(1);
    expect(rite.churn).toBe(0);
  });

  test("letters pour in the visit order, one after another", () => {
    rite.letterOrder = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
    const C = TIMING.coalesce;
    // just after the first letter in this visit's order has begun
    coalesceAt(C.lettersStart + C.letterDur * 0.5, false);
    expect(rite.letters[9]).toBeGreaterThan(0);
    expect(rite.letters[0]).toBe(0);
  });

  test("reduced motion reaches the settled end at the compressed time", () => {
    const t = scaleT(TIMING.coalesce.end, true);
    coalesceAt(t, true);
    expect(rite.polish).toBe(1);
    expect(rite.hudIn).toBe(1);
    expect(rite.bootDone).toBe(1);
    // the same early time is still mid-birth when motion is not reduced
    resetExperience();
    rite.letterOrder = [...order];
    coalesceAt(t, false);
    expect(rite.bootDone).toBeLessThan(1);
    expect(rite.hudIn).toBe(0);
  });

  test("a missing letter order is created once and then reused", () => {
    rite.letterOrder = null;
    coalesceAt(0, false);
    const first = rite.letterOrder;
    expect(first).not.toBeNull();
    expect(first).toHaveLength(10);
    expect(new Set(first!).size).toBe(10);
    coalesceAt(1, false);
    expect(rite.letterOrder).toBe(first);
  });
});
