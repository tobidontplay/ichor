import { useRef } from "react";
import { ENGINES, SUMMIT_START, type EngineDef } from "../engines";
import { enter, shaft } from "../engine";
import { rite, smooth } from "../rite";
import { useFrame } from "../useFrame";
import { bandVisibility } from "../sequence/bands";

function EngineThreshold({ engine, i }: { engine: EngineDef; i: number }) {
  const root = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  useFrame(() => {
    const distance = Math.abs(shaft.altitude - engine.altitude);
    const near = 1 - Math.min(1, distance / 0.085);
    const locked = shaft.lock === i;
    const plunge = locked ? shaft.plunge : 0;
    const introBand = bandVisibility(rite.altitude, "engine-intro");
    const opacity =
      shaft.lock >= 0 ||
      shaft.inside >= 0 ||
      rite.insideEngine === 1 ||
      shaft.plunge > 0.01 ||
      rite.altitude < 0.68
        ? 0
        : near * (1 - smooth(0.1, 0.42, plunge)) * introBand;
    if (root.current) {
      root.current.style.opacity = String(opacity);
      root.current.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
      root.current.style.visibility = opacity > 0.01 ? "visible" : "hidden";
    }
    if (copy.current) {
      copy.current.style.opacity = String(opacity);
      copy.current.style.visibility = opacity > 0.02 ? "visible" : "hidden";
      copy.current.style.pointerEvents = opacity > 0.5 ? "auto" : "none";
    }
  });
  return (
    <div
      ref={root}
      className="pointer-events-none absolute inset-0"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div
        ref={copy}
        data-primary="engine-intro"
        data-owner="engine-intro"
        className="absolute left-6 top-1/2 w-[min(420px,76vw)] -translate-y-1/2 lg:left-[clamp(360px,28vw,520px)]"
      >
        <p className="text-instrument text-[11px] tracking-[.25em] text-white/45">{engine.index}</p>
        <h2 className="mt-5 text-[clamp(2.2rem,5vw,5rem)] font-normal tracking-[-.06em] text-white">
          {engine.name.toLowerCase()}
        </h2>
        <p className="mt-6 max-w-[25rem] text-[clamp(1rem,1.5vw,1.35rem)] leading-[1.35] tracking-[-.02em] text-white/78">
          {engine.read}
        </p>
        <p className="mt-4 max-w-[25rem] text-[14px] leading-relaxed text-white/58">
          {engine.brief}
        </p>
        <p className="mt-5 text-[12px] leading-relaxed tracking-[.08em] text-white/42">
          Useful for: {engine.uses.join(", ")}.
        </p>
        <button
          type="button"
          onClick={() => enter(i)}
          className="mt-8 border-b border-[#e0a758]/70 pb-2 text-[11px] tracking-[.3em] text-[#f0c27d] hover:text-white"
        >
          Enter
        </button>
      </div>
    </div>
  );
}

export function ThresholdStack() {
  const root = useRef<HTMLDivElement>(null);
  useFrame(() => {
    if (!root.current) return;
    const hidden =
      rite.phase === "void" ||
      rite.phase === "coalesce" ||
      rite.phase === "choice" ||
      rite.phase === "offering" ||
      rite.phase === "afterimage" ||
      rite.phase === "summit";
    const fade =
      hidden || shaft.plunge > 0.01
        ? 0
        : 1 - smooth(SUMMIT_START - 0.05, SUMMIT_START, rite.altitude);
    root.current.style.opacity = String(fade);
    root.current.style.visibility = fade > 0.01 ? "visible" : "hidden";
  });
  return (
    <div ref={root} className="fixed inset-0 z-[50]" style={{ opacity: 0, visibility: "hidden" }}>
      {ENGINES.map((engine, i) =>
        engine.onPath ? <EngineThreshold key={engine.id} engine={engine} i={i} /> : null,
      )}
    </div>
  );
}
