import { useCallback, useEffect, useRef, useState } from "react";
import { rite } from "../../../rite";
import { LENS_BY_ID, type LensConfig, type LensId } from "./lenses";

export interface InstrumentState {
  lens: LensId;
  setLens: (id: LensId) => void;
  config: LensConfig;
  /** 0..1 across the overlay timeline, driven externally from rite.plunge */
  progress: number;
  liquid: number;
  liquefying: boolean;
  toggleLiquefaction: () => void;
  reducedMotion: boolean;
}

/** Shared mutable frame state, read by the shaders every frame without re-render. */
export interface FrameState {
  progress: number;
  liquid: number;
  pointerX: number;
  pointerY: number;
  beams: number;
  contain: number;
  compress: number;
  emission: number;
  caustics: number;
  membrane: number;
  reducedMotion: boolean;
  /** written by the sim, read by the HUD */
  flux: number;
  lensBlend: number;
}

export const frameState: FrameState = {
  progress: 0,
  liquid: 0,
  pointerX: 0,
  pointerY: 0,
  beams: 3,
  contain: 0,
  compress: 1,
  emission: 1,
  caustics: 0.35,
  membrane: 0,
  reducedMotion: false,
  flux: 0,
  lensBlend: 1,
};

export function useInstrument(): InstrumentState {
  const [lens, setLensState] = useState<LensId>("raw");
  const [progress, setProgress] = useState(0);
  const [liquefying, setLiquefying] = useState(false);
  const [liquid, setLiquid] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const forcedRef = useRef(false);
  const liquidRef = useRef(0);
  const shownRef = useRef(0);

  const config = LENS_BY_ID[lens];

  // Overlay timeline: frameState.progress is written by the engine bridge from
  // rite.plunge, never by window scroll. Mirrored into React state so the HUD
  // rail can re-render; the rite motion preference is mirrored the same way.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (frameState.reducedMotion !== rite.reduced) {
        frameState.reducedMotion = rite.reduced;
        setReducedMotion(rite.reduced);
      }
      if (Math.abs(frameState.progress - shownRef.current) > 0.0005) {
        shownRef.current = frameState.progress;
        setProgress(frameState.progress);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pointer parallax: written to the shared frame state, read by the shaders.
  // No React state; a re-render of the whole instrument per pointer tick would
  // have no consumer and only waste reconciliation.
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = (e.clientY / window.innerHeight) * 2 - 1;
      frameState.pointerX = x;
      frameState.pointerY = y;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Liquefaction envelope: plunge driven or force-triggered, always eased.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const plungeDriven = clamp01((frameState.progress - 0.74) / 0.22);
      const target = forcedRef.current ? 1 : plungeDriven;
      const k = target > liquidRef.current ? 1.6 : 2.4;
      liquidRef.current += (target - liquidRef.current) * Math.min(1, dt * k);
      if (Math.abs(target - liquidRef.current) < 0.0015) liquidRef.current = target;
      frameState.liquid = liquidRef.current;
      // shaders read frameState.liquid every frame; React state only re-renders
      // when the value actually moves, so the HUD bar eases via CSS instead of
      // re-rendering the whole instrument at 60 Hz
      const settled = Math.abs(target - liquidRef.current) < 0.0015;
      const delta = Math.abs(liquidRef.current - shownRef.current);
      if (delta >= 0.008 || (delta > 0 && settled)) {
        shownRef.current = liquidRef.current;
        setLiquid(liquidRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Lens -> sim params, eased so physics never snap.
  useEffect(() => {
    const sim = config.sim;
    let raf = 0;
    let last = performance.now();
    frameState.lensBlend = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = Math.min(1, dt * 3.2);
      frameState.beams += (sim.beams - frameState.beams) * k;
      frameState.contain += (sim.contain - frameState.contain) * k;
      frameState.compress += (sim.compress - frameState.compress) * k;
      frameState.emission += (sim.emission - frameState.emission) * k;
      frameState.caustics += (sim.caustics - frameState.caustics) * k;
      frameState.membrane += (sim.membrane - frameState.membrane) * k;
      frameState.lensBlend = Math.min(1, frameState.lensBlend + dt * 2.5);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [config]);

  const setLens = useCallback((id: LensId) => setLensState(id), []);

  const toggleLiquefaction = useCallback(() => {
    forcedRef.current = !forcedRef.current;
    setLiquefying(forcedRef.current);
  }, []);

  return {
    lens,
    setLens,
    config,
    progress,
    liquid,
    liquefying,
    toggleLiquefaction,
    reducedMotion,
  };
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
