import { describe, expect, test } from "bun:test";
import { ALT } from "../src/experience/core/altitude";
import {
  ENGINES,
  INTERFACE_REVEAL,
  PRODUCT_REVEAL,
  SHAFT_DEPTH,
  SPATIAL_PLUNGE,
  SUMMIT_START,
  engineAt,
} from "../src/experience/engines";
import { THRESHOLDS } from "../src/experience/rite";

describe("engine registry", () => {
  test("the two engines sit on the frozen altitude map", () => {
    expect(ENGINES).toHaveLength(2);
    expect(ENGINES[0]!.id).toBe("ichor");
    expect(ENGINES[0]!.altitude).toBe(ALT.ichorGate);
    expect(ENGINES[0]!.hasInterior).toBe(false);
    expect(ENGINES[1]!.id).toBe("radar");
    expect(ENGINES[1]!.altitude).toBe(ALT.radar);
    expect(ENGINES[1]!.hasInterior).toBe(true);
  });

  test("neither engine is on the climb path, so engineAt never reports a capture", () => {
    expect(ENGINES.every((e) => e.onPath === false)).toBe(true);
    expect(engineAt(ALT.ichorGate)).toBe(-1);
    expect(engineAt(ALT.radar)).toBe(-1);
    expect(engineAt(0)).toBe(-1);
    expect(engineAt(1)).toBe(-1);
  });

  test("thresholds are derived from the engine defs so altitudes cannot drift", () => {
    expect(THRESHOLDS.map((t) => t.at)).toEqual(ENGINES.map((e) => e.altitude));
    expect(THRESHOLDS.map((t) => t.label)).toEqual(ENGINES.map((e) => e.name));
    expect(THRESHOLDS.map((t) => t.morph)).toEqual(
      ENGINES.map((e) => (e.hasInterior ? "lattice" : "pool")),
    );
  });

  test("reveal and summit constants stay aligned with the altitude map", () => {
    expect(PRODUCT_REVEAL).toBe(ALT.product);
    expect(INTERFACE_REVEAL).toBe(ALT.interface);
    expect(SUMMIT_START).toBe(ALT.approach);
    expect(SPATIAL_PLUNGE).toBeGreaterThan(0);
    expect(SPATIAL_PLUNGE).toBeLessThan(1);
    expect(SHAFT_DEPTH).toBeGreaterThan(0);
  });
});
