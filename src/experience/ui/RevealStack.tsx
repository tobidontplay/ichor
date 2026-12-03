// In-shaft revelation cards: plain-English copy with a case context card at
// each reveal altitude, and an intro card at the radar gate. Driven on the
// same DOM clock as the instrument; the cards never take pointer events.
import { useEffect, useRef } from "react";
import { clamp, rite, smooth } from "../rite";
import { INTERFACE_REVEAL } from "../engines";
import { ALT, PRODUCT_FORM_BAND, PRODUCT_FORMS } from "../core/altitude";
import { productIndex } from "../surface/reveals";
import { STRINGS } from "../core/strings";

interface RevealCard {
  at: number;
  band: number;
  forms: readonly string[];
  tag: string;
  head: string;
  sub: string;
  case: string;
}

const R = STRINGS.reveals;
const BAND = 0.055;
// the product card spans all three product windows, so it holds while the
// body turns from sneaker to bottle to ring
const PRODUCT_BAND = PRODUCT_FORMS[2] - PRODUCT_FORMS[1] + PRODUCT_FORM_BAND * 2.4;
const CARDS: RevealCard[] = [
  { at: PRODUCT_FORMS[1], band: PRODUCT_BAND, ...R.product },
  { at: INTERFACE_REVEAL, band: BAND, ...R.interface },
  { at: ALT.radar, band: BAND, ...R.radar },
];

/** how present the strongest reveal card is right now, 0 .. 1; the altitude
 *  ladder shares the same left column and gives its labels way to the card */
export const revealPresence = { v: 0 };

export function RevealStack() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const pourRefs = useRef<(HTMLDivElement | null)[]>([]);
  const formRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lastForm = useRef<string[]>([]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      let presence = 0;
      CARDS.forEach((card, i) => {
        const el = refs.current[i];
        if (!el) return;
        const p = 1 - Math.min(1, Math.abs(rite.altitude - card.at) / card.band);
        const on = clamp(p);
        presence = Math.max(presence, on);
        el.style.opacity = String(on);
        el.style.transform = `translate3d(${(1 - on) * -14}px, 0, 0)`;
        el.style.visibility = on > 0.01 ? "visible" : "hidden";
        // the head pours its gold ink as the altitude crosses the card,
        // and withdraws on the way back out, never a cut
        const pour = smooth(card.band + 0.005, 0, Math.abs(rite.altitude - card.at));
        const pourEl = pourRefs.current[i];
        if (pourEl) pourEl.style.clipPath = `inset(0 ${(1 - pour) * 100}% 0 0)`;
        // the live form label: names the product the body holds right now
        const formEl = formRefs.current[i];
        if (formEl && card.forms.length) {
          const idx = card.forms.length > 1 ? productIndex(rite.altitude) : 0;
          const label = idx >= 0 ? (card.forms[idx] ?? "") : "";
          if (lastForm.current[i] !== label) {
            lastForm.current[i] = label;
            formEl.textContent = label;
          }
          formEl.style.opacity = label ? "1" : "0";
        }
      });
      revealPresence.v = presence;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none">
      {CARDS.map((card, i) => (
        <div
          key={card.at}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="absolute left-8 top-1/2 max-w-xs -translate-y-1/2 font-mono will-change-transform"
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <div className="text-[9px] tracking-[0.34em] text-instrument/80">{card.tag}</div>
          <div className="relative mt-3 text-[15px] font-light leading-snug tracking-[0.08em] text-ichor/20 md:text-lg">
            {card.head}
            <div
              ref={(el) => {
                pourRefs.current[i] = el;
              }}
              className="absolute inset-0 text-ichor"
              style={{ clipPath: "inset(0 100% 0 0)" }}
            >
              {card.head}
            </div>
          </div>
          <div className="mt-2 text-[10px] leading-relaxed tracking-[0.18em] text-instrument/75">
            {card.sub}
          </div>
          {card.forms.length > 0 && (
            <div
              ref={(el) => {
                formRefs.current[i] = el;
              }}
              className="mt-3 text-[9px] tracking-[0.3em] text-ichor/80 transition-opacity duration-300"
            />
          )}
          <div className="mt-4 border-l border-instrument/25 pl-3 text-[9px] leading-relaxed tracking-[0.16em] text-instrument/50">
            {card.case}
          </div>
        </div>
      ))}
    </div>
  );
}
