/**
 * Minimal stand in for the animation library the source engine shipped with.
 * This artifact hand authors all motion, so the shim keeps the original call
 * sites intact while the actual entrance is a CSS keyframe. Remounting on a
 * changed `key` replays it, which is exactly the behaviour the HUD relied on.
 */
import type { CSSProperties, ReactNode } from "react";

type Ignored = Record<string, unknown>;

interface ShimProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  initial?: Ignored;
  animate?: Ignored;
  exit?: Ignored;
  transition?: Ignored;
  [key: string]: unknown;
}

function strip({
  children,
  className,
  style,
  initial: _i,
  animate: _a,
  exit: _e,
  transition: _t,
  ...rest
}: ShimProps) {
  return {
    children,
    className,
    style: { animation: "hud-in 0.45s cubic-bezier(0.16,1,0.3,1) both", ...style },
    rest,
  };
}

export const motion = {
  div: (p: ShimProps) => {
    const { children, className, style, rest } = strip(p);
    return (
      <div className={className} style={style} {...rest}>
        {children}
      </div>
    );
  },
  aside: (p: ShimProps) => {
    const { children, className, style, rest } = strip(p);
    return (
      <aside className={className} style={style} {...rest}>
        {children}
      </aside>
    );
  },
  span: (p: ShimProps) => {
    const { children, className, style, rest } = strip(p);
    return (
      <span className={className} style={style} {...rest}>
        {children}
      </span>
    );
  },
};

export function AnimatePresence({ children }: { children?: ReactNode; mode?: string }) {
  return <>{children}</>;
}
