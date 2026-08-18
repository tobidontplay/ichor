/**
 * Mercury HUD instrument shell. Owns the active lens, stage, and compress
 * state; composes the lazy stage canvas with control and telemetry columns
 * on a shared frame tick.
 */
import { AnimatePresence, motion } from "./motion";
import { lazy, Suspense, useEffect, useState } from "react";
import { ClientOnly } from "@tanstack/react-router";

import { LENSES, LensId, NEUTRAL, set, setLens, targets } from "../core/state";
import { ControlColumn, TelemetryColumn } from "./lensPanels";
import { useTicker } from "./primitives";

const MercuryStage = lazy(() => import("../MercuryStage"));

const STAGES = [
  { id: 1, code: "01", name: "FLOW" },
  { id: 2, code: "02", name: "STRESS" },
  { id: 3, code: "03", name: "SINGULARITY" },
];

function Crosshairs() {
  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
      <span className="hud-cross hud-cross-tl" />
      <span className="hud-cross hud-cross-tr" />
      <span className="hud-cross hud-cross-bl" />
      <span className="hud-cross hud-cross-br" />
      <span className="hud-scanline" />
    </div>
  );
}

function StillFrame() {
  return (
    <div className="hud-still">
      <span className="hud-still-orb" />
      <span className="hud-still-label">INITIALISING MERCURY VOLUME</span>
    </div>
  );
}

export default function Instrument() {
  const [lens, setActiveLens] = useState<LensId>("allocator");
  const [stage, setStage] = useState(1);
  const [compressed, setCompressed] = useState(false);
  const tick = useTicker(1000);
  const meta = LENSES.find((l) => l.id === lens)!;

  useEffect(() => {
    setLens(lens);
    if (compressed) targets.magnet = 1;
  }, [lens, compressed]);

  const compress = () => {
    const next = !compressed;
    setCompressed(next);
    setStage(next ? 3 : 1);
    set("magnet", next ? 1 : 0);
    if (next) {
      targets.wave = 0.05;
      targets.spike = 0.05;
    } else {
      Object.assign(targets, NEUTRAL);
      setLens(lens);
    }
  };

  return (
    <div className="hud-shell">
      <div className="hud-canvas">
        <ClientOnly fallback={<StillFrame />}>
          <Suspense fallback={<StillFrame />}>
            <MercuryStage lens={lens} />
          </Suspense>
        </ClientOnly>
      </div>

      <Crosshairs />

      <header className="hud-dock">
        <div className="hud-brand">
          <span className="hud-brand-mark" aria-hidden />
          <div>
            <h1 className="hud-brand-name">MERCURY / LOGIC ENGINE</h1>
            <p className="hud-brand-sub">SOLID ENGRAVING / GOLD TOPOLOGY</p>
          </div>
        </div>

        <nav className="hud-lenses" aria-label="Use case lenses">
          {LENSES.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={l.id === lens}
              onClick={() => {
                setActiveLens(l.id);
                if (compressed) {
                  setCompressed(false);
                  setStage(1);
                }
              }}
              className={`hud-lens ${l.id === lens ? "is-active" : ""}`}
            >
              <span className="hud-lens-index">LENS {l.index}</span>
              <span className="hud-lens-name">{l.name}</span>
              <span className="hud-lens-domain">{l.domain}</span>
            </button>
          ))}
        </nav>

        <div className="hud-stagemark">
          <span className="hud-code">STAGE</span>
          <span className="hud-stagemark-value">{String(stage).padStart(2, "0")}</span>
        </div>
      </header>

      <AnimatePresence mode="wait">
        <motion.aside
          key={`ctl-${lens}`}
          initial={{ opacity: 0, x: -18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="hud-column hud-column-left"
        >
          <ControlColumn lens={lens} />
        </motion.aside>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.aside
          key={`tlm-${lens}`}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 18 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="hud-column hud-column-right"
        >
          <TelemetryColumn lens={lens} />
        </motion.aside>
      </AnimatePresence>

      <footer className="hud-rail">
        <div className="hud-rail-stages">
          {STAGES.map((s) => (
            <span key={s.id} className={`hud-rail-stage ${s.id === stage ? "is-active" : ""}`}>
              <span className="hud-code">{s.code}</span>
              {s.name}
            </span>
          ))}
        </div>

        <div className="hud-rail-meta">
          <span className="hud-code">{meta.readout}</span>
          <span className="hud-signal">{meta.value}</span>
          <span className="hud-code">FRAME {String((tick * 60) % 99999).padStart(5, "0")}</span>
        </div>

        <button
          type="button"
          onClick={compress}
          aria-pressed={compressed}
          className={`hud-compress ${compressed ? "is-active" : ""}`}
        >
          <span className="hud-trigger-bracket">[</span>
          {compressed ? "RELEASE_VOLUME" : "COMPRESS_TO_SINGULARITY"}
          <span className="hud-trigger-bracket">]</span>
        </button>
      </footer>
    </div>
  );
}
