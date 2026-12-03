import { describe, expect, test } from "bun:test";
import { MARCH_RELAX } from "../src/experience/gl/march";
import { ADAPTIVE_DPR, RES_SCALE } from "../src/experience/gl/resolution";

describe("optional quality flags stay off in a headless run", () => {
  test("internal resolution stays at 1", () => {
    expect(RES_SCALE).toBe(1);
  });

  test("adaptive device-pixel-ratio drop stays off", () => {
    expect(ADAPTIVE_DPR).toBe(false);
  });

  test("relaxed ray march stays off", () => {
    expect(MARCH_RELAX).toBe(0);
  });
});
