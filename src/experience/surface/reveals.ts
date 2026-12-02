// Acts 4 and 5 as pure functions of altitude, shared by the body (drive.ts),
// the shaft holds (engine.ts) and the copy (RevealStack), so the forms, the
// dwell and the words always agree.
import { ALT, PRODUCT_FORM_BAND, PRODUCT_FORMS } from "../core/altitude";

const sstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/** 0..1 presence of each product (sneaker, bottle, ring) at an altitude. */
export function productWeights(alt: number): [number, number, number] {
  const out: [number, number, number] = [0, 0, 0];
  PRODUCT_FORMS.forEach((c, i) => {
    const d = Math.abs(alt - c);
    // full across most of its window, a short crossfade at each seam
    out[i] = 1 - sstep(PRODUCT_FORM_BAND * 0.55, PRODUCT_FORM_BAND * 1.25, d);
  });
  return out;
}

/** 0..1 presence of the whole product act (the body's offer of its gold). */
export function productPresence(alt: number): number {
  const lo = PRODUCT_FORMS[0] - PRODUCT_FORM_BAND * 1.6;
  const hi = PRODUCT_FORMS[2] + PRODUCT_FORM_BAND * 1.6;
  return sstep(lo - 0.02, lo + 0.012, alt) * (1 - sstep(hi - 0.012, hi + 0.02, alt));
}

/** index of the product most present at an altitude, or -1 outside Act 4 */
export function productIndex(alt: number): number {
  const w = productWeights(alt);
  const m = Math.max(w[0], w[1], w[2]);
  return m < 0.5 ? -1 : w.indexOf(m);
}

/** 0..1 presence of the interface panel (Act 5). */
export function interfacePresence(alt: number): number {
  return 1 - sstep(0.03, 0.07, Math.abs(alt - ALT.interface));
}

/** the altitudes the shaft dwells at: each product and the interface */
export const REVEAL_DWELLS: readonly number[] = [...PRODUCT_FORMS, ALT.interface];
