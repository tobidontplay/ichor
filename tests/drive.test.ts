import { beforeEach, describe, expect, test } from "bun:test";
import { PATH_MARK } from "../src/experience/core/tokens";
import { rite, selectPath } from "../src/experience/rite";
import { driveBody } from "../src/experience/surface/drive";
import { mid, midAt } from "../src/experience/surface/middle";
import { surface } from "../src/experience/surface/surface";
import { resetExperience } from "./reset";

describe("body driver: path marks and middle windows", () => {
  beforeEach(() => resetExperience());

  test("before the climb the body is a column with no product or panel growth", () => {
    rite.phase = "coalesce";
    driveBody();
    expect(surface.weights.column).toBe(1);
    expect(surface.productGrow).toBe(0);
    expect(surface.panelGrow).toBe(0);
    expect(surface.thread).toBe(1);
    expect(surface.screenMode).toBe(1);
  });

  test("a sealed founder path warms the body; an engineer path cools it", () => {
    rite.phase = "ascent";
    selectPath("founder");
    rite.sealLock = 1;
    driveBody();
    const founderTemp = surface.temp;
    const founderTint = surface.tintAmount;
    expect(founderTint).toBeCloseTo(PATH_MARK.founder.tintAmount, 10);

    resetExperience();
    rite.phase = "ascent";
    selectPath("engineer");
    rite.sealLock = 1;
    driveBody();
    expect(surface.temp).toBeLessThan(founderTemp);
    expect(surface.tintAmount).toBeCloseTo(PATH_MARK.engineer.tintAmount, 10);
    expect(surface.tint).toEqual([...PATH_MARK.engineer.tint]);
  });

  test("the shoe window grows the product out of the column", () => {
    rite.phase = "ascent";
    rite.altitude = 0.14;
    driveBody();
    const expected = midAt(0.14).shoe;
    expect(surface.productGrow).toBeCloseTo(expected, 10);
    expect(surface.productGrow).toBeGreaterThan(0.5);
    expect(surface.panelGrow).toBe(0);
    expect(surface.forms[0]).toBe(1);
    expect(surface.forms[3]).toBe(0);
  });

  test("the screen window after the swallow grows the panel, not the shoe", () => {
    rite.phase = "ascent";
    rite.altitude = 0.47;
    driveBody();
    const expected = midAt(0.47).screen;
    expect(surface.panelGrow).toBeCloseTo(expected, 10);
    expect(surface.panelGrow).toBeGreaterThan(0.5);
    expect(surface.productGrow).toBe(0);
    expect(surface.forms[3]).toBe(1);
    expect(surface.screenMode).toBe(1);
  });

  test("reduced motion halves the heartbeat and parks the pulse halfway along the thread", () => {
    rite.phase = "coalesce";
    rite.t = 0.1 * 1.45;
    rite.gather = 1;
    driveBody();
    const normalBeat = surface.beat;
    const normalPhase = surface.beatPhase;
    expect(normalBeat).toBeGreaterThan(0);
    expect(normalPhase).not.toBe(0.5);

    rite.reduced = true;
    driveBody();
    expect(surface.beat).toBeCloseTo(normalBeat * 0.5, 8);
    expect(surface.beatPhase).toBe(0.5);
  });

  test("wall loudness reaches the body's wall swell only in the wall window", () => {
    rite.phase = "ascent";
    rite.altitude = 0.2;
    mid.nudge = 0;
    driveBody();
    expect(surface.wall).toBe(0);
    rite.altitude = 0.555;
    driveBody();
    expect(surface.wall).toBeCloseTo(midAt(0.555).wallLoud, 10);
    expect(surface.wall).toBeGreaterThan(0);
  });
});
