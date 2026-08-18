/**
 * Vault world shell. Lazy-loads the canvas, mounts the lens overlays,
 * and renders header, lens bar and command strip chrome.
 *
 * Two variants:
 *  - "harbinger": the sealed Gamma engine, one disabled HARBINGER lens,
 *    LOCKED UNTIL APEX chrome, gold target 0 (cold sealed spectrum).
 *  - "offering": the unsealed summit singularity, gold target 1 (molten),
 *    minimal chrome: canvas plus a stage header. No lens bar.
 */
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useEffect } from "react";
import { engine } from "./state/engineState";
import { VaultLens } from "./lenses/VaultLens";
import { Label, useTicker } from "./hud/Instruments";

const SingularityCanvas = lazy(() => import("./SingularityCanvas"));

const SPOOL = (
  <div className="absolute inset-0 grid place-items-center">
    <div className="text-[11px] tracking-[0.4em] text-eng-ink-faint">SPOOLING SINGULARITY</div>
  </div>
);

export function SingularityWorld({
  variant = "harbinger",
}: {
  variant?: "harbinger" | "offering";
}) {
  const offering = variant === "offering";
  useTicker(10);

  useEffect(() => {
    engine.goldTarget = offering ? 1 : 0;
  }, [offering]);

  if (offering) {
    return (
      <main className="relative h-full w-full overflow-hidden bg-void">
        <ClientOnly fallback={SPOOL}>
          <Suspense fallback={SPOOL}>
            <SingularityCanvas />
          </Suspense>
        </ClientOnly>
        <header className="pointer-events-none absolute inset-x-0 top-0 z-40 px-6 pt-5">
          <div className="animate-void-boot">
            <div className="display-font text-[13px] text-eng-cyan text-glow">
              STAGE 05 / THE OFFERING
            </div>
            <div className="mt-1 text-[10px] tracking-[0.3em] text-eng-ink-faint">
              GOLDEN SINGULARITY / THE APEX OPENS
            </div>
          </div>
        </header>
      </main>
    );
  }

  const shock = engine.shock;

  return (
    <main className="relative h-full w-full overflow-hidden bg-void">
      <ClientOnly fallback={SPOOL}>
        <Suspense fallback={SPOOL}>
          <SingularityCanvas />
        </Suspense>
      </ClientOnly>

      {/* chrome distortion during shockwave */}
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          opacity: shock > 0 ? 1 : 0,
          background:
            "repeating-linear-gradient(0deg, oklch(0.85 0.16 199 / 0.06) 0 2px, transparent 2px 5px)",
          transform: `scaleY(${1 + shock * 0.02})`,
        }}
      />

      {/* HEADER */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-40 px-6 pt-5">
        <div className="flex items-start justify-between">
          <div className="pointer-events-auto animate-void-boot">
            <div className="display-font text-[13px] text-cyan-hot text-glow">
              STAGE 04 / THE HARBINGER
            </div>
            <div className="mt-1 text-[10px] tracking-[0.3em] text-eng-ink-faint">
              SEALED SINGULARITY / LOCKED UNTIL APEX
            </div>
          </div>

          {/* USE CASE IMPLEMENTATION BAR: the Harbinger has one sealed lens */}
          <div className="pointer-events-auto flex items-stretch gap-px hairline bg-eng-void/60 backdrop-blur-md animate-void-boot">
            <button
              disabled
              aria-pressed
              className="group relative min-w-[190px] px-4 py-3 text-left"
              style={{
                background: "oklch(0.85 0.09 200 / 0.09)",
                boxShadow: "inset 0 -2px 0 var(--cyan)",
              }}
            >
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rotate-45" style={{ background: "var(--cyan)" }} />
                <span className="text-[11px] tracking-[0.2em]" style={{ color: "var(--cyan)" }}>
                  LENS 01 / HARBINGER
                </span>
              </div>
              <div className="mt-1 pl-3.5 text-[9px] tracking-[0.22em] text-eng-ink-faint">
                SEALED / LOCKED UNTIL APEX
              </div>
            </button>
          </div>

          <div className="pointer-events-auto text-right animate-void-boot">
            <Label>CORE FUNCTION</Label>
            <div className="mt-1 max-w-[230px] text-[10px] leading-relaxed tracking-[0.14em] text-eng-ink/70">
              LOCKS HIGH VALUE CAPITAL, TRANSACTION DENSITY AND INSTITUTIONAL ASSETS INTO A DENSE
              EVENT HORIZON.
            </div>
          </div>
        </div>
      </header>

      {/* LENS OVERLAY */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <VaultLens active />
      </div>

      {/* COMMAND STRIP */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-6 pb-5">
        <div className="flex items-end justify-between">
          <div className="pointer-events-auto flex items-center gap-6 text-[9px] tracking-[0.26em] text-eng-ink-faint">
            <span>MASS {engine.mass.toFixed(3)}</span>
            <span>DISK {engine.diskEnergy.toFixed(3)}</span>
            <span>LENS K {engine.lens.toFixed(2)}</span>
            <span>SPECTRUM {(engine.spectral * 100).toFixed(0)}</span>
            <span className="text-cyan-hot animate-hud-flicker">GEODESIC SOLVER NOMINAL</span>
          </div>

          <button
            disabled
            className="pointer-events-auto border px-8 py-3 text-[11px] tracking-[0.34em]"
            style={{
              borderColor: "var(--amber)",
              color: "var(--amber)",
              boxShadow: "0 0 24px color-mix(in oklab, var(--amber) 40%, transparent)",
              background: "color-mix(in oklab, var(--amber) 8%, transparent)",
            }}
          >
            [ HORIZON SEALED / LOCKED UNTIL APEX ]
          </button>

          <div className="pointer-events-auto text-right text-[9px] tracking-[0.26em] text-eng-ink-faint">
            <div>RENDER / RAYMARCHED GEODESICS 150 STEPS</div>
            <div className="mt-1">AWAITING THE APEX / THE OFFERING</div>
          </div>
        </div>
      </footer>
    </main>
  );
}
