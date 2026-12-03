import { describe, expect, test } from "bun:test";
import { ALT, PRODUCT_FORMS } from "../src/experience/core/altitude";
import { ENGINES, SUMMIT_START } from "../src/experience/engines";

describe("the visitor's sequence", () => {
  test("products finish before the engine collection begins", () => {
    const lastProduct = PRODUCT_FORMS.at(-1)!;
    expect(lastProduct).toBeLessThan(ENGINES[0]!.altitude);
    expect(ALT.interface).toBeLessThan(ENGINES[0]!.altitude);
  });

  test("each engine has plain-language explanation and practical uses", () => {
    for (const engine of ENGINES) {
      expect(engine.read.length).toBeGreaterThan(30);
      expect(engine.founder.length).toBeGreaterThan(20);
      expect(engine.engineer.length).toBeGreaterThan(20);
      expect(engine.uses.length).toBeGreaterThanOrEqual(2);
    }
  });

  test("the summit comes after every engine", () => {
    expect(Math.max(...ENGINES.map((engine) => engine.altitude))).toBeLessThan(SUMMIT_START);
  });

  test("no two engines share an altitude band", () => {
    for (let i = 1; i < ENGINES.length; i++) {
      expect(ENGINES[i]!.altitude - ENGINES[i - 1]!.altitude).toBeGreaterThan(0.055);
    }
  });
});
