import { useEffect, useRef } from "react";

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

// One shared frame clock for the DOM overlay layers. Every animated surface
// subscribes to a single requestAnimationFrame loop so chrome, thresholds and
// telemetry tick in lockstep with the same t.

type Frame = { t: number; dt: number; fps: number };
type Sub = (f: Frame) => void;

const subs = new Set<Sub>();
let running = false;
let raf = 0;
let last = 0;
let fpsAvg = 60;

function tick(now: number) {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
  last = now;
  if (dt > 0) fpsAvg += (1 / dt - fpsAvg) * 0.08;
  const frame: Frame = { t: now / 1000, dt, fps: fpsAvg };
  subs.forEach((s) => {
    try {
      s(frame);
    } catch {
      // keep the loop alive
    }
  });
  raf = requestAnimationFrame(tick);
}

function ensure() {
  if (running || typeof window === "undefined") return;
  running = true;
  last = 0;
  raf = requestAnimationFrame(tick);
}

function stop() {
  running = false;
  cancelAnimationFrame(raf);
}

export function useFrame(cb: Sub, enabled = true) {
  const ref = useRef(cb);
  ref.current = cb;

  useEffect(() => {
    if (!enabled) return;
    const fn: Sub = (f) => ref.current(f);
    subs.add(fn);
    ensure();

    const onVis = () => {
      if (document.hidden) stop();
      else ensure();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      subs.delete(fn);
      document.removeEventListener("visibilitychange", onVis);
      if (subs.size === 0) stop();
    };
  }, [enabled]);
}
