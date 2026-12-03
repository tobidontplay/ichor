// Act 3 ladder state shared between the body (drive.ts), the in-canvas
// projector and the DOM tags.
import { RUNGS } from "../core/altitude";
import { rite, smooth } from "../rite";

/** 0..1 how much the ascent architecture (vertebrae, collars) is present */
export function ascentPresence(): number {
  switch (rite.phase) {
    case "ascent":
    case "summit":
    case "offering":
    case "afterimage":
      // after a live seal the climb features keep rising on the same ramp
      // the choice began, so the hand-off is not a step
      return rite.path ? smooth(0.3, 1, rite.sealLock) : 1;
    case "choice":
      return rite.path ? smooth(0.3, 1, rite.sealLock) : 0;
    default:
      return 0;
  }
}

/** 0..1 how close the climb is to a rung's altitude */
export const rungNear = (at: number) => smooth(0.08, 0.0, Math.abs(rite.altitude - at));

/** projected tag anchors for each rung, CSS pixels, written in the canvas */
export const rungScreen = RUNGS.map(() => ({ x: 0, y: 0, on: 0 }));
