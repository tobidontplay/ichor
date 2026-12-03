/**
 * The engine interior shell. Lazy-mounts the single kept interior (Tomography
 * Radar) behind a spatial tilt plane that tracks the cursor, and returns the
 * visitor to the shaft through the chassis.
 *
 * The interior has two acts. The plunge itself drives the scan: the visitor's
 * descent lowers the scan plane through the subject. Past SPATIAL_PLUNGE the
 * lens switches from the PRODUCT scan to the terrain lenses.
 */
import { Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ClientOnly } from "@tanstack/react-router";
import { ENGINES, SPATIAL_PLUNGE } from "./engines";
import { exitEngine, shaft } from "./engine";
import { rite } from "./rite";
import { pointer } from "./pointer";
import { useFrame } from "./useFrame";
import { preloadEngine } from "./gl/engine-preload";
import { useApotheosis } from "./engines/radar/lib/store";
import { TERRAIN_ORDER } from "./engines/radar/lib/lenses";
import { EngineChassis } from "./ui/EngineChassis";
import { EngineOrientation } from "./ui/EngineOrientation";

const Radar = lazy(() =>
  import("@/experience/engines/radar/terminal").then((m) => ({ default: m.Terminal })),
);
const Prism = lazy(() =>
  import("@/experience/engines/prism/PrismStage").then((m) => ({ default: m.PrismStage })),
);
const Mercury = lazy(() => import("@/experience/engines/mercury/MercuryMount"));
const Vault = lazy(() =>
  import("@/experience/engines/vault/VaultStage").then((m) => ({ default: m.VaultStage })),
);

const MOUNTS: Record<string, React.LazyExoticComponent<() => ReactNode>> = {
  prism: Prism,
  mercury: Mercury,
  radar: Radar,
  vault: Vault,
};

/**
 * When an Implementation Lens is live the whole instrument overlay projects
 * into a soft 3D plane that tracks the cursor. Transform-only, disabled for
 * reduced motion, narrow viewports and coarse pointers.
 */
function SpatialTilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useRef(false);
  useEffect(() => {
    enabled.current = window.matchMedia("(pointer: fine) and (min-width: 900px)").matches;
  }, []);
  useFrame(() => {
    const el = ref.current;
    if (!el || !enabled.current || shaft.reduced || !pointer.hasMoved) return;
    const tx = (pointer.nx - 0.5) * 2;
    const ty = (pointer.ny - 0.5) * 2;
    const rx = -ty * 2.2;
    const ry = tx * 2.8;
    el.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  });
  return (
    <div
      ref={ref}
      className="absolute inset-0 will-change-transform"
      // flattened, never preserve-3d: inside a 3D context Chrome interleaves
      // the canvas and the HUD by depth, so the dock buttons intermittently
      // lose hit-testing under tilt. One plane, DOM order on top.
      style={{ transformOrigin: "50% 50%" }}
    >
      {children}
    </div>
  );
}

function Spooling({ name }: { name: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#1a1106]">
      <span className="font-mono text-[10px] tracking-[0.42em] text-eng-cyan/80">
        SPOOLING {name}
      </span>
    </div>
  );
}

/**
 * The plunged state. Once the viewer pierces the radar horizon its full
 * instrument suite takes the entire viewport. Retracting is a backward scroll
 * (or the chassis RETRACT / Escape).
 */
