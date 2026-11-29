// Maps the rite's vital signs onto the Ichor body each frame. This is the
// single place that decides what form, color and swell the body has in each
// act. Later acts add their form weights here, keyed off the altitude map.
import { ACTS, actById, actPresence, altitudeToY } from "../core/altitude";
import { clamp, rite, smooth, THRESHOLDS } from "../rite";
import { resetSwells, surface } from "./surface";

const PRODUCT = actById("product");
const INTERFACE = actById("interface");

/** world y of the choice discs, where the seal flare swells the column */
const CHOICE_Y = 0.9;

export function driveBody() {
  const s = surface;
  const boot = rite.phase === "void" || rite.phase === "coalesce";

  // form: the column is the body's first and resting state
  s.weights.column = 1;
  s.weights.sphere = 0;
  s.weights.ring = 0;
  s.weights.panel = 0;

  // condensation
  s.birth = boot ? smooth(0.0, 1.0, rite.coalesce) : 1;
  s.polish = boot ? rite.polish : 1;

  // color: amber at rest, heating with altitude and the summit spiral
  s.temp = clamp(0.4 + rite.temp * 0.45 + rite.spiral * 0.15);
  s.glow = 0.04 + rite.spiral * 0.25;
  s.flow = 1 + rite.flow * 2.2;
  s.radius = 1;

  // swells: the reveals bulge the body at the camera's level, the engine gate
  // swells it as the membrane rises, the choice flare rings it at the discs
  resetSwells();
  const pP = actPresence(PRODUCT, rite.altitude);
  const pI = actPresence(INTERFACE, rite.altitude);
  if (pP > 0 || pI > 0) {
    const act = pI > pP ? INTERFACE : PRODUCT;
    const sw = s.swells[0];
    sw.y = altitudeToY(act.at);
    sw.amount = Math.max(pP, pI) * 0.9;
    sw.width = 1.4;
  }
  if (rite.nearIndex >= 0 && rite.nearSeal > 0.01) {
    const gate = THRESHOLDS[rite.nearIndex];
    if (gate) {
      const sw = s.swells[1];
      sw.y = altitudeToY(gate.at);
      sw.amount = rite.nearSeal * 0.45 + rite.membrane * 0.4;
      sw.width = 1.1;
    }
  }
  if (rite.choiceFlare > 0.01) {
    const sw = s.swells[2];
    sw.y = CHOICE_Y;
    sw.amount = rite.choiceFlare * 0.45 * (1 - smooth(0.6, 1, rite.sealLock) * 0.5);
    sw.width = 0.35;
  }

  // the taking consumes the body so the afterimage reads on the true void
  s.fade = 1 - smooth(0.15, 1, rite.offering);
}

/** exported for debug drives: the act table the body is driven from */
export const BODY_ACTS = ACTS;
