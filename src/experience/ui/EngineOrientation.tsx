import { useEffect } from "react";
import type { EngineDef } from "../engines";

/**
 * The orientation plate shown once when the viewer first plunges into an
 * engine. Names the component, explains what the instrument is showing and how
 * to read it, then hands over. Auto-dismisses and can be recalled from the
 * chassis.
 */
export function EngineOrientation({
  engine,
  i,
  onEnter,
  onRetract,
}: {
  engine: EngineDef;
  i: number;
  onEnter: () => void;
  onRetract: () => void;
}) {
  useEffect(() => {
    const id = setTimeout(onEnter, 5500);
    return () => clearTimeout(id);
  }, [onEnter]);

  return (
    <div className="absolute inset-0 z-[200] grid place-items-center bg-black/40 px-6 backdrop-blur-[2px]">
      <div
        className="w-full max-w-xl"
        style={{ animation: "ap-slice-in 520ms cubic-bezier(.16,1,.3,1) both" }}
      >
        <p className="text-[10px] tracking-[.28em] text-[#e0a758]">
          {engine.index} / {engine.name.toLowerCase()}
        </p>
        <h2 className="mt-4 text-[clamp(2rem,6vw,4.6rem)] font-normal leading-none tracking-[-.06em] text-white">
          {engine.read}
        </h2>
        <p className="mt-5 max-w-md text-base leading-relaxed text-white/70">{engine.brief}</p>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-white/55">
          Useful for: {engine.uses.join(", ")}.
        </p>
        <div className="mt-7 flex gap-6">
          <button
            onClick={onEnter}
            className="border-b border-[#e0a758] pb-2 text-[10px] tracking-[.28em] text-[#f0c27d]"
          >
            Enter
          </button>
          <button
            onClick={onRetract}
            className="border-b border-white/25 pb-2 text-[10px] tracking-[.28em] text-white/55"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
