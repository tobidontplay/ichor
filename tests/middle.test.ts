import { beforeEach, describe, expect, test } from "bun:test";
import { rite } from "../src/experience/rite";
import {
  BRANDS,
  LEATHER,
  MID,
  MID_DWELLS,
  leatherTint,
  mid,
  midAt,
  nudgeBrand,
  stepMiddle,
} from "../src/experience/surface/middle";
import { resetExperience } from "./reset";

const almost = (a: number, b: number, digits = 5) => expect(a).toBeCloseTo(b, digits);

describe("middle windows, dwells, and leather", () => {
  beforeEach(() => {
    resetExperience();
    rite.phase = "ascent";
  });

  test("beats are silent outside the climb", () => {
    rite.phase = "choice";
    const s = midAt(0.14);
    expect(s.shoe).toBe(0);
    expect(s.mess).toBe(0);
    expect(s.swallow).toBe(0);
    expect(s.clean).toBe(0);
    expect(s.work).toBe(0);
  });

  test("the shoe is present through its window and gone after shoeOut", () => {
    expect(midAt(0.06).shoe).toBe(0);
    expect(midAt(0.1).shoe).toBeGreaterThan(0.5);
    expect(midAt(0.13).productDetach).toBeGreaterThan(0.5);
    expect(midAt(0.16).shoe).toBe(0);
    expect(midAt(0.1).card).toBeGreaterThan(0);
    expect(midAt(0.4).card).toBe(0);
  });

  test("the auto leather walk goes gold, then brown, then black", () => {
    expect(midAt(0.105).colorAuto).toBeCloseTo(0, 5);
    expect(midAt(0.13).colorAuto).toBeGreaterThan(0);
    almost(midAt(0.165).colorAuto, 2);
  });

  test("swallow, cut, and clean windows follow the unfinished draft", () => {
    const before = midAt(0.42);
    expect(before.swallow).toBe(0);
    expect(before.cut).toBe(0);
    expect(before.clean).toBe(0);

    const midSwallow = midAt(0.4415);
    expect(midSwallow.swallow).toBeCloseTo(0.5, 4);
    expect(midSwallow.cut).toBe(0);

    // swallow is linear through its window and stays at 1 after it
    almost(midAt(MID.swallow[1]).swallow, 1);
    almost(midAt(0.5).swallow, 1);

    // cut ramps across a short overlap at the end of the swallow
    expect(midAt(MID.cut[0]).cut).toBe(0);
    expect(midAt(MID.cut[1]).cut).toBeCloseTo(1, 5);
    expect(midAt(0.47).screen).toBeGreaterThan(0.5);

    // clean is linear through the pour
    almost(midAt(MID.clean[0]).clean, 0);
    almost(midAt((MID.clean[0] + MID.clean[1]) / 2).clean, 0.5);
    almost(midAt(MID.clean[1]).clean, 1);
  });

  test("the sheet fades as the swallow completes, and the frame holds until screenOut", () => {
    const duringMess = midAt(0.39);
    expect(duringMess.mess).toBeGreaterThan(0.5);
    expect(duringMess.frame).toBe(duringMess.mess);

    const afterTake = midAt(0.47);
    expect(afterTake.mess).toBe(0);
    // frame uses the sheet's arrival, not the faded mess, and holds until screenOut
    expect(afterTake.frame).toBeCloseTo(1, 5);
    expect(afterTake.screen).toBeGreaterThan(0.5);

    const afterOut = midAt(0.9);
    expect(afterOut.screen).toBe(0);
    expect(afterOut.work).toBe(0);
    expect(afterOut.out).toBeCloseTo(1, 5);
  });

  test("wall and work beats only fire in their windows", () => {
    expect(midAt(0.5).wallHit).toBe(0);
    expect(midAt(0.57).wallHit).toBeCloseTo(1, 5);
    expect(midAt(0.57).wallLoud).toBeGreaterThan(0.5);
    expect(midAt(0.66).wallLoud).toBe(0);
    expect(midAt(0.625).after).toBeCloseTo(0.5, 5);
    expect(midAt(0.665).work).toBeCloseTo(0.5, 5);
    expect(midAt(0.625).work).toBe(0);
  });

  test("summit uses the same windows as ascent", () => {
    rite.phase = "summit";
    expect(midAt(0.1).shoe).toBeGreaterThan(0.5);
    expect(midAt(0.75).screen).toBeGreaterThan(0.5);
  });

  test("the shaft dwells sit inside the middle beats, in climb order", () => {
    expect(MID_DWELLS).toEqual([
      0.05, 0.107, 0.135, 0.202, 0.23, 0.297, 0.325, 0.42, 0.49, 0.585, 0.63, 0.71,
    ]);
    expect(MID_DWELLS).toEqual([...MID_DWELLS].sort((a, b) => a - b));
    expect(MID_DWELLS[1]).toBeGreaterThanOrEqual(MID.shoe[0]);
    expect(MID_DWELLS[1]).toBeGreaterThanOrEqual(MID.detach[0]);
    expect(MID_DWELLS[7]).toBeGreaterThan(MID.clean[1]);
  });

  test("leatherTint walks brown then black and reports how far gold has given way", () => {
    const gold = leatherTint(0);
    expect(gold[0]).toBe(LEATHER[1]![0]);
    expect(gold[3]).toBe(0);
    const brown = leatherTint(1);
    expect(brown[0]).toBeCloseTo(LEATHER[1]![0], 12);
    expect(brown[1]).toBeCloseTo(LEATHER[1]![1], 12);
    expect(brown[2]).toBeCloseTo(LEATHER[1]![2], 12);
    expect(brown[3]).toBe(1);
    const black = leatherTint(2);
    expect(black[0]).toBeCloseTo(LEATHER[2]![0], 12);
    expect(black[1]).toBeCloseTo(LEATHER[2]![1], 12);
    expect(black[2]).toBeCloseTo(LEATHER[2]![2], 12);
    expect(black[3]).toBe(1);
    const midBrown = leatherTint(0.5);
    expect(midBrown[3]).toBeCloseTo(0.5, 10);
  });

  test("nudgeBrand changes the asked-for brand and pulses the re-flow", () => {
    expect(mid.brand).toBe(0);
    nudgeBrand(0);
    expect(mid.nudge).toBe(0);
    nudgeBrand(2);
    expect(mid.brand).toBe(2);
    expect(mid.nudge).toBe(1);
    nudgeBrand(9);
    expect(mid.brand).toBe(BRANDS.length - 1);
  });

  test("stepMiddle eases leather toward the visitor pick and decays the nudge", () => {
    mid.pick = 2;
    mid.leather = 0;
    mid.nudge = 1;
    for (let i = 0; i < 180; i++) stepMiddle(1 / 60);
    expect(mid.leather).toBeGreaterThan(1.8);
    expect(mid.nudge).toBe(0);
  });
});
