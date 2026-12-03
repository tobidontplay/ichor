import { useEffect, useRef, useState } from "react";
import { CornerDownRight, Crosshair } from "lucide-react";
import { ENGINES, SUMMIT_START, type EngineDef } from "../engines";
import { enter, shaft } from "../engine";
import { onPhase, rite, smooth, type PathChoice } from "../rite";
import { useFrame } from "../useFrame";

/**
 * An orbital threshold. The engine hangs in the vertical void; approaching its
 * altitude locks the ascent and offers the plunge inward. Three-state readout:
 * APPROACH VECTOR / AXIS FREE, PIERCING HORIZON / NNN%, INTERIOR RESIDENT.
 */
function EngineThreshold({ engine, i }: { engine: EngineDef; i: number }) {
  const [track, setTrack] = useState<PathChoice | null>(rite.path);
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const grille = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const state = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const off = onPhase(() => setTrack(rite.path));
    return () => {
      off();
    };
  }, []);

  useFrame(({ t }) => {
    const dist = Math.abs(shaft.altitude - engine.altitude);
    const near = 1 - Math.min(1, dist / 0.09);
    const locked = shaft.lock === i;
    const p = locked ? shaft.plunge : 0;
    const membrane = rite.membrane;

    if (root.current) {
      // fade in on approach, fold away as the plunge begins
      const veil = Math.max(0, 1 - Math.max(0, p - 0.12) / 0.28);
      // a tight band: the card belongs to its gate, and must not veil the
      // product and interface reveals that sit on either side of it
      const op = (1 - smooth(0.02, 0.05, dist)) * veil;
      root.current.style.opacity = op.toFixed(3);
      root.current.style.pointerEvents = op > 0.12 ? "auto" : "none";
      root.current.style.visibility = op > 0.002 ? "visible" : "hidden";
    }
    if (ring.current) {
      const wobble = Math.sin(t * 2.2) * 0.012 * near;
      ring.current.style.transform = `scale(${1 + near * 0.09 + p * 0.9 + wobble}) scaleY(${
        1 + membrane * 1.6
      }) rotate(${near * 22 + p * 90}deg)`;
      ring.current.style.opacity = `${0.15 + near * 0.7}`;
    }
    if (grille.current) grille.current.style.opacity = `${near * 0.35}`;
    if (meter.current) meter.current.style.transform = `scaleX(${p})`;
    if (state.current) {
      state.current.textContent = locked
        ? p > 0.98
          ? "INTERIOR RESIDENT / SCROLL BACK TO RETRACT"
          : `PIERCING HORIZON / ${(p * 100).toFixed(0).padStart(3, "0")}%`
        : "APPROACH VECTOR / AXIS FREE";
    }
  });

  return (
    <div
      ref={root}
      className="pointer-events-none absolute inset-0 grid place-items-center px-6"
      style={{ opacity: 0, visibility: "hidden" }}
    >
      <div className="relative grid h-full w-full place-items-center">
        <div
          ref={ring}
          aria-hidden
          className="pointer-events-none absolute size-[62vmin] border border-[#B8520E]/40"
          style={{
            borderRadius: i % 2 ? "50%" : "4px",
            boxShadow: "0 0 90px rgba(199,123,34,0.28) inset, 0 0 60px rgba(255,176,84,0.14)",
          }}
        />
        <div
          ref={grille}
          aria-hidden
          className="pointer-events-none absolute size-[62vmin] opacity-0"
          style={{
            borderRadius: i % 2 ? "50%" : "4px",
            background:
              "repeating-linear-gradient(90deg, transparent 0 3px, rgba(2,2,4,0.28) 3px 4px)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute size-[38vmin] rounded-full"
          style={{
            background: "radial-gradient(closest-side, rgba(255,176,84,0.3), transparent 70%)",
            filter: "blur(18px)",
          }}
        />

        <div className="armored-glass relative z-10 w-full max-w-3xl px-8 py-10">
          <div className="flex items-baseline justify-between font-mono text-[10px] tracking-[0.34em] text-eng-cyan">
            <span>{engine.index}</span>
            <span>{engine.matter}</span>
          </div>

          <h2 className="mt-4 font-mono text-[9vw] leading-[0.88] text-eng-gold md:text-[5.6vw]">
            {engine.name}
          </h2>

          <p className="mt-4 max-w-xl font-mono text-lg leading-snug text-eng-ink-dim md:text-2xl">
            {track === "engineer"
              ? engine.engineer
              : track === "founder"
                ? engine.founder
                : engine.brief}
          </p>

          <div className="mt-8 grid gap-3 border-t border-eng-hairline pt-5 font-mono text-[10px] tracking-[0.26em] text-eng-ink-faint md:grid-cols-2">
            <span>USE / {engine.uses.join(" · ")}</span>
            <span className="md:text-right">
              CAPABILITY {i + 1} OF {ENGINES.length}
            </span>
          </div>

          <button
            onClick={() => enter(i)}
            className="group mt-8 flex w-full items-center justify-between border border-[#B8520E]/50 bg-eng-surface/85 px-6 py-4 font-mono text-[11px] tracking-[0.3em] text-[#FFC533] transition-colors hover:bg-[#B8520E]/15"
          >
            <span className="flex items-center gap-3">
              {engine.hasInterior ? <Crosshair className="size-4" /> : null}
              {engine.interior}
            </span>
            <CornerDownRight className="size-4 transition-transform group-hover:translate-x-1" />
          </button>

          <div className="mt-4 h-px w-full bg-eng-hairline">
            <div
              ref={meter}
              className="h-px w-full origin-left scale-x-0"
              style={{ background: "#FFC533", boxShadow: "0 0 10px rgba(255,176,84,0.8)" }}
            />
          </div>
          <span
            ref={state}
            className="mt-3 block font-mono text-[10px] tracking-[0.22em] text-eng-ink-faint"
          >
            APPROACH VECTOR / AXIS FREE
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * The four gates stacked in the ascent. Each card owns its own fade, driven by
 * altitude proximity; the stack itself only lives while the shaft is live.
 */
export function ThresholdStack() {
  const root = useRef<HTMLDivElement>(null);
  useFrame(() => {
    if (!root.current) return;
    const bootish =
      rite.phase === "void" ||
      rite.phase === "coalesce" ||
      rite.phase === "choice" ||
      rite.phase === "offering" ||
      rite.phase === "afterimage";
    // the stack leaves the frame as the summit approaches, because it is a
    // full-viewport layer and would otherwise sit over the Forge panel and
    // swallow every real click on the presets and the brief call. The fade
    // window closes exactly at the summit altitude so the layer is gone the
    // moment the phase flips
    const summitFade =
      rite.phase === "summit" || rite.phase === "offering" || rite.phase === "afterimage"
        ? 0
        : 1 - smooth(SUMMIT_START - 0.05, SUMMIT_START, rite.altitude);
    const hide = bootish || rite.plunge > 0.3 || summitFade < 0.02;
    root.current.style.opacity = hide ? "0" : String(summitFade);
    root.current.style.visibility = hide ? "hidden" : "visible";
  });

  return (
    <div ref={root} className="fixed inset-0 z-[50]" style={{ opacity: 0, visibility: "hidden" }}>
      {ENGINES.map((e, i) => (e.onPath ? <EngineThreshold key={e.id} engine={e} i={i} /> : null))}
    </div>
  );
}
