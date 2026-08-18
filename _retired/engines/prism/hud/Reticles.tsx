import { useEffect, useRef } from "react";
import { frameState } from "../instrument/useInstrument";

function Tick({ className }: { className: string }) {
  return <span className={`absolute bg-eng-hairline-strong ${className}`} />;
}

/**
 * Corner reticles with cross ticks. The bracket span tracks the prism's
 * projected bounding box, so the instrument measures what it is looking at.
 */
export function Reticles() {
  const boxRef = useRef<HTMLDivElement>(null);
  const readRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const p = frameState.progress;
      const l = frameState.liquid;
      // projected extent of the tesseract, in viewport fractions
      const w = 26 - p * 3.5 + frameState.compress * 1.6;
      const h = 30 - p * 4 - l * 6;
      const cx = 50 - p * 5.5 + frameState.pointerX * 1.6;
      const cy = 50 + l * 12 - frameState.pointerY * 1.2;
      const el = boxRef.current;
      if (el) {
        el.style.left = `${cx - w / 2}%`;
        el.style.top = `${cy - h / 2}%`;
        el.style.width = `${w}%`;
        el.style.height = `${h}%`;
      }
      if (readRef.current) {
        readRef.current.textContent = `${w.toFixed(2)} x ${h.toFixed(2)} VU`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0">
      <div ref={boxRef} className="absolute transition-none">
        {(
          [
            ["left-0 top-0", "border-l border-t"],
            ["right-0 top-0", "border-r border-t"],
            ["left-0 bottom-0", "border-l border-b"],
            ["right-0 bottom-0", "border-r border-b"],
          ] as const
        ).map(([pos, border]) => (
          <span
            key={pos}
            className={`absolute size-5 border-eng-hairline-strong ${pos} ${border}`}
          />
        ))}
        <Tick className="left-1/2 top-0 h-2 w-px -translate-x-1/2" />
        <Tick className="left-1/2 bottom-0 h-2 w-px -translate-x-1/2" />
        <Tick className="left-0 top-1/2 h-px w-2 -translate-y-1/2" />
        <Tick className="right-0 top-1/2 h-px w-2 -translate-y-1/2" />
        <span ref={readRef} className="label-micro absolute -top-4 left-0 whitespace-nowrap" />
        <span className="label-micro absolute -bottom-4 right-0 whitespace-nowrap">
          PROJ / TESSERACT_16V_32E
        </span>
      </div>

      {/* fixed frame graticule */}
      <span className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-eng-hairline" />
      <span className="absolute left-1/2 bottom-0 h-3 w-px -translate-x-1/2 bg-eng-hairline" />
      <span className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-eng-hairline" />
      <span className="absolute right-0 top-1/2 h-px w-3 -translate-y-1/2 bg-eng-hairline" />
    </div>
  );
}
