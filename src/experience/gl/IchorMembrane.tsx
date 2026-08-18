import { useRef } from "react";
import { rite } from "../rite";
import { useFrame } from "../useFrame";

/**
 * The stretch. When a horizon is pierced the pool distends into a liquid
 * golden film that fills the viewport before the engine interior resolves.
 * Mounted at the top level (below the engine layer) so the pierce always
 * reads as one physical membrane, and no compositor hiccup inside the
 * interior layer can expose the void backdrop.
 */
export function IchorMembrane() {
  const ref = useRef<HTMLDivElement>(null);
  useFrame(() => {
    const el = ref.current;
    if (!el) return;
    const m = rite.membrane;
    el.style.opacity = m.toFixed(3);
    el.style.visibility = m > 0.004 ? "visible" : "hidden";
    el.style.transform = `scale(${1 + m * 0.18})`;
  });

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[120]"
      style={{
        opacity: 0,
        visibility: "hidden",
        background:
          "radial-gradient(85% 62% at 50% 50%, rgba(255,176,84,0.55), rgba(199,123,34,0.16) 46%, transparent 72%)",
      }}
    />
  );
}
