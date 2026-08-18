/**
 * Terminal entry for the radar. Lazy-loads the scene, mounts the HUD,
 * and layers classified scanline grain over the viewport.
 */
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import { Hud } from "./hud";

const Scene = lazy(() => import("./scene").then((m) => ({ default: m.Scene })));

function Booting() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <span className="cursor-blink font-mono text-[11px] uppercase tracking-telemetry text-eng-ink-faint">
        INITIALIZING VOXEL LATTICE
      </span>
    </div>
  );
}

export function Terminal() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-void">
      <ClientOnly fallback={<Booting />}>
        <Suspense fallback={<Booting />}>
          <Scene />
        </Suspense>
      </ClientOnly>
      <Hud />
      {/* fine scanline grain for classified feel, with a dark aperture grille */}
      <div
        className="pointer-events-none absolute inset-0 z-20 opacity-[0.05]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.5) 3px), repeating-linear-gradient(90deg, transparent, transparent 3px, rgba(2,2,4,0.35) 4px)",
        }}
        aria-hidden="true"
      />
    </div>
  );
}
