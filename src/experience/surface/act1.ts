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
  rite.coalesce = ramp(t, C.mergeStart * k, C.mergeDur * k);
  rite.polish = smooth(0, 1, ramp(t, (C.mergeStart + C.mergeDur * 0.75) * k, C.settleDur * k));
  const n = STRINGS.systemLines.length;
  const etchSpan = (C.lineStagger * (n - 1) + C.lineDur) * k;
  rite.etch = ramp(t, C.linesStart * k, etchSpan) * n;
  rite.hudIn = smooth(0, 1, ramp(t, C.hudStart * k, C.hudDur * k));
  rite.bootDone = ramp(t, C.mergeStart * k, (C.hudStart + C.hudDur - C.mergeStart) * k);
}
