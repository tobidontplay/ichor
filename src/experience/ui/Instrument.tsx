import { useEffect, useRef, useState } from "react";
import { clamp, LENS_LABEL, onPhase, rite, smooth, THRESHOLDS, type Phase } from "../rite";
import { STRINGS } from "../core/strings";
import { HUD, TIMING, TYPE } from "../core/tokens";
import { boot } from "../surface/boot";
import { altitudeMeters } from "../core/altitude";

const SYSTEM_LINES = STRINGS.systemLines;
const H = STRINGS.hud;
const SEP = H.separator;

// Cold cyan instrumentation reading a living golden body.
// Every value here is written straight to the DOM from the frame loop.
export function Instrument() {
  const [phase, setPhaseState] = useState<Phase>(rite.phase);

  const lines = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const flow = useRef<HTMLSpanElement>(null);
  const temp = useRef<HTMLSpanElement>(null);
  const dens = useRef<HTMLSpanElement>(null);
  const alt = useRef<HTMLSpanElement>(null);
  const phaseOut = useRef<HTMLSpanElement>(null);
  const sealOut = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const hintText = useRef("");
  const hintOp = useRef(0);
  const hintAt = useRef(0);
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
        const narrativeHud = rite.phase !== "ascent" && rite.phase !== "summit";
        lines.current.style.visibility = narrativeHud ? "visible" : "hidden";
        const children = Array.from(lines.current.children) as HTMLElement[];
        // each line etches left to right in turn: rite.etch counts the lines
        // written so far, so line i is revealed by the fraction past i
        children.forEach((el, i) => {
          const local = clamp(rite.etch - i);
          el.style.clipPath = `inset(0 ${(1 - local) * 100}% 0 0)`;
          el.style.opacity = local > 0 ? String(0.35 + local * 0.65) : "0";
        });
        lines.current.style.opacity = String(
          (rite.phase === "ascent" || rite.phase === "summit" ? 0.55 : 1) * (1 - rite.afterimage),
        );
      }

      // what this is: the intro lines etch in turn out of the settled body on
      // the boot clock, hold through the start of the choice, and give way
      // as the two lenses reach out
      if (intro.current) {
        const narrativeHud = rite.phase !== "ascent" && rite.phase !== "summit";
        intro.current.style.visibility = narrativeHud ? "visible" : "hidden";
        const I = TIMING.intro;
        const k = rite.reduced ? TIMING.reducedScale : 1;
        const c = rite.phase === "coalesce" ? boot.clock : rite.phase === "choice" ? 1e9 : -1;
        const leave =
          rite.phase === "choice"
            ? 1 - smooth(0.25, 0.75, rite.choiceReveal)
            : rite.phase === "coalesce"
              ? 1
              : 0;
        const kids = Array.from(intro.current.children) as HTMLElement[];
        kids.forEach((el, i) => {
          const local = clamp((c - (I.start + i * I.lineStagger) * k) / (I.lineDur * k));
          // the line etches outward from the column it comes out of (its
          // right end, beside the body, first), not in from the far side
          el.style.clipPath = `inset(0 0 0 ${(1 - local) * 100}%)`;
          el.style.opacity = String(local * leave);
        });
      }

      // the instrument stays off through the whole birth: the void shows only
      // the scroll prompt, and the readout fades in after the system lines
      const hudOn = rite.hudIn;
      if (hud.current)
        // the instrument leaves the frame entirely at the afterimage: only
        // the taken copy remains on the void ground
        hud.current.style.opacity = String(
          (rite.phase === "ascent" || rite.phase === "summit" ? 0 : clamp(hudOn * 1.2)) *
            (1 - rite.afterimage),
        );
      if (hud.current)
        hud.current.style.visibility =
          rite.phase === "ascent" || rite.phase === "summit" ? "hidden" : "visible";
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
        // the readout fades in as the seal takes hold rather than appearing
        lensOut.current.style.opacity = String(
          rite.phase === "choice" ? smooth(0.5, 0.85, rite.sealLock) : 1,
        );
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
                ? STRINGS.channel.summitInRange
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

      // the thread comes first; its few words wait a beat, then fade in, and
      // give way once the visitor's scroll has started the gathering
      if (prompt.current)
        prompt.current.style.opacity = String(
          smooth(TIMING.promptDelay, TIMING.promptDelay + 1.2, rite.t) *
            (1 - smooth(0.2, 1.6, boot.clock)) *
            (1 - rite.hudIn),
        );

      if (hint.current) {
        // the hint's words never change; when they must swap (the sealed line
        // hands over to the plain scroll line) the old text fades out, the
        // text swaps while it is invisible, and the new text fades in
        let want: string;
        let wantOp: number;
        if (rite.phase === "choice" && rite.path) {
          want = STRINGS.choice.sealedHint(LENS_LABEL[rite.path]);
          wantOp = clamp(rite.sealLock * 1.5);
        } else if (rite.phase === "choice") {
          want = STRINGS.choice.leanHint;
          wantOp = smooth(0.85, 1, rite.choiceReveal) * 0.95;
        } else if (rite.path && rite.phase === "ascent") {
          // the sealed line carries straight on into the climb and fades with
          // the first scroll: no swap back to the plain line at the hand-off
          want = STRINGS.choice.sealedHint(LENS_LABEL[rite.path]);
          wantOp = rite.altitude < 0.04 ? clamp(rite.bootDone * 1.2) : 0;
        } else {
          want = STRINGS.choice.scrollHint;
          wantOp = rite.phase === "ascent" && rite.altitude < 0.04 ? clamp(rite.bootDone * 1.2) : 0;
        }
        const now = performance.now();
        const dtMs = Math.min(100, now - hintAt.current);
        hintAt.current = now;
        const k = 1 - Math.exp(-dtMs / 140);
        if (hintText.current !== want && hintText.current !== "") {
          hintOp.current += (0 - hintOp.current) * k;
          if (hintOp.current < 0.03) {
            hintText.current = want;
            hint.current.textContent = want;
            hintOp.current = 0;
          }
        } else {
          if (hintText.current === "") {
            hintText.current = want;
            hint.current.textContent = want;
          }
          // a hint that is up follows its target on a short ease; a hint
          // coming from nothing simply tracks the target
          hintOp.current += (wantOp - hintOp.current) * k;
          if (Math.abs(wantOp - hintOp.current) < 0.002) hintOp.current = wantOp;
        }
        hint.current.style.opacity = String(hintOp.current);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const inset = HUD.inset;
  return (
    <div
      className="rite-legible pointer-events-none fixed inset-0 z-10 select-none font-mono text-instrument"
      style={{
        fontSize: TYPE.hudPx,
        letterSpacing: `${TYPE.trackingEm}em`,
        lineHeight: TYPE.lineHeight,
      }}
    >
      {/* system text, etched by the gold as the column stabilises */}
      <div
        ref={lines}
        data-owner="hud"
        className="absolute space-y-1"
        style={{ left: inset, bottom: inset }}
      >
        {SYSTEM_LINES.map((l) => (
          <div key={l} className="ichor-line whitespace-nowrap" style={{ opacity: 0 }}>
            {l}
          </div>
        ))}
      </div>

      {/* what this is: the quiet beat between the shape and the choice */}
      <div
        ref={intro}
        data-owner="hud"
        className="absolute space-y-3 text-right"
        style={{
          right: "calc(50% + 17vh)",
          top: "50%",
          transform: "translateY(-50%)",
          maxWidth: "38vw",
          fontSize: TYPE.readPx,
          letterSpacing: `${TYPE.readTrackingEm}em`,
          lineHeight: 1.5,
        }}
      >
        {/* the gap scales with the column (it is sized by the viewport
            height), so the lines clear the body's swell at any window */}
        {STRINGS.intro.map((l) => (
          <div
            key={l}
            className="text-instrument-bright"
            style={{ opacity: 0, clipPath: "inset(0 0 0 100%)" }}
          >
            {l}
          </div>
        ))}
      </div>

      {/* the instrument: three fixed corners, one line each */}
      <div ref={hud} className="absolute inset-0 opacity-0">
        <div data-owner="hud" className="absolute space-y-1" style={{ left: inset, top: inset }}>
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
        <div
          data-owner="hud"
          className="absolute space-y-1 text-right"
          style={{ right: inset, top: inset }}
        >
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
          data-owner="hud"
          data-primary="hud"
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
        <div
          ref={hint}
          className="absolute inset-x-0 bottom-24 text-center text-[#d62f3d] opacity-0"
          style={{
            textShadow: "0 2px 0 #000, 0 0 12px rgba(0,0,0,.95), 0 0 24px rgba(214,47,61,.28)",
          }}
        >
          <span data-owner="hud">{STRINGS.choice.scrollHint}</span>
        </div>
      )}

      {phase === "choice" && (
        <>
          <div
            ref={founderLabel}
            data-owner="hud"
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center opacity-0"
          >
            <div className="tracking-[0.3em] text-instrument-bright">
              {STRINGS.choice.founder.label}
            </div>
            <div className="mx-auto mt-1.5 max-w-[300px] leading-relaxed text-instrument/90">
              {STRINGS.choice.founder.note}
            </div>
          </div>
          <div
            ref={engineerLabel}
            data-owner="hud"
            className="absolute -translate-x-1/2 -translate-y-1/2 text-center opacity-0"
          >
            <div className="tracking-[0.3em] text-instrument-bright">
              {STRINGS.choice.engineer.label}
            </div>
            <div className="mx-auto mt-1.5 max-w-[300px] leading-relaxed text-instrument/90">
              {STRINGS.choice.engineer.note}
            </div>
          </div>
        </>
      )}

      {phase === "afterimage" && (
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center">
          <div data-owner="hud" className="ichor-line">
            {STRINGS.afterimage.taken}
          </div>
          <div data-owner="hud" className="mt-3 text-instrument/85">
            {STRINGS.afterimage.signature}
          </div>
          <div
            data-owner="hud"
            className="mx-auto mt-6 max-w-[560px] leading-relaxed text-instrument/90"
            style={{ fontSize: TYPE.readPx, letterSpacing: `${TYPE.readTrackingEm}em` }}
          >
            {STRINGS.afterimage.coda}
          </div>
        </div>
      )}

      {(phase === "void" || phase === "coalesce") && (
        <div
          ref={prompt}
          className="absolute inset-x-0 text-center text-instrument"
          style={{ bottom: HUD.promptBottom, opacity: 0 }}
        >
          <span data-owner="hud">{STRINGS.voidPrompt}</span>
        </div>
      )}
    </div>
  );
}
