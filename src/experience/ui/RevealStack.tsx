// In-shaft revelation cards: plain-English copy with a case context card at
// each reveal altitude, and an intro card at the radar gate. Driven on the
// same DOM clock as the instrument; the cards never take pointer events.
import { useEffect, useRef } from "react";
import { clamp, rite, smooth } from "../rite";
import { INTERFACE_REVEAL, PRODUCT_REVEAL } from "../engines";

interface RevealCard {
  at: number;
  tag: string;
  head: string;
  sub: string;
  case: string;
}

const CARDS: RevealCard[] = [
  {
    at: PRODUCT_REVEAL,
    tag: "CAPABILITY 01 / ICHOR / PRODUCT",
    head: "YOUR PRODUCT, MADE OF ICHOR.",
    sub: "Ichor adapts to any form, any brand, any object.",
    case: "CASE / FOOTWEAR. A brand showed an unreleased sole construction before a single prototype was cut. The silhouette is Ichor; the layers inside are the radar's read.",
  },
  {
    at: INTERFACE_REVEAL,
    tag: "CAPABILITY 01 / ICHOR / INTERFACE",
    head: "ICHOR BECOMES THE INTERFACE.",
    sub: "Buttons, forms, dashboards. The interface itself becomes a physical material.",
    case: "CASE / FLIGHT DECK. Throttle and trim controls rendered in solid gold, readable at arm's length in low light, answering to the cursor.",
  },
  {
    at: 0.7,
    tag: "CAPABILITY 02 / TOMOGRAPHY RADAR",
    head: "SEE WHAT'S INSIDE.",
    sub: "Pair Ichor with Tomography Radar for layered product inspection.",
    case: "CASE / LUXURY OBJECTS. A house mapped the internals of a sealed case without opening it. Outer material, stitching, hardware, all on the scan plane.",
  },
];

const BAND = 0.055;

export function RevealStack() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const pourRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      CARDS.forEach((card, i) => {
        const el = refs.current[i];
        if (!el) return;
        const p = 1 - Math.min(1, Math.abs(rite.altitude - card.at) / BAND);
        const on = clamp(p);
        el.style.opacity = String(on);
        el.style.transform = `translate3d(${(1 - on) * -14}px, 0, 0)`;
        el.style.visibility = on > 0.01 ? "visible" : "hidden";
        // the head pours its gold ink as the altitude crosses the card,
        // and withdraws on the way back out, never a cut
        const pour = smooth(0.06, 0, Math.abs(rite.altitude - card.at));
        const pourEl = pourRefs.current[i];
        if (pourEl) pourEl.style.clipPath = `inset(0 ${(1 - pour) * 100}% 0 0)`;
      });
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
          <div className="mt-4 border-l border-instrument/25 pl-3 text-[9px] leading-relaxed tracking-[0.16em] text-instrument/50">
            {card.case}
          </div>
        </div>
      ))}
    </div>
  );
}
