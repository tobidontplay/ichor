import { useEffect, useRef, useState } from "react";
import { clamp, LENS_LABEL, onPhase, rite, smooth, THRESHOLDS, type Phase } from "../rite";

const SYSTEM_LINES = [
  "APX KERNEL 9.4.1",
  "INPUT INTK",
  "TELEMETRY LINK",
  "ICHOR FLOW STABLE",
  "ASCENT CHANNEL OPEN",
];

// Cold cyan instrumentation reading a living golden body.
// Every value here is written straight to the DOM from the frame loop.
export function Instrument() {
  const [phase, setPhaseState] = useState<Phase>(rite.phase);

  const lines = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLSpanElement>(null);
  const temp = useRef<HTMLSpanElement>(null);
  const dens = useRef<HTMLSpanElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const phaseOut = useRef<HTMLSpanElement>(null);
  const sealOut = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const off = onPhase((p) => setPhaseState(p));
    return () => {
      off();
    };
  }, []);

  useEffect(() => {
    let raf = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);

      if (lines.current) {
        const children = Array.from(lines.current.children) as HTMLElement[];
        children.forEach((el, i) => {
          const local = clamp((rite.bootDone - i * 0.13) / 0.22);
          el.style.clipPath = `inset(0 ${(1 - local) * 100}% 0 0)`;
          el.style.opacity = String(0.25 + local * 0.75);
        });
        lines.current.style.opacity = String(
          clamp(rite.bootDone * 1.4) *
            (rite.phase === "ascent" || rite.phase === "summit" ? 0.35 : 1),
        );
      }

      const on = rite.bootDone;
      // the readout is alive from the first dust, not only once the vein is
      // formed, so the birth carries PHASE COALESCE / DENSITY / ICHOR FLOW
      const hudOn = Math.max(on, smooth(0.0, 0.6, rite.coalesce));
      if (hud.current)
        hud.current.style.opacity = String(clamp(hudOn * 1.2) * (1 - rite.afterimage * 0.85));
      if (flow.current) flow.current.textContent = (rite.flow * 8.42).toFixed(2);
      if (temp.current) temp.current.textContent = `${Math.round(612 + rite.temp * 1188)}K`;
      if (dens.current) dens.current.textContent = rite.density.toFixed(3);
      if (alt.current)
        alt.current.textContent = String(Math.round(rite.altitude * 9840)).padStart(4, "0");
      if (phaseOut.current) phaseOut.current.textContent = rite.phase.toUpperCase();
      if (sealOut.current) {
        const t = THRESHOLDS[rite.nearIndex];
        if (rite.lock >= 0) {
          const e = THRESHOLDS[rite.lock];
          sealOut.current.textContent =
            rite.plunge > 0.6
              ? `INTERIOR RESIDENT / ${e ? e.label : ""}`
              : `PIERCING HORIZON / ${Math.round(rite.plunge * 100)}%`;
        } else {
          sealOut.current.textContent =
            rite.nearSeal > 0.05 && t
              ? `${t.label} GATE ${(rite.membrane * 100).toFixed(0)}%`
              : rite.altitude > 0.9
                ? "THE FORGE IN RANGE"
                : "CHANNEL CLEAR";
        }
      }

      if (hint.current) {
        if (rite.phase === "choice" && rite.path) {
          hint.current.textContent = `SCROLL TO ASCEND : ${LENS_LABEL[rite.path]} LENS SEALED`;
          hint.current.style.opacity = String(clamp(rite.sealLock * 1.5));
        } else {
          hint.current.textContent = "SCROLL TO ASCEND";
          hint.current.style.opacity = String(
            rite.phase === "ascent" && rite.altitude < 0.04 ? clamp(rite.bootDone * 1.2) : 0,
          );
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const bootish = phase === "void" || phase === "coalesce" || phase === "choice";

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none font-mono text-[10px] tracking-[0.28em] text-instrument">
      {/* system text, written by the gold as the vein stabilises */}
      <div
        ref={lines}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 space-y-1.5 text-center"
      >
        {SYSTEM_LINES.map((l) => (
          <div key={l} className="ichor-line whitespace-nowrap">
            {l}
          </div>
        ))}
      </div>

      {/* the instrument */}
      <div ref={hud} className="absolute inset-0 opacity-0">
        <div className="absolute left-8 top-8 space-y-1">
          <div className="bracket-tl h-4 w-6" />
          <div>
            ICHOR FLOW{" "}
            <span ref={flow} className="text-instrument-bright">
              0.00
            </span>
          </div>
          <div>
            ICHOR TEMP{" "}
            <span ref={temp} className="text-instrument-bright">
              612K
            </span>
          </div>
        </div>
        <div className="absolute right-8 top-8 space-y-1 text-right">
          <div className="ml-auto bracket-tr h-4 w-6" />
          <div>
            PHASE{" "}
            <span ref={phaseOut} className="text-instrument-bright">
              VOID
            </span>
          </div>
          <div>
            DENSITY{" "}
            <span ref={dens} className="text-instrument-bright">
              0.000
            </span>
          </div>
        </div>
        <div className="absolute bottom-8 right-8 text-right">
          <div>
            ALT{" "}
            <span ref={alt} className="text-instrument-bright">
              0000
            </span>{" "}
            M
          </div>
          <div ref={sealOut} className="mt-1 text-instrument/70">
            CHANNEL CLEAR
          </div>
        </div>
      </div>

      {(phase === "ascent" || phase === "choice") && (
        <div ref={hint} className="absolute inset-x-0 bottom-24 text-center opacity-0">
          SCROLL TO ASCEND
        </div>
      )}

      {phase === "choice" && (
        <>
          <div className="absolute left-[22.5%] top-[56%] -translate-x-1/2 -translate-y-1/2 text-center">
            <div className="text-[10px] tracking-[0.3em] text-instrument-bright">FOUNDER</div>
            <div className="mx-auto mt-1 max-w-[190px] text-[8px] leading-relaxed text-instrument/60">
              I COMMISSION ENVIRONMENTS
            </div>
          </div>
          <div className="absolute right-[22.5%] top-[56%] translate-x-1/2 -translate-y-1/2 text-center">
            <div className="text-[10px] tracking-[0.3em] text-instrument-bright">ENGINEER</div>
            <div className="mx-auto mt-1 max-w-[190px] text-[8px] leading-relaxed text-instrument/60">
              I BUILD WITH THE FRAMEWORK
            </div>
          </div>
        </>
      )}

      {phase === "afterimage" && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
          <div className="ichor-line">THE OFFERING WAS TAKEN</div>
          <div className="mt-3 text-instrument/50">APOTHEOSIS ICHOR : THE GOLDEN RITE</div>
          <div className="mx-auto mt-6 max-w-[360px] text-[9px] leading-relaxed text-instrument/60">
            You have not filled out a form. You have fed a singularity.
          </div>
        </div>
      )}

      {bootish && (
        <div className="absolute inset-x-0 bottom-4 text-center text-[9px] text-instrument/60">
          CLICK TO QUICKEN THE RITE
        </div>
      )}
    </div>
  );
}
