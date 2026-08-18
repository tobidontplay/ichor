import { useEffect } from "react";
import { CornerDownRight, LogOut } from "lucide-react";
import type { EngineDef } from "../engines";

/**
 * The orientation plate shown once when the viewer first plunges into an
 * engine. Names the component, explains what the instrument is showing and how
 * to read it, then hands over. Auto-dismisses and can be recalled from the
 * chassis.
 */
export function EngineOrientation({
  engine,
  i,
  onEnter,
  onRetract,
}: {
  engine: EngineDef;
  i: number;
  onEnter: () => void;
  onRetract: () => void;
}) {
  useEffect(() => {
    const id = setTimeout(onEnter, 5500);
    return () => clearTimeout(id);
  }, [onEnter]);

  return (
    <div className="absolute inset-0 z-[200] grid place-items-center bg-eng-void/40 px-6 backdrop-blur-[2px]">
      <div
        className="w-full max-w-xl border border-eng-hairline bg-eng-void/90 p-8 backdrop-blur-xl"
        style={{ animation: "ap-slice-in 520ms cubic-bezier(.16,1,.3,1) both" }}
      >
        <div className="flex items-baseline justify-between font-mono text-[10px] tracking-[0.3em] text-eng-cyan">
          <span>
            {engine.index} / CAPABILITY {i + 1} OF 2
          </span>
          <span>{engine.matter}</span>
        </div>

        <h2 className="ichor-text mt-4 font-mono text-[clamp(1.9rem,6vw,3.2rem)] font-light leading-[0.95] tracking-[0.02em]">
          {engine.name}
        </h2>

        <p className="mt-4 font-mono text-[13px] leading-snug tracking-[0.08em] text-eng-ink-dim">
          {engine.brief}
        </p>

        <p className="mt-3 font-mono text-[11px] leading-relaxed tracking-[0.06em] text-eng-ink-dim">
          READ / {engine.read}
        </p>

        <p className="mt-4 border-t border-eng-hairline pt-4 font-mono text-[10px] leading-relaxed tracking-[0.16em] text-eng-ink-faint">
          PRODUCT MORPH re-skins this instrument as a framed interface for your domain. RETRACT or
          ESC leaves the volume and returns to the shaft.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onEnter}
            className="flex flex-1 items-center justify-center gap-2 border border-eng-cyan/60 bg-eng-surface-solid px-5 py-3.5 font-mono text-[10px] tracking-[0.28em] text-eng-cyan transition-colors hover:bg-eng-cyan/20"
          >
            ENTER THE INSTRUMENT <CornerDownRight className="size-3.5" />
          </button>
          <button
            onClick={onRetract}
            className="flex items-center justify-center gap-2 border border-eng-hairline px-5 py-3.5 font-mono text-[10px] tracking-[0.28em] text-eng-ink-dim transition-colors hover:border-eng-ember/60 hover:text-eng-ember"
          >
            <LogOut className="size-3.5" /> RETRACT
          </button>
        </div>
      </div>
    </div>
  );
}
