import { describe, expect, test } from "bun:test";
import { ALT, PRODUCT_FORM_BAND, PRODUCT_FORMS } from "../src/experience/core/altitude";
import {
  REVEAL_DWELLS,
  interfacePresence,
  productIndex,
  productPresence,
  productWeights,
} from "../src/experience/surface/reveals";

describe("product and interface reveal windows", () => {
  test("each product is fully present at its center", () => {
    PRODUCT_FORMS.forEach((c, i) => {
      const w = productWeights(c);
      expect(w[i]).toBe(1);
      expect(productIndex(c)).toBe(i);
    });
  });

  test("outside the product act every weight is 0 and the index is -1", () => {
    expect(productWeights(0).every((w) => w === 0)).toBe(true);
    expect(productIndex(0)).toBe(-1);
    expect(productPresence(0)).toBe(0);
    expect(productPresence(0.7)).toBe(0);
    expect(productPresence(PRODUCT_FORMS[1]!)).toBe(1);
  });

  test("neighbouring forms crossfade: both are partial at the seam", () => {
    const seam = (PRODUCT_FORMS[0]! + PRODUCT_FORMS[1]!) / 2;
    const w = productWeights(seam);
    expect(w[0]).toBeGreaterThan(0);
    expect(w[1]).toBeGreaterThan(0);
    expect(w[0]).toBeLessThan(1);
    expect(w[1]).toBeLessThan(1);
    expect(Math.abs(w[0] - w[1])).toBeLessThan(0.05);
  });

  test("productPresence covers a little more than the outer form bands", () => {
    const lo = PRODUCT_FORMS[0]! - PRODUCT_FORM_BAND * 1.6;
    const hi = PRODUCT_FORMS[2]! + PRODUCT_FORM_BAND * 1.6;
    expect(productPresence(lo - 0.03)).toBe(0);
    expect(productPresence((lo + hi) / 2)).toBe(1);
    expect(productPresence(hi + 0.03)).toBe(0);
  });

  test("the interface panel is full at its altitude and gone outside its window", () => {
    expect(interfacePresence(ALT.interface)).toBe(1);
    expect(interfacePresence(ALT.interface + 0.07)).toBe(0);
    expect(interfacePresence(ALT.interface - 0.07)).toBe(0);
    expect(interfacePresence(ALT.interface + 0.04)).toBeGreaterThan(0);
    expect(interfacePresence(ALT.interface + 0.04)).toBeLessThan(1);
  });

  test("reveal dwells are the three product centers and the interface", () => {
    expect(REVEAL_DWELLS).toEqual([...PRODUCT_FORMS, ALT.interface]);
  });
});
