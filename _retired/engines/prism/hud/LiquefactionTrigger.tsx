/**
 * The liquefaction trigger. A gold-filled toggle button showing the live
 * liquid fraction; fires the liquefy / abort cycle.
 */
export function LiquefactionTrigger({
  active,
  liquid,
  onToggle,
}: {
  active: boolean;
  liquid: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className="group pointer-events-auto relative flex items-center gap-3 overflow-hidden border border-eng-hairline-strong bg-eng-void/60 px-5 py-2.5 backdrop-blur-md transition-colors duration-300 hover:border-eng-amber/60"
    >
      {/* gold fill */}
      <span
        className="absolute inset-y-0 left-0 bg-eng-amber/12 transition-[width] duration-300 ease-[var(--eng-ease)] group-hover:bg-eng-amber/20"
        style={{ width: `${Math.max(0, Math.min(1, liquid)) * 100}%` }}
      />
      <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-eng-amber transition-transform duration-400 ease-[var(--eng-ease)] group-hover:scale-x-100" />
      <span
        className={`relative size-1.5 rotate-45 ${active ? "bg-eng-amber" : "bg-eng-ink-faint"}`}
      />
      <span
        className={`relative text-[10px] tracking-[0.24em] ${active ? "text-eng-amber" : "text-eng-ink-dim group-hover:text-eng-ink"}`}
      >
        {active ? "[ABORT_LIQUEFACTION]" : "[EXECUTE_LIQUEFACTION]"}
      </span>
      <span className="relative tabular text-[9px] text-eng-ink-faint">
        {(liquid * 100).toFixed(0).padStart(3, "0")}%
      </span>
    </button>
  );
}
