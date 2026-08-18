/**
 * Prism HUD instrument shell. Owns lens state via useInstrument, gates the
 * WebGL canvas on adapter checks, and composes dock, rails, lens overlays,
 * and the liquefaction trigger. Mounted as a fullscreen overlay: progress is
 * driven from rite.plunge by the engine bridge, not by window scroll.
 */
import { ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useEffect, useState } from "react";
import { LensDock } from "./hud/LensDock";
import type { LensId } from "./instrument/lenses";
import { LiquefactionTrigger } from "./hud/LiquefactionTrigger";
import { BeamMeters, IngestHistogram, TelemetryBadge, TimelineRail } from "./hud/Rails";
import { Reticles } from "./hud/Reticles";
import { MemoryGuardOverlay } from "./hud/lenses/MemoryGuard";
import { SentimentWireOverlay } from "./hud/lenses/SentimentWire";
import { ZkProofOverlay } from "./hud/lenses/ZkProof";
import { useInstrument } from "./instrument/useInstrument";

const PrismCanvas = lazy(() => import("./PrismCanvas"));

function detectWebgl() {
  try {
    const c = document.createElement("canvas");
    const gl =
      c.getContext("webgl2") ?? c.getContext("webgl") ?? c.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

function pickTexSize() {
  const mem = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const narrow = window.innerWidth < 900;
  if (narrow || cores <= 4 || mem <= 4) return 128; // 16,384 particles
  if (cores <= 8) return 176; // 30,976 particles
  return 224; // 50,176 particles
}

function Unavailable() {
  return (
    <div className="flex size-full items-center justify-center">
      <div className="hairline max-w-md bg-eng-surface p-6 backdrop-blur-md">
        <div className="flex items-baseline justify-between border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-gold">WEBGL_UNAVAILABLE</span>
          <span className="label-micro">CODE 0x02</span>
        </div>
        <p className="mt-3 text-[11px] leading-[1.7] text-eng-ink-dim">
          The optical core requires a hardware graphics adapter. This viewport has no adapter
          available, so the prism cannot be rasterized here. Instrumentation remains live.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-y-2">
          {[
            ["ADAPTER", "NOT_PRESENT"],
            ["FALLBACK", "HUD_ONLY"],
            ["PARTICLES", "SUSPENDED"],
            ["STATE", "COLD"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="label-micro">{k}</dt>
              <dd className="tabular text-[10px] text-eng-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function CanvasBoot({ lens }: { lens: LensId }) {
  const [state, setState] = useState<{ ok: boolean; texSize: number } | null>(null);
  useEffect(() => {
    setState({ ok: detectWebgl(), texSize: pickTexSize() });
  }, []);
  if (!state) return null;
  if (!state.ok) return <Unavailable />;
  return (
    <Suspense fallback={null}>
      <PrismCanvas lens={lens} texSize={state.texSize} />
    </Suspense>
  );
}

export function Instrument() {
  const { lens, setLens, config, progress, liquid, liquefying, toggleLiquefaction, reducedMotion } =
    useInstrument();

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden bg-eng-void-deep">
      {/* 3D volume */}
      <div className="pointer-events-auto absolute inset-0">
        <ClientOnly fallback={null}>
          <CanvasBoot lens={lens} />
        </ClientOnly>
      </div>

      {/* measurement layer */}
      <Reticles />

      {/* lens apparatus */}
      <div key={lens} className="absolute inset-0">
        {lens === "memory" && <MemoryGuardOverlay />}
        {lens === "zk" && <ZkProofOverlay />}
        {lens === "sentiment" && <SentimentWireOverlay />}
      </div>

      {/* top dock */}
      <header className="pointer-events-none absolute inset-x-4 top-4 z-20 flex flex-col gap-3 md:inset-x-6 md:top-5">
        <div className="flex items-baseline justify-between">
          <h1 className="text-[11px] tracking-[0.3em] text-eng-ink">
            HYPER-DIMENSIONAL INGESTION PRISM
          </h1>
          <span className="label-micro hidden sm:inline">APOTHEOSIS BLUEPRINT / REV 04</span>
        </div>
        <LensDock lens={lens} setLens={setLens} />
      </header>

      {/* left rail */}
      <div className="absolute left-4 top-1/2 hidden -translate-y-1/2 md:block lg:left-6 xl:top-[46%]">
        {lens === "raw" && <IngestHistogram />}
      </div>

      {/* right rail */}
      <div className="absolute right-4 top-1/2 hidden -translate-y-1/2 md:block lg:right-6 xl:top-[46%]">
        {lens === "raw" && <BeamMeters />}
      </div>

      {/* bottom instrumentation */}
      <footer className="pointer-events-none absolute inset-x-4 bottom-4 z-20 flex flex-col gap-4 md:inset-x-6 md:bottom-5">
        <div className="flex items-end justify-between gap-4">
          <TelemetryBadge config={config} />
          <LiquefactionTrigger active={liquefying} liquid={liquid} onToggle={toggleLiquefaction} />
          <div className="hidden flex-col items-end gap-1 sm:flex">
            <span className="label-micro">OPTICAL EXPLANATION</span>
            <p className="max-w-[280px] text-right text-[9px] leading-[1.6] text-eng-ink-dim">
              {config.optic}
            </p>
          </div>
        </div>
        <TimelineRail progress={progress} />
        <div className="flex items-baseline justify-between">
          <span className="label-micro">
            {reducedMotion ? "REDUCED MOTION / HERO POSE" : "PHYSICS LIVE / FIXED TIMESTEP"}
          </span>
          <span className="label-micro">
            SCROLL TO ADVANCE STAGE / {(progress * 100).toFixed(0).padStart(3, "0")}%
          </span>
        </div>
      </footer>
    </div>
  );
}
