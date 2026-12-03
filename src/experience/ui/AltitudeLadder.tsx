import { useRef } from "react";
import { ENGINES } from "../engines";
import { enter, seek, shaft } from "../engine";
import { clamp, rite, smooth } from "../rite";
import { useFrame } from "../useFrame";
import { STRINGS } from "../core/strings";
import { RUNGS as MID_RUNGS } from "../core/altitude";
import { midAt } from "../surface/middle";
import { revealPresence } from "./RevealStack";

// the climb's own beats (the old engine gates are off the path)
const RUNGS = [
  { altitude: 1, ...STRINGS.ladder.summit },
  ...MID_RUNGS.map((r) => ({
    altitude: r.at,
    label: STRINGS.rungs[r.id],
    note: STRINGS.ladderNotes[r.id],
  }))
    .filter((r) => r.altitude < 0.9)
    .reverse(),
  { altitude: 0, ...STRINGS.ladder.bedrock },
];

/**
 * The tether. A vertical ladder of altitudes with a live marker; the shaft has
 * no scrollbar, so this is the only spatial index the viewer gets. Engine
 * rungs plunge on click, the bedrock and zenith rungs seek.
 */
export function AltitudeLadder() {
  const root = useRef<HTMLElement>(null);
  const marker = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const pool = useRef<HTMLDivElement>(null);
  const spur = useRef<HTMLDivElement>(null);
  const labels = useRef<HTMLDivElement>(null);

  useFrame(() => {
    const alt = shaft.altitude;
    const bootish = rite.phase === "void" || rite.phase === "coalesce" || rite.phase === "choice";
    // the tether is absent until the vein arrives, and retracts while an
    // interior owns the screen
    if (root.current) {
      const hide = shaft.plunge > 0.35 || bootish || rite.phase === "offering";
      root.current.style.opacity = hide ? "0" : "1";
      root.current.style.transform = `translate3d(${hide ? -24 : 0}px, -50%, 0)`;
    }
    // a reveal card, and at the summit the Forge preset deck, occupy the same
    // left column: the rung labels give way while they read (the tether line,
    // marker and readout stay at the summit, where the deck ends above it).
    // the wall's words use that same column, so wallCopy clears the labels
    // before the card arrives and holds them clear through the quiet after
    const forge = rite.phase === "summit";
    const wallCopy = midAt(rite.altitude).wallCopy;
    const give = forge ? 1 : Math.max(smooth(0.05, 0.6, revealPresence.v), wallCopy);
    if (labels.current) {
      labels.current.style.opacity = `${1 - give}`;
      labels.current.style.pointerEvents = give > 0.5 ? "none" : "auto";
    }
    if (readout.current) readout.current.style.opacity = `${forge ? 1 : 1 - give}`;
    if (marker.current) marker.current.style.top = `${(1 - alt) * 100}%`;
    if (pool.current) {
      pool.current.style.top = `${(1 - alt) * 100}%`;
      const swell = rite.nearSeal * (1 - Math.min(1, shaft.plunge * 1.4));
      pool.current.style.opacity = `${swell}`;
      pool.current.style.transform = `translate(-50%, -50%) scale(${0.5 + swell * 1.5})`;
    }
    if (readout.current) readout.current.textContent = `${(alt * 100).toFixed(1)} %`;
    RUNGS.forEach((r, i) => {
      const el = rows.current[i];
      if (!el) return;
      // the rung swells as the marker passes, a pour of light not a toggle
      const d = clamp(1 - Math.abs(alt - r.altitude) / 0.07);
      const swell = smooth(0.02, 0.05, d);
      el.style.color = swell > 0.5 ? "var(--eng-gold)" : "";
      el.style.opacity = `${0.72 + 0.28 * swell}`;
    });

    const on = alt > 0.965;
    if (spur.current) {
      spur.current.style.opacity = `${on ? 1 : 0}`;
      spur.current.style.transform = `translate3d(${on ? 0 : -10}px, 0, 0)`;
      spur.current.style.pointerEvents = on ? "auto" : "none";
    }
  });

  return (
    <aside
      ref={root}
      className="rite-legible pointer-events-none fixed left-6 top-1/2 z-[140] hidden lg:block"
      style={{ transform: "translate3d(0,-50%,0)", transition: "opacity 320ms linear" }}
    >
      <div className="relative flex gap-4">
        <div className="relative w-px bg-eng-hairline">
          <div
            ref={pool}
            className="absolute left-0 top-0 size-5 rounded-full opacity-0"
            style={{
              transform: "translate(-50%, -50%) scale(0.5)",
              background:
                "radial-gradient(circle, color-mix(in oklab, var(--eng-gold) 55%, transparent), transparent 70%)",
              boxShadow: "0 0 24px color-mix(in oklab, var(--eng-gold) 45%, transparent)",
            }}
          />
          <div
            ref={marker}
            className="absolute -left-[3px] size-[7px] -translate-y-1/2 rounded-full bg-eng-gold"
            style={{ boxShadow: "0 0 14px var(--eng-gold)" }}
          />
        </div>

        <div ref={labels} className="pointer-events-auto flex flex-col justify-between gap-5">
          {RUNGS.map((r, i) => (
            <button
              key={r.label}
              ref={(el) => {
                rows.current[i] = el;
              }}
              onClick={() => {
                const engine = ENGINES.findIndex((e) => e.altitude === r.altitude);
                if (engine >= 0) {
                  // ICHOR has no interior: its rung parks the camera at the gate
                  const def = ENGINES[engine]!;
                  if (def.hasInterior) enter(engine);
                  else seek(def.altitude);
                } else seek(r.altitude);
              }}
              className="text-left font-mono text-[13px] leading-tight tracking-[0.2em] text-eng-ink-dim transition-colors hover:text-eng-gold"
            >
              <span className="block">{r.label}</span>
              <span className="mt-0.5 block text-[11.5px] text-eng-ink-dim/80">{r.note}</span>
            </button>
          ))}
        </div>
      </div>

      {/* the summit spur: the corridor runs sideways, so the index does too */}
      <div
        ref={spur}
        className="absolute -top-10 left-3 flex items-center gap-2"
        style={{ opacity: 0, transition: "opacity 320ms linear, transform 320ms ease-out" }}
      >
        <span className="h-px w-6 bg-eng-gold/60" />
        <button
          onClick={() => seek(1)}
          className="border border-eng-gold/50 px-3 py-1 font-mono text-[12px] tracking-[0.24em] text-eng-gold transition-colors hover:border-eng-gold hover:text-eng-gold"
        >
          SUMMIT
        </button>
      </div>

      <span
        ref={readout}
        className="mt-6 block font-mono text-[12px] tracking-[0.28em] text-eng-gold"
      >
        0.0 %
      </span>
    </aside>
  );
}
