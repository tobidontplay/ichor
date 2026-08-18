/**
 * Canvas host for the vault engine. Creates the renderer, tracks the
 * pointer, and shows an offline notice if the GPU context fails.
 */
import { useEffect, useRef, useState } from "react";
import { createSingularityEngine } from "./engine/renderer";
import { engine } from "./state/engineState";

export default function SingularityCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let handle: { dispose: () => void } | null = null;
    try {
      handle = createSingularityEngine(canvas);
    } catch (err) {
      console.error("singularity engine failed", err);
      setFailed(true);
    }
    const onMove = (e: PointerEvent) => {
      engine.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      engine.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      handle?.dispose();
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      {failed && (
        <div className="absolute inset-0 grid place-items-center text-center text-[11px] tracking-[0.3em] text-eng-ink-faint">
          GPU CONTEXT UNAVAILABLE / RENDERER OFFLINE
        </div>
      )}
    </>
  );
}
