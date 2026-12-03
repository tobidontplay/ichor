import { beforeEach, describe, expect, test } from "bun:test";
import { rite, selectPath } from "../src/experience/rite";
import { boot } from "../src/experience/surface/boot";
import { LENS, LENSES, lensState } from "../src/experience/surface/choice";
import { resetExperience } from "./reset";

describe("choice lenses and path selection", () => {
  beforeEach(() => resetExperience());

  test("founder sits on the left and engineer on the right", () => {
    expect(LENSES).toEqual([
      { id: "founder", side: -1 },
      { id: "engineer", side: 1 },
    ]);
  });

  test("lenses are absent before the choice and after no path has been picked", () => {
    rite.phase = "void";
    rite.choiceReveal = 1;
    const founder = lensState(0);
    const engineer = lensState(1);
    expect(founder.presence).toBe(0);
    expect(engineer.presence).toBe(0);
    expect(founder.radius).toBe(0);
    expect(engineer.x).toBe(0);
  });

  test("a revealed, unpicked choice buds both lenses equally", () => {
    rite.phase = "choice";
    rite.choiceReveal = 1;
    const founder = lensState(0);
    const engineer = lensState(1);
    expect(founder.presence).toBeCloseTo(1, 5);
    expect(engineer.presence).toBeCloseTo(1, 5);
    expect(founder.x).toBeCloseTo(-LENS.reach, 5);
    expect(engineer.x).toBeCloseTo(LENS.reach, 5);
    expect(founder.y).toBe(LENS.y);
    expect(engineer.y).toBe(LENS.y);
    expect(founder.radius).toBeGreaterThan(0);
    expect(founder.label).toBeCloseTo(1, 5);
    expect(engineer.label).toBeCloseTo(1, 5);
  });

  test("a late reveal ramps presence and holds the label back until the lens has cleared", () => {
    rite.phase = "choice";
    rite.choiceReveal = 0.3;
    const founder = lensState(0);
    expect(founder.presence).toBeGreaterThan(0);
    expect(founder.presence).toBeLessThan(1);
    expect(founder.label).toBe(0);
    expect(Math.abs(founder.x)).toBeLessThan(LENS.reach);
  });

  test("the chosen lens flares and the other begins to flatten", () => {
    rite.phase = "choice";
    rite.choiceReveal = 1;
    selectPath("engineer");
    rite.choiceFlare = 1;
    rite.sealLock = 0;
    const founder = lensState(0);
    const engineer = lensState(1);
    expect(engineer.glow).toBeGreaterThan(founder.glow);
    expect(engineer.heat).toBeGreaterThan(founder.heat);
    expect(founder.heat).toBeLessThan(0);
    expect(engineer.radius).toBeGreaterThan(founder.radius);
  });

  test("once sealed, both lenses pour back into the column", () => {
    rite.phase = "ascent";
    rite.choiceReveal = 1;
    selectPath("founder");
    rite.choiceFlare = 1;
    rite.sealLock = 1;
    const founder = lensState(0);
    const engineer = lensState(1);
    expect(founder.presence).toBeCloseTo(0, 5);
    expect(engineer.presence).toBeCloseTo(0, 5);
    expect(founder.radius).toBeCloseTo(0, 5);
    expect(engineer.radius).toBeCloseTo(0, 5);
    expect(founder.x).toBeCloseTo(0, 5);
    expect(engineer.x).toBeCloseTo(0, 5);
    expect(founder.label).toBeCloseTo(0, 5);
  });

  test("scroll lean only widens reach during an unpicked choice", () => {
    rite.phase = "choice";
    rite.choiceReveal = 1;
    boot.vel = 0;
    const rest = Math.abs(lensState(1).x);
    boot.vel = 3;
    const leaned = Math.abs(lensState(1).x);
    expect(leaned).toBeGreaterThan(rest);
    selectPath("engineer");
    const afterPick = Math.abs(lensState(1).x);
    expect(afterPick).toBeLessThan(leaned);
  });
});
