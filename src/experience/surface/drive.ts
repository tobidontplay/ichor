// Maps the rite's vital signs onto the Ichor body each frame. This is the
// single place that decides what form, color and swell the body has in each
// act. Later acts add their form weights here, keyed off the altitude map.
import { ACTS, ALT, RUNGS, altitudeToY } from "../core/altitude";
import { PATH_MARK } from "../core/tokens";
import { lensState, LENS } from "./choice";
import { ascentPresence, rungNear } from "./rungs";
import { clamp, FORGE_Y, rite, smooth, THRESHOLDS } from "../rite";
import { resetSwells, surface } from "./surface";
import { beatPhase, boot as bootClock, heartbeat } from "./boot";
import { TIMING } from "../core/tokens";
import { mid, midAt, productTint } from "./middle";

/** world y of the choice discs, where the seal flare swells the column */
const CHOICE_Y = 0.9;

/** where sealLock and choiceFlare stood at the hand-off into the ascent */
const SWELL_REST_LOCK = 0.903;
const SWELL_REST_FLARE = 0.96;

export function driveBody() {
  const s = surface;
  const boot = rite.phase === "void" || rite.phase === "coalesce";

  // form: the column is the body's first and resting state
  s.weights.column = 1;
  s.weights.sphere = 0;
  s.weights.ring = 0;
  s.weights.panel = 0;

  // Acts 0 and 1: one thin thread is already beating on the axis before any
  // input. Scroll gathers the specks onto it; it carries the mass, the name
  // and the droplets, and the column condenses around it, so it never leaves
  // and never restarts. The beat grows a little as the mass gathers, and
  // eases away as the lenses reach out of the settled column.
  s.thread = boot ? 1 : 0;
  const beatOn = boot ? 1 : rite.phase === "choice" ? 1 - smooth(0, 1, rite.choiceReveal) : 0;
  s.beat = heartbeat(rite.t) * (rite.reduced ? 0.5 : 1) * (1 + 0.6 * rite.gather) * beatOn;
  s.beatPhase = rite.reduced ? 0.5 : beatPhase(rite.t);

  // condensation
  s.birth = boot ? smooth(0.0, 1.0, rite.coalesce) : 1;
  s.polish = boot ? rite.polish : 1;

  // color: amber at rest, heating with altitude and the summit spiral
  s.temp = clamp(0.4 + rite.temp * 0.45 + rite.spiral * 0.15);
  // the heartbeat glows through whatever the thread has become, until the reach
  s.glow = 0.04 + rite.spiral * 0.25 + s.beat * 0.07 * smooth(0.2, 0.9, rite.coalesce);
  s.flow = 1 + rite.flow * 2.2;
  s.radius = 1;

  // the sealed lens marks the body from the seal onward
  s.tint = [1, 1, 1];
  s.tintAmount = 0;
  if (rite.path) {
    // the mark eases in with the seal and keeps easing through the hand-off
    // into the ascent (the Director carries sealLock on to 1)
    const k = smooth(0, 1, rite.sealLock);
    const mark = PATH_MARK[rite.path];
    s.temp = clamp(s.temp + mark.temp * k);
    s.tint = [mark.tint[0], mark.tint[1], mark.tint[2]];
    s.tintAmount = mark.tintAmount * k;
  }

  // swells: the reveals bulge the body at the camera's level, the engine gate
  // swells it as the membrane rises, the choice flare rings it at the discs
  resetSwells();
  // the middle (see middle.ts): the column gathers itself where the shoe and
  // the screen grow out of it, at the crane's own level
  const ascent = !boot && rite.phase !== "choice";
  const m = midAt(rite.altitude);
  const formOn = Math.max(m.productPresence, m.screen);
  if (ascent && formOn > 0) {
    const sw = s.swells[0];
    sw.y = altitudeToY(rite.altitude) + 0.3;
    sw.amount = formOn * 0.3 * (1 - smooth(0, 0.6, m.productDetach)) + m.wallLoud * 0.25;
    sw.width = 1.4;
  }

  // The climb uses one active product at a time. The product cycle is
  // one-hot so the shader never distance-blends a shoe into a bottle.
  s.forms[0] = m.productIndex === 0 ? 1 : 0;
  s.forms[1] = m.productIndex === 1 ? 1 : 0;
  s.forms[2] = m.productIndex === 2 ? 1 : 0;
  s.productGrow = ascent ? m.productPresence : 0;
  s.productDetach = ascent ? m.productDetach : 0;
  s.productIndex = m.productIndex;
  s.panelGrow = ascent ? m.screen : 0;
  s.forms[3] = s.panelGrow > 0.002 ? 1 : 0;
  s.screenMode = 1;
  s.wall = ascent ? m.wallLoud + mid.nudge * 0.5 * m.wallFlow : 0;
  // color: the shoe leaves gold for leather; the screen leaves gold for the
  // brand at the wall, on the same law
  if (ascent && m.productPresence > 0.001) {
    s.formTint = productTint(m.productIndex, m.productColor);
  } else if (ascent && m.screen > 0.001) {
    const b = mid.brandLin;
    s.formTint = [b[0], b[1], b[2], m.wallFlow * 0.85];
  } else s.formTint = [1, 1, 1, 0];
  if (rite.nearIndex >= 0 && rite.nearSeal > 0.01) {
    const gate = THRESHOLDS[rite.nearIndex];
    if (gate) {
      const sw = s.swells[1];
      sw.y = altitudeToY(gate.at);
      sw.amount = rite.nearSeal * 0.45 + rite.membrane * 0.4;
      sw.width = 1.1;
    }
  }
  // the hand-off into the choice: over the last beat of the intro the column
  // gathers a soft collar of its own gold at the lens height, and the lenses
  // then bud out of that collar as it eases back, so the column visibly
  // prepares to reach instead of the lenses cutting in (the mass itself never
  // reaches; this is the settled column)
  if (rite.path === null && (rite.phase === "coalesce" || rite.phase === "choice")) {
    const k = rite.reduced ? TIMING.reducedScale : 1;
    const end = TIMING.intro.end * k;
    const pre = rite.phase === "coalesce" ? smooth(end - 1.1 * k, end, bootClock.clock) : 1;
    const ease =
      rite.phase === "choice" ? 1 - smooth(0.3, 0.85, smooth(0, 1, rite.choiceReveal)) : 1;
    const amt = 0.2 * pre * ease;
    if (amt > 0.001) {
      const sw = s.swells[2];
      sw.y = CHOICE_Y;
      sw.amount = amt;
      sw.width = 0.5;
    }
  }
  if (rite.choiceFlare > 0.01) {
    // the bead the seal leaves on the column rests where the hand-off finds
    // it (seal about 0.903, flare about 0.96), as it always has; the Director
    // now carries both on to 1 for the melt, so the swell reads them capped
    const sw = s.swells[2];
    sw.y = CHOICE_Y;
    sw.amount =
      Math.min(rite.choiceFlare, SWELL_REST_FLARE) *
      0.45 *
      (1 - smooth(0.6, 1, Math.min(rite.sealLock, SWELL_REST_LOCK)) * 0.5);
    sw.width = 0.35;
  }

  // Act 2: the column buds the two lenses on liquid tethers
  let tether = 0;
  for (const i of [0, 1] as const) {
    const ls = lensState(i);
    const l = s.lobes[i];
    l.x = ls.x;
    l.y = ls.y;
    l.z = ls.z;
    l.radius = ls.radius;
    l.heat = ls.heat;
    l.glow = ls.glow;
    // the tether lets go as its lens melts, on the lens radius, not a cut
    tether = Math.max(
      tether,
      (0.05 + (1 - Math.abs(ls.x) / LENS.reach) * 0.18) * smooth(0, 0.03, ls.radius),
    );
  }
  s.tether = tether;
  // the seal ring flares from the chosen lens and closes over the column
  // exactly as the seal locks, then dissolves
  const flare = smooth(0, 0.35, rite.sealLock);
  // it is born from the lens (ramping in, not appearing), and thins out into
  // the column after the hand-off instead of vanishing with the phase
  const sealOn = rite.path !== null && flare > 0.001;
  const sealBorn = smooth(0, 0.3, rite.sealLock);
  const sealFade = 1 - smooth(0.9, 0.995, rite.sealLock);
  s.seal.amount = sealOn ? (1 - smooth(0.45, 1.0, rite.sealLock) * 0.8) * sealBorn * sealFade : 0;
  s.seal.tube = sealBorn * sealFade;
  s.seal.x = (rite.path === "founder" ? -LENS.reach : LENS.reach) * (1 - flare);
  s.seal.y = LENS.y;
  s.seal.radius = 0.55 * (0.2 + 1.25 * flare);

  // Act 3: the climb. Vertebra ridges stand on the column so travel reads in
  // a still; a collar rises at each act altitude (the ladder's rungs) and the
  // engine gates spread into pools as the climb reaches them
  const asc = ascentPresence();
  s.vertebrae = asc * (1 - rite.spiral * 0.8);
  let g = 0;
  RUNGS.forEach((r, i) => {
    const near = rungNear(r.at);
    const rung = s.rungs[i];
    if (rung) {
      rung.y = altitudeToY(r.at);
      rung.amount = asc * (0.6 + 0.4 * near);
    }
    if (r.gate && g < s.gates.length) {
      const gate = s.gates[g++]!;
      gate.y = altitudeToY(r.at);
      gate.amount =
        asc * smooth(0.1, 0.015, Math.abs(rite.altitude - r.at)) * (0.7 + 0.3 * rite.membrane);
    }
  });

  // Act 7: the approach. Near the summit the column twists and narrows into
  // a neck that feeds the Forge's seed; the Forge takes over from the seed
  s.approach = ascentPresence() * smooth(ALT.approach - 0.1, ALT.approach, rite.altitude);
  s.approachY = FORGE_Y + 0.25;

  // the taking consumes the body so the afterimage reads on the true void
  s.fade = 1 - smooth(0.15, 1, rite.offering);
}

/** exported for debug drives: the act table the body is driven from */
export const BODY_ACTS = ACTS;
