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
  test("the four engines have a stable order and reachable altitudes", () => {
    expect(ENGINES.map((e) => e.id)).toEqual(["prism", "mercury", "radar", "vault"]);
    expect(ENGINES).toHaveLength(4);
    expect(ENGINES.every((e) => e.onPath && e.hasInterior)).toBe(true);
    expect(ENGINES.map((e) => e.altitude)).toEqual([0.18, 0.36, 0.54, 0.72]);
  });

  test("engineAt reports each engine and ignores the open space between them", () => {
    ENGINES.forEach((engine, index) => expect(engineAt(engine.altitude)).toBe(index));
    expect(engineAt(0)).toBe(-1);
    expect(engineAt(1)).toBe(-1);
  });

  test("thresholds are derived from the engine defs", () => {
    expect(THRESHOLDS.map((t) => t.at)).toEqual(ENGINES.map((e) => e.altitude));
    expect(THRESHOLDS.map((t) => t.label)).toEqual(ENGINES.map((e) => e.name));
    expect(THRESHOLDS.every((t) => t.morph === "lattice")).toBe(true);
  });

  test("reveal and summit constants stay aligned", () => {
    expect(PRODUCT_REVEAL).toBe(ALT.product);
    expect(INTERFACE_REVEAL).toBe(ALT.interface);
    expect(SUMMIT_START).toBe(ALT.approach);
    expect(SPATIAL_PLUNGE).toBeGreaterThan(0);
    expect(SPATIAL_PLUNGE).toBeLessThan(1);
    expect(SHAFT_DEPTH).toBeGreaterThan(0);
  });
});
