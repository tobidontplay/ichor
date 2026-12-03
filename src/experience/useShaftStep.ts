// The ascension integrator, run on the shared DOM clock instead of inside the
// main canvas. The main canvas pauses its render loop while a visitor is
// resident inside an engine, but the shaft and the membrane must keep easing so
// retreat always works. They live here, outside any canvas.
//
// The loop pause is applied imperatively through the R3F store (never by
// changing the Canvas frameloop prop, which would remount the scene graph and
// reset the one-shot shaft boot).
import { useEffect, useRef } from "react";
import { ENGINES } from "./engines";
import { clamp, expo, rite, setPhase, smooth } from "./rite";
import { shaft, stepShaft } from "./engine";
import { useFrame } from "./useFrame";

const ASCENDING = new Set(["ascent", "summit", "offering", "afterimage"]);

type FrameLoopMode = "always" | "never";
let setFrameLoop: ((mode: FrameLoopMode) => void) | null = null;

/** Capture the R3F store action from inside the main canvas. */
export function wireFrameLoop(fn: (mode: FrameLoopMode) => void) {
  setFrameLoop = fn;
}

export function useShaftStep() {
  const paused = useRef(false);

  useEffect(
    () => () => {
      setFrameLoop?.("always");
    },
    [],
  );

  useFrame(({ dt }) => {
    // While the visitor is resident inside an engine, only that engine's canvas
    // draws. The pause is deferred until the engine canvas is actually mounted
    // (canvas count > 1): the main organism keeps rendering gold beneath the
    // gold film so the pierce can never expose the void backdrop, then freezes
    // its last frame and the post with it once the interior is compositing.
    const engineUp = document.querySelectorAll("canvas").length > 1;
    const shouldPause = rite.insideEngine === 1 && engineUp;
    if (shouldPause !== paused.current) {
      paused.current = shouldPause;
      setFrameLoop?.(shouldPause ? "never" : "always");
    }

    if (!ASCENDING.has(rite.phase)) return;
    stepShaft(dt);
    if (
      (rite.phase === "ascent" || rite.phase === "summit") &&
      shaft.velocity < -0.001 &&
      shaft.target <= 0.0001 &&
      shaft.altitude <= 0.01
    ) {
      rite.path = null;
      rite.sealLock = 0;
      rite.choiceFlare = 0;
      setPhase("choice");
    }

    // engine proximity, then the pool stretched into a membrane. Moved out of
    // the director so the film keeps easing while the canvas is paused.
    let bestIndex = -1;
    let bestStrength = 0;
    let open = 0;
    ENGINES.forEach((t, i) => {
      if (!t.onPath) return;
      const strength = smooth(0.09, 0.006, Math.abs(rite.altitude - t.altitude));
      if (strength > bestStrength) {
        bestStrength = strength;
        bestIndex = i;
        // ICHOR has no interior: passing its gate reads as a soft stretch of
        // the film, never as a pierce toward a volume
        const gain = t.hasInterior ? 1 : 0.35;
        open = strength * smooth(0.0, 0.035, Math.max(0, rite.altitude - t.altitude)) * gain;
      }
    });
    rite.nearIndex = bestIndex;
    rite.nearSeal = bestStrength;
    rite.membrane = expo(rite.membrane, clamp(Math.max(open, rite.plunge * 0.95)), 5, dt);
  });
}
