import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";

/**
 * The Apotheosis Labs commercial chrome: the same void, gold and mono law,
 * made legible for reading and scrolling. No cursor hijack, no WebGL, real
 * content.
 */
export function CommercialShell({
  children,
  title,
  lede,
}: {
  children: ReactNode;
  title: string;
  lede: string;
}) {
  useEffect(() => {
    const el = document.documentElement;
    el.classList.add("bg-void");
    const prev = el.style.background;
    el.style.background = "#020204";
    return () => {
      el.classList.remove("bg-void");
      el.style.background = prev;
    };
  }, []);

  return (
    <main className="relative min-h-screen bg-void font-mono text-instrument selection:bg-ichor/20">
      {/* hairline skyline */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute left-6 top-6 h-4 w-6 border-l border-t border-instrument/30" />
        <div className="absolute right-6 top-6 h-4 w-6 border-r border-t border-instrument/30" />
        <div className="absolute bottom-6 left-6 h-4 w-6 border-b border-l border-instrument/30" />
        <div className="absolute bottom-6 right-6 h-4 w-6 border-b border-r border-instrument/30" />
      </div>

      <header className="relative z-10 flex items-baseline justify-between px-6 py-5 sm:px-10">
        <div>
          <div className="ichor-text text-[13px] font-light tracking-[0.34em]">APOTHEOSIS LABS</div>
          <div className="mt-1 text-[9px] tracking-[0.3em] text-instrument/45">
            WE BUILD CINEMATIC ENVIRONMENTS FOR HIGH STAKES SYSTEMS
          </div>
        </div>
        <nav className="flex flex-wrap items-baseline gap-x-6 gap-y-2 text-[10px] tracking-[0.3em]">
          <Link to="/" className="text-instrument/70 transition-colors hover:text-ichor">
            THE FINAL STORY
          </Link>
          <Link to="/services" className="text-instrument/70 transition-colors hover:text-ichor">
            SERVICES
          </Link>
          <Link to="/pricing" className="text-instrument/70 transition-colors hover:text-ichor">
            PRICING
          </Link>
        </nav>
      </header>

      <section className="relative z-10 mx-auto max-w-5xl px-6 pb-28 pt-10 sm:px-10">
        <h1 className="ichor-text text-[clamp(1.6rem,5vw,3rem)] font-light leading-tight tracking-[0.06em]">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-[11px] leading-relaxed tracking-[0.18em] text-instrument/70">
          {lede}
        </p>
        <div className="mt-8 h-px w-full bg-[color-mix(in_oklab,var(--ichor)_35%,transparent)]" />
        <div className="mt-10">{children}</div>
      </section>

      <footer className="relative z-10 flex items-center justify-between border-t border-[color-mix(in_oklab,var(--instrument)_18%,transparent)] px-6 py-6 text-[9px] tracking-[0.26em] text-instrument/40 sm:px-10">
        <span>APOTHEOSIS ICHOR : THE FINAL STORY</span>
        <span>TWO CAPABILITIES / ONE ORGANISM</span>
      </footer>
    </main>
  );
}
