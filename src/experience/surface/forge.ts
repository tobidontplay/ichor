// The Forge at the summit, as weights on the one Ichor body. The visitor's
// preset (PRODUCT, INTERFACE, TERRAIN) and its sub-choice (which product,
// which interface element) ease here once per frame; the surface reads the
// result and carves the seed sphere into the chosen form.
import { expo, rite } from "../rite";

/** eased preset blend: product, interface, terrain */
export const forgeBlend = { pP: 0, pI: 0, pT: 0 };
/** eased one-hot of the product the cycle button has chosen */
export const forgeActs: [number, number, number] = [0, 0, 0];

let lastT = -1;

/** Ease the Forge presets; safe to call from several frame hooks. */
export function easeForge(dt: number) {
  if (rite.t === lastT) return;
  lastT = rite.t;
  const b = forgeBlend;
  b.pP = expo(b.pP, rite.forge === 0 ? 1 : 0, 2.6, dt);
  b.pI = expo(b.pI, rite.forge === 1 ? 1 : 0, 2.6, dt);
  b.pT = expo(b.pT, rite.forge === 2 ? 1 : 0, 2.6, dt);
  for (let i = 0; i < 3; i++) {
    const active = b.pP > 0.5 && rite.forgeCycle === i ? 1 : 0;
    forgeActs[i] = expo(forgeActs[i]!, active, 3.4, dt);
  }
  // terrain preset: the relief turns slowly
  rite.forgeSpin += dt * 0.08 * b.pT;
}
