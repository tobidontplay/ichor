import { useEffect, useRef, useState } from "react";
import { clamp, LENS_LABEL, onPhase, rite, smooth, THRESHOLDS, type Phase } from "../rite";
import { STRINGS } from "../core/strings";
import { HUD, TYPE } from "../core/tokens";
import { altitudeMeters } from "../core/altitude";

const SYSTEM_LINES = STRINGS.systemLines;
const H = STRINGS.hud;
const SEP = H.separator;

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
  const prompt = useRef<HTMLDivElement>(null);
  const lensOut = useRef<HTMLSpanElement>(null);
  const lensName = useRef<HTMLSpanElement>(null);
  const founderLabel = useRef<HTMLDivElement>(null);
  const engineerLabel = useRef<HTMLDivElement>(null);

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
        // each line etches left to right in turn: rite.etch counts the lines
        // written so far, so line i is revealed by the fraction past i
        children.forEach((el, i) => {
          const local = clamp(rite.etch - i);
          el.style.clipPath = `inset(0 ${(1 - local) * 100}% 0 0)`;
          el.style.opacity = local > 0 ? String(0.35 + local * 0.65) : "0";
        });
        lines.current.style.opacity = String(
          (rite.phase === "ascent" || rite.phase === "summit" ? 0.35 : 1) * (1 - rite.afterimage),
        );
      }

      // the instrument stays off through the whole birth: the void shows only
      // the quicken hint, and the readout fades in after the system lines
      const hudOn = rite.hudIn;
      if (hud.current)
        // the instrument leaves the frame entirely at the afterimage: only
        // the taken copy remains on the void ground
        hud.current.style.opacity = String(clamp(hudOn * 1.2) * (1 - rite.afterimage));
      if (flow.current) flow.current.textContent = (rite.flow * 8.42).toFixed(2);
      if (temp.current) temp.current.textContent = `${Math.round(612 + rite.temp * 1188)}K`;
      if (dens.current) dens.current.textContent = rite.density.toFixed(3);
      if (alt.current)
        alt.current.textContent = String(altitudeMeters(rite.altitude)).padStart(4, "0");
      if (phaseOut.current) phaseOut.current.textContent = H.phaseNames[rite.phase];
      // the sealed lens stays on the instrument for the rest of the rite
      if (lensOut.current) {
        const on = rite.path !== null && (rite.phase !== "choice" || rite.sealLock > 0.5);
        lensOut.current.style.display = on ? "inline" : "none";
        if (on && lensName.current && rite.path)
          lensName.current.textContent = LENS_LABEL[rite.path];
      }
      if (sealOut.current) {
        const t = THRESHOLDS[rite.nearIndex];
        if (rite.lock >= 0) {
          const e = THRESHOLDS[rite.lock];
          sealOut.current.textContent =
            rite.plunge > 0.6
              ? STRINGS.channel.resident(e ? e.label : "")
              : STRINGS.channel.piercing(rite.plunge * 100);
        } else {
          sealOut.current.textContent =
            rite.nearSeal > 0.05 && t
              ? STRINGS.channel.gate(t.label, rite.membrane * 100)
              : rite.altitude > 0.9
                ? STRINGS.channel.forgeInRange
                : STRINGS.channel.clear;
        }
      }

      // the lens labels ride the Ichor lenses: positions arrive per frame from
      // the ChoiceLobes projections into rite.discLabel, in CSS pixels
      const labelOn = rite.discLabelOn * (1 - smooth(0.7, 1.0, rite.sealLock));
      if (founderLabel.current) {
        founderLabel.current.style.left = `${rite.discLabel[0]}px`;
        founderLabel.current.style.top = `${rite.discLabel[1]}px`;
        founderLabel.current.style.opacity = String(labelOn);
      }
      if (engineerLabel.current) {
        engineerLabel.current.style.left = `${rite.discLabel[2]}px`;
        engineerLabel.current.style.top = `${rite.discLabel[3]}px`;
        engineerLabel.current.style.opacity = String(labelOn);
      }

      // the prompt only matters while the rite can still be quickened: it
      // yields the bottom edge as the instrument comes up
      if (prompt.current) prompt.current.style.opacity = String(1 - rite.hudIn);

      if (hint.current) {
        if (rite.phase === "choice" && rite.path) {
          hint.current.textContent = STRINGS.choice.sealedHint(LENS_LABEL[rite.path]);
          hint.current.style.opacity = String(clamp(rite.sealLock * 1.5));
        } else {
          hint.current.textContent = STRINGS.choice.scrollHint;
          hint.current.style.opacity = String(
            rite.phase === "ascent" && rite.altitude < 0.04 ? clamp(rite.bootDone * 1.2) : 0,
          );
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const inset = HUD.inset;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 select-none font-mono text-instrument"
      style={{
        fontSize: TYPE.hudPx,
        letterSpacing: `${TYPE.trackingEm}em`,
        lineHeight: TYPE.lineHeight,
      }}
    >
      {/* system text, etched by the gold as the column stabilises */}
      <div ref={lines} className="absolute space-y-1" style={{ left: inset, bottom: inset }}>
        {SYSTEM_LINES.map((l) => (
          <div key={l} className="ichor-line whitespace-nowrap" style={{ opacity: 0 }}>
            {l}
          </div>
        ))}
      </div>

      {/* the instrument: three fixed corners, one line each */}
      <div ref={hud} className="absolute inset-0 opacity-0">
        <div className="absolute space-y-1" style={{ left: inset, top: inset }}>
          <div className="bracket-tl h-4 w-6" />
          <div className="whitespace-nowrap">
            {H.flow}{" "}
            <span ref={flow} className="text-instrument-bright">
              0.00
            </span>
            {SEP}
            {H.temp}{" "}
            <span ref={temp} className="text-instrument-bright">
              612K
            </span>
          </div>
        </div>
        <div className="absolute space-y-1 text-right" style={{ right: inset, top: inset }}>
          <div className="ml-auto bracket-tr h-4 w-6" />
          <div className="whitespace-nowrap">
            {H.phase}{" "}
            <span ref={phaseOut} className="text-instrument-bright">
              {H.phaseNames.void}
            </span>
            {SEP}
            {H.density}{" "}
            <span ref={dens} className="text-instrument-bright">
              0.000
            </span>
            <span ref={lensOut} style={{ display: "none" }}>
              {SEP}
              {H.lens} <span className="text-instrument-bright" ref={lensName} />
            </span>
          </div>
        </div>
        <div
          className="absolute whitespace-nowrap text-right"
          style={{ right: inset, bottom: inset }}
        >
          {H.alt}{" "}
          <span ref={alt} className="text-instrument-bright">
            0000
          </span>{" "}
          {H.altUnit}
          {SEP}
          <span ref={sealOut}>{STRINGS.channel.clear}</span>
        </div>
      </div>

      {(phase === "ascent" || phase === "choice") && (
        <div ref={hint} className="absolute inset-x-0 bottom-24 text-center opacity-0">
          {STRINGS.choice.scrollHint}
        </div>
      )}

      {phase === "choice" && (
        <>
          <div
            ref={founderLabel}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center opacity-0"
          >
            <div className="tracking-[0.3em] text-instrument-bright">
              {STRINGS.choice.founder.label}
            </div>
            <div className="mx-auto mt-1 max-w-[190px] leading-relaxed text-instrument/60">
              {STRINGS.choice.founder.note}
            </div>
          </div>
          <div
            ref={engineerLabel}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center opacity-0"
          >
            <div className="tracking-[0.3em] text-instrument-bright">
              {STRINGS.choice.engineer.label}
            </div>
            <div className="mx-auto mt-1 max-w-[190px] leading-relaxed text-instrument/60">
              {STRINGS.choice.engineer.note}
            </div>
          </div>
        </>
      )}

      {phase === "afterimage" && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
          <div className="ichor-line">{STRINGS.afterimage.taken}</div>
          <div className="mt-3 text-instrument/50">{STRINGS.afterimage.signature}</div>
          <div className="mx-auto mt-6 max-w-[360px] leading-relaxed text-instrument/60">
            {STRINGS.afterimage.coda}
          </div>
        </div>
      )}

      {(phase === "void" || phase === "coalesce") && (
        <div
          ref={prompt}
          className="absolute inset-x-0 text-center text-instrument"
          style={{ bottom: HUD.promptBottom }}
        >
          {STRINGS.voidPrompt}
        </div>
      )}
    </div>
  );
}
