import { beforeEach, describe, expect, test } from "bun:test";
import { RUNGS } from "../src/experience/core/altitude";
import { rite, selectPath } from "../src/experience/rite";
import { ascentPresence, rungNear } from "../src/experience/surface/rungs";
import { resetExperience } from "./reset";

describe("ascent presence and rung proximity", () => {
  beforeEach(() => resetExperience());

  test("the climb architecture is absent in the void and the unpicked choice", () => {
    rite.phase = "void";
    expect(ascentPresence()).toBe(0);
    rite.phase = "coalesce";
    expect(ascentPresence()).toBe(0);
    rite.phase = "choice";
    expect(ascentPresence()).toBe(0);
  });

  test("a live seal ramps the climb in during the choice and keeps that ramp into the ascent", () => {
    rite.phase = "choice";
    selectPath("engineer");
    rite.sealLock = 0.3;
    expect(ascentPresence()).toBe(0);
    rite.sealLock = 0.65;
    const mid = ascentPresence();
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    rite.phase = "ascent";
    expect(ascentPresence()).toBeCloseTo(mid, 10);
    rite.sealLock = 1;
    expect(ascentPresence()).toBe(1);
  });

  test("an ascent with no sealed path is fully present (debug or skipped choice)", () => {
    rite.phase = "ascent";
    expect(rite.path).toBeNull();
    expect(ascentPresence()).toBe(1);
  });

  test("rungNear is 1 on the rung and 0 once the climb has left its window", () => {
    const at = RUNGS[1]!.at;
    rite.altitude = at;
    expect(rungNear(at)).toBe(1);
    rite.altitude = at + 0.08;
    expect(rungNear(at)).toBeCloseTo(0, 10);
    rite.altitude = at + 0.04;
    expect(rungNear(at)).toBeGreaterThan(0);
    expect(rungNear(at)).toBeLessThan(1);
  });
});
