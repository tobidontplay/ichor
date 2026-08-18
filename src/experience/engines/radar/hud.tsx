/**
 * The radar HUD. Lens dock, system metrics, telemetry feed, pipeline
 * status, depth slider, and the title mark over the voxel field.
 */

import { useEffect, useState } from "react";
import { Activity, Box, Crosshair, Network, RefreshCw } from "lucide-react";
import { useApotheosis } from "./lib/store";
import { LENSES, LENS_ORDER, type LensId } from "./lib/lenses";
import { useBrief, useTelemetry } from "./lib/telemetry";
import { VOXEL_COUNT } from "./voxel-field";

const LENS_ICON = {
  product: Box,
  defense: Crosshair,
  city: Network,
  seismic: Activity,
} as const;

function panelIn(delay: number): React.CSSProperties {
  return {
    animation: "hud-in 0.9s cubic-bezier(0.16,1,0.3,1) both",
    animationDelay: `${delay}s`,
  };
}

/* ---------------- Lens Dock ---------------- */
function LensDock() {
  const lens = useApotheosis((s) => s.lens);
  const setLens = useApotheosis((s) => s.setLens);

  return (
    <div
      className="pointer-events-auto absolute left-1/2 top-6 flex -translate-x-1/2 items-center gap-2 rounded-md p-2 armored-glass"
      style={panelIn(0.2)}
    >
      {LENS_ORDER.map((id) => {
        const Icon = LENS_ICON[id];
        const active = lens === id;
        const cfg = LENSES[id];
        return (
          <button
            key={id}
            onClick={() => setLens(id)}
            className="group relative flex h-11 w-11 items-center justify-center rounded-[3px] border transition-transform duration-100 active:scale-90"
            style={{
              borderColor: active ? cfg.hex : "var(--eng-hairline)",
              background: active
                ? `color-mix(in oklab, ${cfg.hex} 14%, transparent)`
                : "transparent",
              boxShadow: active
                ? `0 0 22px -4px ${cfg.hex}, inset 0 0 12px -6px ${cfg.hex}`
                : "none",
            }}
            aria-label={cfg.name}
          >
            <Icon
              size={20}
              strokeWidth={active ? 2 : 1.4}
              style={{ color: active ? cfg.hex : "var(--eng-ink-faint)" }}
            />
            <span
              className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] uppercase tracking-telemetry opacity-0 transition-opacity duration-150 group-hover:opacity-100"
              style={{ color: cfg.hex }}
            >
              {cfg.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------- System Metrics : top-left ---------------- */
function SystemMetrics() {
  const fps = useApotheosis((s) => s.fps);
  const scanDepth = useApotheosis((s) => s.scanDepth);
  const lens = useApotheosis((s) => s.lens);

  const rows = [
    { label: "VOXEL_LATTICE", value: VOXEL_COUNT.toLocaleString("en-US") },
    { label: "RENDER_RATE", value: `${fps} FPS` },
    { label: "SCAN_DEPTH", value: `${(scanDepth * 100).toFixed(1)}%` },
    { label: "ACTIVE_LENS", value: LENSES[lens].designation },
    { label: "PROJECTION", value: "PERSPECTIVE/42" },
  ];

  return (
    <div
      className="pointer-events-none absolute left-6 top-6 w-56 rounded-md p-4 armored-glass"
      style={panelIn(0.5)}
    >
      <HeaderLabel>SYSTEM METRICS</HeaderLabel>
      <div className="mt-3 flex flex-col gap-2">
        {rows.map((r) => (
          <Row key={r.label} label={r.label} value={r.value} />
        ))}
      </div>
    </div>
  );
}

/* ---------------- Telemetry Feed : top-right ---------------- */
function TelemetryFeed() {
  const lens = useApotheosis((s) => s.lens);
  const rows = useTelemetry(lens);
  const cfg = LENSES[lens];

  return (
    <div
      className="pointer-events-none absolute right-6 top-6 w-60 rounded-md p-4 armored-glass"
      style={panelIn(0.7)}
    >
      <div className="flex items-center justify-between">
        <HeaderLabel color={cfg.hex}>{cfg.name} FEED</HeaderLabel>
        <span className="h-1.5 w-1.5 rounded-full cursor-blink" style={{ background: cfg.hex }} />
      </div>
      <div className="mt-3 flex flex-col gap-2">
        {rows.map((r) => (
          <Row key={r.label} label={r.label} value={r.value} color={cfg.hex} />
        ))}
      </div>
    </div>
  );
}

/* ---------------- Pipeline Status : bottom-left ---------------- */
function PipelineStatus() {
  const pipeline = useApotheosis((s) => s.pipeline);
  const triggerDissolve = useApotheosis((s) => s.triggerDissolve);
  const dissolveActive = useApotheosis((s) => s.dissolveActive);
  const target = useApotheosis((s) => s.target);
  const brief = useBrief();

  return (
    <div
      className="pointer-events-auto absolute bottom-6 left-6 w-72 rounded-md p-4 armored-glass"
      style={panelIn(0.9)}
    >
      <HeaderLabel>PIPELINE STATUS</HeaderLabel>
      <div className="mt-3 flex items-baseline gap-2 font-mono text-sm">
        <span className="text-eng-ink-faint">STATUS:</span>
        <span className="text-eng-ink">{pipeline}</span>
        <span className="cursor-blink text-eng-ink">_</span>
      </div>
      {target && (
        <div className="mt-1 font-mono text-xs text-eng-ink/80">
          TARGET_LOCK: CONFIRMED / {target.id}
        </div>
      )}
      <div className="mt-2 truncate font-mono text-[10px] uppercase tracking-telemetry text-eng-ink-faint">
        {"> "}
        {brief}
      </div>
      <button
        onClick={triggerDissolve}
        disabled={dissolveActive}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-[3px] border border-eng-hairline bg-transparent py-2.5 font-mono text-[10px] uppercase tracking-telemetry text-eng-ink/90 transition-all duration-100 hover:border-eng-ink/40 hover:bg-eng-ink/[0.04] active:scale-[0.98] disabled:opacity-40"
      >
        <RefreshCw size={12} className={dissolveActive ? "animate-spin" : ""} />
        RESTART/APOTHEOSIS/PIPELINE
      </button>
    </div>
  );
}

/* ---------------- Depth Slider : bottom-center ---------------- */
function DepthSlider() {
  const lens = useApotheosis((s) => s.lens);
  const scanDepth = useApotheosis((s) => s.scanDepth);
  const setScanDepth = useApotheosis((s) => s.setScanDepth);
  const cfg = LENSES[lens];

  const readout = () => {
    if (lens === "product")
      return `LAYER ${String(1 + Math.round(scanDepth * 5)).padStart(2, "0")} / 06`;
    if (lens === "defense") return `${(scanDepth * 1.2).toFixed(2)} KM ALT`;
    if (lens === "city") return `-${(scanDepth * 18).toFixed(1)} M`;
    return `-${(scanDepth * 24).toFixed(1)} KM`;
  };

  return (
    <div
      className="pointer-events-auto absolute bottom-6 left-1/2 w-[440px] max-w-[80vw] -translate-x-1/2 rounded-md p-4 armored-glass"
      style={panelIn(1.1)}
    >
      <div className="flex items-center justify-between">
        <HeaderLabel color={cfg.hex}>{cfg.scanLabel}</HeaderLabel>
        <span className="font-mono text-xs" style={{ color: cfg.hex }}>
          {readout()}
        </span>
      </div>
      <div className="relative mt-3 h-2">
        <div className="absolute inset-0 rounded-full border border-eng-hairline bg-eng-void/40" />
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${scanDepth * 100}%`,
            background: `linear-gradient(90deg, transparent, ${cfg.hex})`,
            boxShadow: `0 0 12px -2px ${cfg.hex}`,
          }}
        />
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={scanDepth}
          onChange={(e) => setScanDepth(Number.parseFloat(e.target.value))}
          className="absolute inset-0 w-full cursor-ew-resize opacity-0"
          aria-label={cfg.scanLabel}
        />
        <div
          className="pointer-events-none absolute top-1/2 h-4 w-1 -translate-y-1/2 rounded-full"
          style={{
            left: `calc(${scanDepth * 100}% - 2px)`,
            background: cfg.hex,
            boxShadow: `0 0 10px ${cfg.hex}`,
          }}
        />
      </div>
    </div>
  );
}

/* ---------------- Act caption : lower third ---------------- */
function ActCaption() {
  const lens = useApotheosis((s) => s.lens);
  const act = lens === "product" ? "product" : "spatial";
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), 9000);
    return () => clearTimeout(id);
  }, [act]);

  const copy =
    act === "product"
      ? {
          head: "SEE WHAT'S INSIDE.",
          sub: "Pair Ichor with Tomography Radar for layered product inspection.",
        }
      : {
          head: "SPATIAL INTELLIGENCE FOR LAND, AIR, AND SUBSURFACE.",
          sub: "From terrain analysis to defense planning, radar reveals what the eye cannot see.",
        };

  return (
    <div
      key={act}
      className="pointer-events-none absolute inset-x-0 bottom-32 text-center"
      style={{
        opacity: visible ? 1 : 0,
        transition: "opacity 1.2s cubic-bezier(0.16,1,0.3,1)",
        animation: "hud-in 1s cubic-bezier(0.16,1,0.3,1) both",
      }}
    >
      <div className="font-mono text-[11px] uppercase tracking-brief text-eng-ink">{copy.head}</div>
      <div className="mx-auto mt-2 max-w-md font-mono text-[9px] uppercase tracking-telemetry text-eng-ink-faint">
        {copy.sub}
      </div>
    </div>
  );
}

/* ---------------- Title mark ---------------- */
function TitleMark() {
  return (
    <div className="pointer-events-none absolute bottom-6 right-6 text-right" style={panelIn(1.2)}>
      <div className="font-mono text-[10px] uppercase tracking-telemetry text-eng-ink-faint">
        SUB/SURFACE TOMOGRAPHY RADAR
      </div>
      <div className="font-mono text-sm tracking-brief text-eng-ink">APOTHEOSIS</div>
    </div>
  );
}

/* ---------------- shared atoms ---------------- */
function HeaderLabel({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <div
      className="font-mono text-[11px] uppercase tracking-telemetry"
      style={{ color: color ?? "var(--eng-ink-faint)" }}
    >
      {children}
    </div>
  );
}

function Row({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 font-mono text-xs">
      <span className="text-eng-ink-faint">{label}</span>
      <span
        className="micro-flash tabular-nums"
        key={value}
        style={{ color: color ?? "var(--eng-ink)" }}
      >
        {value}
      </span>
    </div>
  );
}

export function Hud() {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 select-none">
      <LensDock />
      <SystemMetrics />
      <TelemetryFeed />
      <PipelineStatus />
      <DepthSlider />
      <ActCaption />
      <TitleMark />
      {/* the one way out: wheel up always hands the plunge back */}
      <div className="absolute inset-x-0 top-24 text-center font-mono text-[9px] uppercase tracking-telemetry text-eng-ink-faint/80">
        SCROLL UP TO ASCEND
      </div>
    </div>
  );
}
