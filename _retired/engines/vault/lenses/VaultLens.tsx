import { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";
import { engine } from "../state/engineState";
import { Bracket, Gauge, Label, Odometer, Rail, Sparkline } from "../hud/Instruments";

/**
 * The sealed horizon. The Harbinger's vault lens reads the singularity without
 * offering the old deposit terminal: nothing crosses until the apex opens the
 * offering. Readouts are the engine's own telemetry, not fabricated capital.
 */
export function VaultLens({ active }: { active: boolean }) {
  const [flux, setFlux] = useState<number[]>(() =>
    Array.from({ length: 44 }, (_, i) => 0.5 + Math.sin(i * 0.5) * 0.22),
  );
  const [seal, setSeal] = useState(0.62);
  const tick = useRef(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      tick.current += 1;
      setSeal((s) => 0.6 + Math.abs(Math.sin(tick.current * 0.21)) * 0.38);
      setFlux((f) => [...f.slice(1), 0.45 + Math.random() * 0.5 + engine.diskEnergy * 0.2]);
    }, 700);
    return () => clearInterval(id);
  }, [active]);

  return (
    <div
      className={`pointer-events-none absolute inset-0 transition-all duration-700 ${
        active ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      {/* LEFT: the sealed horizon */}
      <Bracket className="pointer-events-auto absolute left-6 top-28 w-[340px] p-5 animate-void-boot">
        <Label>LENS 01 / HARBINGER VAULT</Label>
        <div className="mt-2 display-font text-xl text-eng-ink text-glow">SEALED SINGULARITY</div>
        <p className="mt-1 text-[11px] leading-relaxed text-eng-ink-faint">
          THE HORIZON IS SEALED. MASS ACCUMULATES, THE FIELD BENDS, AND NOTHING CROSSES UNTIL THE
          APEX OPENS THE OFFERING.
        </p>
        <div className="mt-5 space-y-3">
          <Gauge
            label="HORIZON RADIUS"
            value={engine.mass}
            max={2}
            readout={`${engine.mass.toFixed(3)} RS`}
          />
          <Gauge label="SEAL TENSION" value={seal} tone="amber" readout="LOCKED" />
          <Gauge label="DISK ENERGY" value={engine.diskEnergy} max={2} tone="amber" />
        </div>
        <div
          className="mt-5 flex items-center justify-between gap-2 px-3 py-2.5"
          style={{ border: "1px solid var(--amber)", color: "var(--amber)" }}
        >
          <span className="text-[10px] tracking-[0.3em]">LOCKED UNTIL APEX</span>
          <Lock className="size-3.5" />
        </div>
      </Bracket>

      {/* RIGHT: engine telemetry */}
      <Bracket className="pointer-events-auto absolute right-6 top-28 w-[330px] p-5 animate-void-boot">
        <Label>HORIZON TELEMETRY</Label>
        <div className="mt-2 display-font text-3xl text-eng-amber text-glow">
          <Odometer value={engine.mass} />
        </div>
        <div className="text-[10px] tracking-[0.24em] text-eng-ink-faint">
          SEALED MASS / SOLAR UNITS
        </div>
        <div className="mt-4">
          <Sparkline data={flux} />
          <div className="mt-1 flex justify-between text-[9px] tracking-[0.2em] text-eng-ink-faint">
            <span>FIELD FLUX</span>
            <span>DISK</span>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <Gauge
            label="SPECTRAL DRIFT"
            value={engine.spectral}
            readout={`${(engine.spectral * 100).toFixed(0)}`}
          />
          <Gauge
            label="LENS CURVATURE"
            value={engine.lens}
            readout={`K ${engine.lens.toFixed(2)}`}
            tone="amber"
          />
          <Gauge
            label="FIELD TENSION"
            value={engine.turbulence}
            readout={`${(engine.turbulence * 100).toFixed(0)}%`}
            tone="amber"
          />
        </div>
        <div className="mt-4">
          <Rail />
        </div>
        <p className="mt-3 text-[10px] leading-relaxed tracking-[0.14em] text-eng-ink-faint">
          THE OFFERING AT THE APEX OPENS THE HORIZON AND ACCEPTS THE BRIEF. UNTIL THEN, NOTHING
          CROSSES.
        </p>
      </Bracket>
    </div>
  );
}
