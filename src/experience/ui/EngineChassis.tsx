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
    <div className="absolute right-6 top-6 z-[190] flex items-center gap-5 text-white/55">
      <span className="text-[10px] tracking-[.24em]">{engine.name.toLowerCase()}</span>
      <button
        onClick={onHelp}
        aria-label="Explain this engine"
        className="text-[10px] tracking-[.22em] hover:text-white"
      >
        About
      </button>
      <button onClick={onRetract} className="text-[10px] tracking-[.22em] hover:text-white">
        Back
      </button>
    </div>
  );
}
