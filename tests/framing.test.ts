import { beforeEach, describe, expect, test } from "bun:test";
import { frameWheel, framing } from "../src/experience/gl/framing";
import { resetExperience } from "./reset";

describe("interior framing zoom", () => {
  beforeEach(() => resetExperience());

  test("the shared zoom starts at the designed pull-back", () => {
    expect(framing.zoom).toBe(1.68);
  });

  test("wheel input moves the zoom and clamps it between 1 and 3", () => {
    frameWheel(100);
    expect(framing.zoom).toBeCloseTo(1.68 + 100 * 0.0012, 10);
    frameWheel(10000);
    expect(framing.zoom).toBe(3);
    frameWheel(-10000);
    expect(framing.zoom).toBe(1);
  });
});
