// The summit: the same Ichor material, on its own, becoming a product, an
// interface, and a place. There is no picker and no form. While the visitor
// is at the summit the material moves through its three expressions by
// itself (the seed carves the shoe, then the interface plate and its button,
// card and input, then the engraved relief), and two quiet lines of cyan
// instrument text say what is happening. Their opacity follows the altitude.
import { useEffect, useRef } from "react";
import { rite, smooth } from "../rite";
import { STRINGS } from "../core/strings";
import { TYPE } from "../core/tokens";

/** seconds the material holds each expression before it becomes the next */
const HOLD = 7;
/** seconds per interface element (button, card, input) inside that hold */
const UI_STEP = HOLD / 3;

export function SummitMaterial() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let held = 0;
    let wasSummit = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const summit = rite.phase === "summit";

      if (summit) {
        if (!wasSummit) {
          // every visit to the top starts with the product
          held = 0;
          rite.forge = 0;
          rite.forgeCycle = 0;
          rite.forgeUi = 0;
        }
        held += dt * (rite.reduced ? 0.5 : 1);
        const beat = Math.floor(held / HOLD) % 3;
        rite.forge = beat;
        // the product expression is always the one shoe from the climb
        rite.forgeCycle = 0;
        if (beat === 1) rite.forgeUi = Math.floor((held % HOLD) / UI_STEP) % 3;
      }
      wasSummit = summit;

      const el = root.current;
      if (!el) return;
      const on = summit ? smooth(0.96, 1.0, rite.altitude) : 0;
      el.style.opacity = String(on);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const mono = {
    fontFamily: TYPE.family,
    fontSize: TYPE.hudPx,
    letterSpacing: `${TYPE.trackingEm}em`,
  };

  return (
    <div
      ref={root}
      className="pointer-events-none fixed inset-x-0 bottom-28 z-10 flex select-none flex-col items-center gap-2 text-center opacity-0"
      aria-live="off"
    >
      {STRINGS.summit.lines.map((line) => (
        <div key={line} className="text-instrument" style={mono}>
          {line}
        </div>
      ))}
    </div>
  );
}
