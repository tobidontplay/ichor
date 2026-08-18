/**
 * Prism lens dock. A grid of use-case buttons; the active lens reskins the
 * instrument overlays and the 3D scene.
 */
import { LENSES, type LensId } from "../instrument/lenses";

export function LensDock({ lens, setLens }: { lens: LensId; setLens: (id: LensId) => void }) {
  return (
    <div className="pointer-events-auto flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="label-micro">USE-CASE IMPLEMENTATION BAR</span>
        <span className="label-micro">SELECT ONE / RESKINS INSTRUMENT</span>
      </div>
      <div className="grid grid-cols-2 gap-px bg-eng-hairline-faint md:grid-cols-4">
        {LENSES.map((l) => {
          const active = l.id === lens;
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setLens(l.id)}
              aria-pressed={active}
              className={`group relative flex flex-col gap-1.5 px-3 py-2.5 text-left transition-all duration-300 ease-[var(--eng-ease)] ${
                active ? "bg-eng-surface-solid" : "bg-eng-void/70 hover:bg-eng-surface-solid/70"
              }`}
            >
              <span
                className={`absolute left-0 top-0 h-px w-full origin-left transition-transform duration-400 ease-[var(--eng-ease)] ${
                  active ? "scale-x-100 bg-eng-cyan" : "scale-x-0 bg-eng-hairline-strong"
                }`}
              />
              <div className="flex items-baseline gap-2">
                <span
                  className={`tabular text-[9px] ${active ? "text-eng-cyan" : "text-eng-ink-faint"}`}
                >
                  {l.index}
                </span>
                <span
                  className={`text-[11px] tracking-[0.14em] transition-colors ${
                    active ? "text-eng-ink" : "text-eng-ink-dim group-hover:text-eng-ink"
                  }`}
                >
                  {l.title}
                </span>
              </div>
              <span className="label-micro">{l.subtitle}</span>
              <span
                className={`mt-0.5 block text-[9px] leading-[1.5] tracking-[0.04em] transition-opacity duration-300 ${
                  active
                    ? "text-eng-ink-dim opacity-100"
                    : "text-eng-ink-faint opacity-0 md:opacity-40"
                }`}
              >
                {l.optic}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
