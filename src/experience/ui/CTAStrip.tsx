// The persistent CTA strip: Book a build, License Ichor, Contact. Lives in
// the chassis through the ascent and the Forge. Contact takes the visitor to
// the summit, where the golden brief waits for the reply channel.
import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { clamp, rite } from "../rite";
import { seek } from "../engine";
import { STRINGS } from "../core/strings";

export function CTAStrip() {
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = strip.current;
      if (!el) return;
      const ascending =
        rite.phase === "ascent" || rite.phase === "summit" || rite.phase === "offering";
      const on = ascending ? clamp((rite.altitude - 0.055) / 0.05) : 0;
      el.style.opacity = String(on);
      el.style.transform = `translate3d(0, ${(1 - on) * 14}px, 0)`;
      el.style.pointerEvents = on > 0.5 ? "auto" : "none";
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const cta =
    "border border-instrument/45 bg-void/85 px-4 py-2.5 text-[12px] tracking-[0.26em] text-instrument-bright backdrop-blur-sm transition-colors hover:border-ichor hover:text-ichor";

  return (
    <div
      ref={strip}
      className="fixed inset-x-0 bottom-4 z-10 select-none opacity-0 will-change-transform"
    >
      <div className="mx-auto flex w-fit items-center gap-2">
        <Link to="/services" className={cta}>
          {STRINGS.cta.build}
        </Link>
        <Link to="/pricing" className={cta}>
          {STRINGS.cta.license}
        </Link>
        <button
          type="button"
          onClick={() => seek(0.99)}
          className={cta}
          aria-label={STRINGS.cta.contactAria}
        >
          {STRINGS.cta.contact}
        </button>
      </div>
    </div>
  );
}
