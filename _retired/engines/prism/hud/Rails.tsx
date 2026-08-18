import { useEffect, useRef } from "react";
import { STAGES, type LensConfig } from "../instrument/lenses";
import { frameState } from "../instrument/useInstrument";

const BARS = 64;

/** Left rail: live ingest histogram fed from the sim flux estimate. */
export function IngestHistogram() {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const readout = useRef<HTMLSpanElement>(null);
  const peak = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    let t = 0;
    const hist = new Float32Array(BARS);
    const tick = () => {
      t += 0.016;
      const flux = frameState.flux;
      const contain = frameState.contain;
      // shift the window and inject a new sample
      for (let i = BARS - 1; i > 0; i--) hist[i] = hist[i - 1]!;
      const noise =
        0.5 +
        0.32 * Math.sin(t * 5.3) +
        0.22 * Math.sin(t * 11.7 + 1.2) +
        0.16 * Math.sin(t * 23.1 + 2.7);
      hist[0] = Math.max(0.03, Math.min(1, noise * (0.35 + flux * 1.05)));
      let max = 0;
      for (let i = 0; i < BARS; i++) {
        const v = hist[i]!;
        if (v > max) max = v;
        const el = bars.current[i];
        if (el) {
          el.style.transform = `scaleX(${v.toFixed(3)})`;
          el.style.opacity = String(0.25 + v * 0.75);
        }
      }
      if (readout.current)
        readout.current.textContent = `${(flux * 50176).toFixed(0).padStart(5, "0")} P/F`;
      if (peak.current)
        peak.current.textContent = `${(max * 100).toFixed(1)}% ${contain > 0.5 ? "SEALED" : "OPEN"}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="w-40 select-none">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="label-micro">INGEST FLUX</span>
        <span ref={readout} className="tabular text-[9px] text-eng-cyan" />
      </div>
      <div className="flex flex-col gap-[2px]">
        {Array.from({ length: BARS }, (_, i) => (
          <span key={i} className="relative block h-[2px] w-full bg-eng-hairline-faint">
            <span
              ref={(el) => {
                bars.current[i] = el;
              }}
              className="absolute inset-0 origin-left bg-eng-ember"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-baseline justify-between border-t border-eng-hairline pt-1.5">
        <span className="label-micro">PEAK</span>
        <span ref={peak} className="tabular text-[9px] text-eng-ink-dim" />
      </div>
    </div>
  );
}

const CHANNELS = [
  { name: "CH_01 CYAN", cls: "bg-eng-cyan", text: "text-eng-cyan" },
  { name: "CH_02 GOLD", cls: "bg-eng-gold", text: "text-eng-gold" },
  { name: "CH_03 EMBER", cls: "bg-eng-ember", text: "text-eng-ember" },
] as const;

/** Right rail: per-channel beam integrity meters. */
export function BeamMeters() {
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const vals = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    let t = 0;
    const tick = () => {
      t += 0.016;
      const beams = frameState.beams;
      const em = frameState.emission;
      const l = frameState.liquid;
      for (let i = 0; i < 3; i++) {
        const live = beams > i + 0.5 ? 1 : Math.max(0, beams - i);
        const base = live * em * (1 - l * 0.85);
        const v = Math.max(
          0,
          Math.min(1, base * (0.82 + 0.18 * Math.sin(t * (3.1 + i) + i * 2.1))),
        );
        const f = fills.current[i];
        if (f) f.style.transform = `scaleX(${v.toFixed(3)})`;
        const el = vals.current[i];
        if (el) el.textContent = `${(v * 100).toFixed(1)}`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="w-40 select-none">
      <span className="label-micro">BEAM INTEGRITY</span>
      <div className="mt-2 flex flex-col gap-3">
        {CHANNELS.map((c, i) => (
          <div key={c.name}>
            <div className="flex items-baseline justify-between">
              <span className="label-micro">{c.name}</span>
              <span
                ref={(el) => {
                  vals.current[i] = el;
                }}
                className={`tabular text-[9px] ${c.text}`}
              />
            </div>
            <span className="relative mt-1 block h-px w-full bg-eng-hairline-faint">
              <span
                ref={(el) => {
                  fills.current[i] = el;
                }}
                className={`absolute inset-0 origin-left ${c.cls}`}
                style={{ transform: "scaleX(0)" }}
              />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Bottom rail: continuous stage scrubber. */
export function TimelineRail({ progress }: { progress: number }) {
  return (
    <div className="w-full select-none">
      <div className="relative h-px w-full bg-eng-hairline">
        <span
          className="absolute -top-px left-0 h-[3px] bg-eng-cyan"
          style={{ width: `${progress * 100}%` }}
        />
        <span
          className="absolute -top-[3px] size-[7px] -translate-x-1/2 rotate-45 border border-eng-cyan bg-eng-void"
          style={{ left: `${progress * 100}%` }}
        />
        {STAGES.map((s, i) => (
          <span
            key={s.id}
            className="absolute top-0 h-2 w-px bg-eng-hairline-strong"
            style={{ left: `${(i / (STAGES.length - 1)) * 100}%` }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between">
        {STAGES.map((s, i) => {
          const active = progress * 3 >= i - 0.5 && progress * 3 < i + 0.5;
          return (
            <div
              key={s.id}
              className={`flex flex-col gap-1 ${i === 0 ? "items-start" : i === STAGES.length - 1 ? "items-end" : "items-center"}`}
            >
              <span
                className={`text-[9px] tracking-[0.18em] ${active ? "text-eng-cyan" : "text-eng-ink-faint"}`}
              >
                {s.id} {s.name}
              </span>
              <span className="label-micro hidden sm:inline">{s.note}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Telemetry badge for the active lens. */
export function TelemetryBadge({ config }: { config: LensConfig }) {
  const tone = {
    violet: "text-eng-ember",
    cyan: "text-eng-cyan",
    gold: "text-eng-gold",
    ink: "text-eng-ink-dim",
  } as const;

  return (
    <div
      key={config.id}
      className="anim-rise hairline flex flex-col gap-1.5 bg-eng-surface px-3 py-2 backdrop-blur-md"
    >
      {config.telemetry.map((line) => (
        <div key={line.key} className="flex items-baseline gap-3">
          <span className="label-micro min-w-[86px]">{line.key}</span>
          <span className={`tabular text-[10px] tracking-[0.1em] ${tone[line.channel]}`}>
            {line.value}
          </span>
        </div>
      ))}
    </div>
  );
}
