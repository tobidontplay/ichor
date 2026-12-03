import { CircleHelp, LogOut } from "lucide-react";
import type { EngineDef } from "../engines";

/**
 * The persistent chassis docked over an engine interior. Corner-mounted so it
 * never collides with the instrument's own controls; hosts the retract action,
 * the product morph toggle, and a re-entry point for the orientation plate.
 */
export function EngineChassis({
  engine,
  i,
  onRetract,
  onHelp,
}: {
  engine: EngineDef;
  i: number;
  onRetract: () => void;
  onHelp: () => void;
}) {
  return (
    <div className="absolute right-3 top-3 z-[190] flex flex-col border border-eng-hairline bg-eng-void/70 backdrop-blur-md">
      <div className="flex items-baseline justify-between gap-8 border-b border-eng-hairline px-4 py-2.5">
        <span className="font-mono text-[10px] tracking-[0.3em] text-eng-cyan">{engine.index}</span>
        <span className="font-mono text-[10px] tracking-[0.3em] text-eng-ink">{engine.name}</span>
      </div>
      <div className="flex items-center justify-between gap-8 px-4 py-2.5">
        <span className="font-mono text-[11px] tracking-[0.22em] text-eng-ink-faint">
          CAPABILITY {i + 1} / 4 · {engine.domain}
        </span>
        <button
          onClick={onHelp}
          aria-label="Explain this engine"
          className="text-eng-ink-faint transition-colors hover:text-eng-cyan"
        >
          <CircleHelp className="size-3.5" />
        </button>
      </div>
      <div className="flex border-t border-eng-hairline">
        <button
          onClick={onRetract}
          className="flex w-full items-center justify-center gap-2 px-3 py-2.5 font-mono text-[11px] tracking-[0.22em] text-eng-ember transition-colors hover:bg-eng-ember/10"
        >
          <LogOut className="size-3" /> RETRACT
        </button>
      </div>
    </div>
  );
}
