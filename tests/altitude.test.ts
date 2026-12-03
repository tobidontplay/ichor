import { describe, expect, test } from "bun:test";
import {
  ACTS,
  ALT,
  PRODUCT_FORM_BAND,
  PRODUCT_FORMS,
  RUNGS,
  SHAFT_HEIGHT,
  SUMMIT_METERS,
  actById,
  actPresence,
  altitudeMeters,
  altitudeToY,
} from "../src/experience/core/altitude";

describe("altitude map", () => {
  test("acts are indexed in visit order and ids are unique", () => {
    expect(ACTS.map((a) => a.index)).toEqual([...Array(ACTS.length).keys()]);
    const ids = ACTS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("clock acts sit at a point with no altitude band", () => {
    for (const act of ACTS) {
      if (act.drive === "clock") {
        expect(act.band).toBe(0);
        expect(actPresence(act, act.at)).toBe(0);
        expect(actPresence(act, 0.5)).toBe(0);
      }
    }
  });

  test("altitude acts peak at 1 on their center and fall to 0 at the band edge", () => {
    const product = actById("product");
    expect(product.drive).toBe("altitude");
    expect(actPresence(product, product.at)).toBe(1);
    expect(actPresence(product, product.at + product.band)).toBe(0);
    expect(actPresence(product, product.at - product.band)).toBe(0);
    expect(actPresence(product, product.at + product.band * 0.5)).toBeGreaterThan(0);
    expect(actPresence(product, product.at + product.band * 0.5)).toBeLessThan(1);
    expect(actPresence(product, product.at + product.band + 0.01)).toBe(0);
  });

  test("act presence uses a smooth (not linear) falloff inside the band", () => {
    const iface = actById("interface");
    const mid = actPresence(iface, iface.at + iface.band * 0.5);
    // smoothstep complement at d=0.5 is 0.5
    expect(mid).toBeCloseTo(0.5, 10);
    const quarter = actPresence(iface, iface.at + iface.band * 0.25);
    // at d=0.25, 1 - 0.25^2 * (3 - 0.5) = 1 - 0.0625 * 2.5 = 0.84375
    expect(quarter).toBeCloseTo(0.84375, 10);
  });

  test("actById returns the canonical row for each id", () => {
    expect(actById("radar").at).toBe(ALT.radar);
    expect(actById("approach").at).toBe(ALT.approach);
    expect(actById("void").drive).toBe("clock");
  });

  test("world y and HUD meters scale from the frozen shaft height and summit", () => {
    expect(SHAFT_HEIGHT).toBe(46);
    expect(altitudeToY(0)).toBe(0);
    expect(altitudeToY(1)).toBe(SHAFT_HEIGHT);
    expect(altitudeToY(0.5)).toBe(SHAFT_HEIGHT / 2);
    expect(altitudeMeters(0)).toBe(0);
    expect(altitudeMeters(1)).toBe(SUMMIT_METERS);
    expect(altitudeMeters(-0.4)).toBe(0);
    expect(altitudeMeters(0.3)).toBe(Math.round(0.3 * SUMMIT_METERS));
  });

  test("product form windows sit around their centers and neighbour the next form", () => {
    expect(PRODUCT_FORMS).toHaveLength(3);
    for (let i = 0; i < PRODUCT_FORMS.length; i++) {
      const c = PRODUCT_FORMS[i]!;
      expect(c).toBeGreaterThan(ALT.ascentStart);
      expect(c).toBeLessThan(ALT.interface);
      if (i < PRODUCT_FORMS.length - 1) {
        const gap = PRODUCT_FORMS[i + 1]! - c;
        // neighbours meet at a short crossfade, they do not sit on top of each other
        expect(gap).toBeGreaterThan(PRODUCT_FORM_BAND);
        expect(gap).toBeLessThan(PRODUCT_FORM_BAND * 4);
      }
    }
  });

  test("ladder rungs are in climb order and none is a gate", () => {
    const ats = RUNGS.map((r) => r.at);
    expect(ats).toEqual([...ats].sort((a, b) => a - b));
    expect(RUNGS.every((r) => r.gate === false)).toBe(true);
    expect(RUNGS.map((r) => r.id)).toEqual(["product", "screen", "wall", "working", "approach"]);
    expect(RUNGS[RUNGS.length - 1]!.at).toBe(ALT.approach);
  });

  test("canonical altitude constants stay in climb order", () => {
    const order = [
      ALT.ascentStart,
      ALT.product,
      ALT.ichorGate,
      ALT.interface,
      ALT.radar,
      ALT.approach,
    ];
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
});