export function EngineInterior() {
  const layer = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasUp = useRef(false);
  const fadeStart = useRef(0);
  const actRef = useRef<"product" | "spatial" | null>(null);
  const [armed, setArmed] = useState<Set<number>>(new Set());
  const [active, setActive] = useState(-1);
  const [live, setLive] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [orienting, setOrienting] = useState(false);
  const seenRef = useRef<Set<number>>(new Set());
  const resolvedRef = useRef(false);
  const scanInitRef = useRef<Set<number>>(new Set());

  useFrame(() => {
    const i = shaft.lock >= 0 ? shaft.lock : shaft.inside;
    const p = shaft.plunge;
    const el = layer.current;
    if (el) {
      // the organism gate: the layer tracks the plunge, so the dark backing
      // veils the shaft as the membrane stretches, never as a cut
      const shown = p > 0.001;
      el.style.opacity = `${Math.min(1, p * 1.35)}`;
      el.style.visibility = shown ? "visible" : "hidden";
      el.style.pointerEvents = p > 0.86 ? "auto" : "none";
      // scale plus a cheap saturation ramp; no animated blur() here
      el.style.transform = `scale(${1.16 - 0.16 * p})`;
    }

    // the radar bridge: the plunge drives the scan plane down through the
    // subject, and crossing SPATIAL_PLUNGE hands the lens to the terrain acts.
    // When the visitor is parked (no plunge motion) the instrument's own
    // depth slider stays in control.
    if (i === 2) {
      const s = useApotheosis.getState();
      // every fresh entry opens with the scan plane at a lit depth, so the
      // lattice reads gold instead of a dormant black, until the plunge moves it
      if (!scanInitRef.current.has(1)) {
        scanInitRef.current.add(1);
        s.setScanDepth(0.35);
      }
      const moving =
        Math.abs(shaft.plungeVel) > 0.0005 || Math.abs(shaft.plungeTarget - shaft.plunge) > 0.01;
      // the plunge sweeps the scan plane down through the subject, but never
      // all the way to the floor: a fully bottomed plane leaves every voxel
      // dormant and the lattice reads black, so map the plunge into a lit band
      if (moving) s.setScanDepth(0.05 + p * 0.3);
      const act = p >= SPATIAL_PLUNGE ? "spatial" : "product";
      if (act !== actRef.current) {
        actRef.current = act;
        if (act === "spatial") s.setLens(TERRAIN_ORDER[0]!);
        else s.setLens("product");
      }
    }

    // the engine content only resolves once the membrane is fully stretched
    const inInterior = rite.insideEngine === 1 || rite.plunge > 0.6;
    const shouldResolve = resolvedRef.current ? p > 0.02 : inInterior || p > 0.6;
    resolvedRef.current = shouldResolve;
    if (shouldResolve !== resolved) setResolved(shouldResolve);

    if (i !== active) {
      setActive(i);
      // a fresh entry: offer the orientation plate the first time only
      if (i >= 0 && resolved && p > 0.12 && !seenRef.current.has(i)) setOrienting(true);
    }
    if (p < 0.05 && orienting) setOrienting(false);

    // warm the chunk while the viewer is still approaching the threshold
    if (i >= 0 && !armed.has(i)) preloadEngine(i, ENGINES[i]);
    else if (shaft.lock < 0) {
      for (let k = 0; k < ENGINES.length; k++) {
        const def = ENGINES[k]!;
        if (def.onPath && def.hasInterior && Math.abs(shaft.altitude - def.altitude) < 0.09)
          preloadEngine(k, def);
      }
    }
    if (i >= 0 && p > 0.02 && !armed.has(i)) {
      setArmed((prev) => new Set(prev).add(i));
    }
    // only draw an engine while it is actually on screen, so a retracted
    // interior costs nothing on the GPU
    const shouldLive = p > 0.004;
    if (shouldLive !== live) setLive(shouldLive);

    // The engine canvas presents its first frames before the interior has
    // drawn anything, and a fresh opaque WebGL canvas is black. Hold the
    // content at zero opacity until the canvas is in the DOM, then fade the
    // interior in over the gold backing so the pierce never shows a black
    // frame. The Spooling fallback sits outside this wrapper and stays visible
    // while the chunk loads.
    const nowUp = document.querySelectorAll("canvas").length > 1;
    if (nowUp !== canvasUp.current) {
      canvasUp.current = nowUp;
      if (nowUp) fadeStart.current = performance.now();
    }
    const c = contentRef.current;
    if (canvasUp.current && c) {
      const t = performance.now() - fadeStart.current;
      c.style.opacity = t >= 300 ? "1" : String(t / 300);
    }
  });

  const retract = useCallback(() => {
    exitEngine();
  }, []);

  const dismissOrientation = useCallback(() => {
    setOrienting(false);
    if (active >= 0) seenRef.current.add(active);
  }, [active]);

  const engine = active >= 0 ? ENGINES[active] : null;

  return (
    <div
      ref={layer}
      data-engine-interior=""
      className="fixed inset-0 z-[160] origin-center"
      style={{ opacity: 0, visibility: "hidden", contain: "layout paint" }}
    >
      {/* the backing is gold, never dark, so the layer can only ever read as
          liquid over the scene, never as a black frame. the full-screen
          membrane now lives at top level (below this layer) so a compositor
          hiccup during the engine mount can never expose the void backdrop. */}
      <div
        className="absolute inset-0"
        style={{
          background:
            engine?.id === "prism"
              ? "radial-gradient(110% 90% at 50% 45%, rgba(16,34,46,0.98), rgba(8,12,17,0.98) 65%, rgba(2,2,4,1))"
              : engine?.id === "mercury"
                ? "radial-gradient(120% 90% at 50% 50%, rgba(255,176,84,0.96), rgba(199,123,34,0.6) 50%, rgba(120,70,20,0.55) 82%)"
                : engine?.id === "radar"
                  ? "radial-gradient(110% 90% at 50% 50%, rgba(12,25,20,0.98), rgba(5,10,9,0.98) 68%, rgba(2,2,4,1))"
                  : "radial-gradient(110% 90% at 50% 50%, rgba(32,16,13,0.98), rgba(8,5,5,0.98) 64%, rgba(2,2,4,1))",
        }}
      />
      {engine && live && resolved && (
        <div className="pointer-events-none absolute left-6 top-6 z-[180] max-w-[260px] font-mono">
          <div className="text-[10px] tracking-[0.3em] text-white/65">ENGINE {engine.index}</div>
          <div className="mt-2 text-xl tracking-[0.14em] text-[#e0a758]">{engine.name}</div>
          <div className="mt-2 text-xs leading-relaxed text-white/55">{engine.read}</div>
        </div>
      )}
      {engine && armed.has(active) && live && resolved && MOUNTS[engine.id] && (
        <div
          key={engine.id}
          className="absolute inset-0 overflow-hidden"
          style={{ animation: "eng-reveal 0.5s ease-out both" }}
        >
          <SpatialTilt>
            <ClientOnly fallback={<Spooling name={engine.name} />}>
              <Suspense fallback={<Spooling name={engine.name} />}>
                <div ref={contentRef} className="absolute inset-0" style={{ opacity: 0 }}>
                  {(() => {
                    const Mount = MOUNTS[engine.id];
                    return Mount ? <Mount /> : null;
                  })()}
                </div>
              </Suspense>
            </ClientOnly>
          </SpatialTilt>
        </div>
      )}

      {engine && live && resolved && (
        <>
          <EngineChassis
            engine={engine}
            i={active}
            onRetract={retract}
            onHelp={() => setOrienting(true)}
          />
          {orienting && (
            <EngineOrientation
              engine={engine}
              i={active}
              onEnter={dismissOrientation}
              onRetract={retract}
            />
          )}
        </>
      )}
    </div>
  );
}
