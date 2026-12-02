// Act 1 (Coalescence) as a pure function of phase time, so the birth can be
// scrubbed frame by frame by the capture harness and replayed identically.
import { clamp, rite, smooth } from "../rite";
import { STRINGS } from "../core/strings";
import { TIMING } from "../core/tokens";

export const scaleT = (t: number, reduced: boolean) => (reduced ? t * TIMING.reducedScale : t);
const ramp = (t: number, start: number, dur: number) => clamp((t - start) / dur);

/** Act 1 as a pure function of phase time. Infinity pins the settled end. */
export function coalesceAt(t: number, reduced: boolean) {
  const C = TIMING.coalesce;
  const k = reduced ? TIMING.reducedScale : 1;
  const dustIn = ramp(t, C.dustIn * k, C.dustInDur * k);
  rite.dust = dustIn * dustIn * (3 - 2 * dustIn);
  // the dust gathers into one sphere, which churns, then flattens into the slab
  rite.gather = smooth(0, 1, ramp(t, C.gatherStart * k, C.gatherDur * k));
  rite.slab = smooth(0, 1, ramp(t, C.slabStart * k, C.slabDur * k));
  rite.churn =
    smooth(0, 1, ramp(t, (C.gatherStart + C.gatherDur * 0.7) * k, 0.5 * k)) * (1 - rite.slab);
  // the letters pour in one at a time, in this visit's random order
  if (!rite.letterOrder) rite.letterOrder = shuffledLetters();
  const order = rite.letterOrder;
  for (let i = 0; i < rite.letters.length; i++) {
    const start = C.lettersStart + order.indexOf(i) * C.letterStagger;
    rite.letters[i] = ramp(t, start * k, C.letterDur * k);
  }
  // after a held beat the slab melts into the droplets, which hang, then fuse
  rite.shatter = ramp(t, C.shatterStart * k, C.shatterDur * k);
  rite.coalesce = ramp(t, C.mergeStart * k, C.mergeDur * k);
  rite.polish = smooth(0, 1, ramp(t, (C.mergeStart + C.mergeDur * 0.75) * k, C.settleDur * k));
  const n = STRINGS.systemLines.length;
  const etchSpan = (C.lineStagger * (n - 1) + C.lineDur) * k;
  rite.etch = ramp(t, C.linesStart * k, etchSpan) * n;
  rite.hudIn = smooth(0, 1, ramp(t, C.hudStart * k, C.hudDur * k));
  rite.bootDone = ramp(t, C.mergeStart * k, (C.hudStart + C.hudDur - C.mergeStart) * k);
}

function shuffledLetters(): number[] {
  const order = Array.from({ length: STRINGS.wordmark.length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = order[i]!;
    order[i] = order[j]!;
    order[j] = tmp;
  }
  return order;
}
