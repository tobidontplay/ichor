// Act 3: a cyan tag (the instrument size, see TYPE.hudPx) beside each Ichor collar as the climb passes it,
// reading the rung's name and its real altitude in meters.
import { useRef } from "react";
import { RUNGS, altitudeMeters } from "../core/altitude";
import { STRINGS } from "../core/strings";
import { HUD, TYPE } from "../core/tokens";
import { rungScreen } from "../surface/rungs";
import { useFrame } from "../useFrame";

export function RungTags() {
  const tags = useRef<(HTMLDivElement | null)[]>([]);

  useFrame(() => {
    RUNGS.forEach((_, i) => {
      const el = tags.current[i];
      const s = rungScreen[i];
      if (!el || !s) return;
      el.style.opacity = s.on.toFixed(3);
      el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) translateY(-50%)`;
    });
  });

  return (
    <div
      className="rite-legible pointer-events-none fixed inset-0 z-10 select-none font-mono text-instrument"
      style={{ fontSize: TYPE.hudPx, letterSpacing: `${TYPE.trackingEm}em` }}
      aria-hidden
    >
      {RUNGS.map((r, i) => (
        <div
          key={r.id}
          ref={(el) => {
            tags.current[i] = el;
          }}
          className="absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap opacity-0"
          style={{ paddingLeft: HUD.inset / 4 }}
        >
          <span className="h-px w-8 bg-instrument/50" />
          <span className="text-instrument-bright">{STRINGS.rungs[r.id]}</span>
          <span className="text-instrument/85">{STRINGS.rungs.meters(altitudeMeters(r.at))}</span>
        </div>
      ))}
    </div>
  );
}
