/**
 * Vault HUD instrument set. Odometer, gauge, sparkline, bracket, rail
 * and ticker primitives for the lens overlays.
 */
import { useEffect, useRef, useState } from "react";

export function useTicker(fps = 12) {
  const [, force] = useState(0);
  useEffect(() => {
    const id = setInterval(() => force((n) => n + 1), 1000 / fps);
    return () => clearInterval(id);
  }, [fps]);
}

export function Odometer({
  value,
  prefix = "",
  suffix = "",
  digits = 0,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  digits?: number;
  className?: string;
}) {
  const [shown, setShown] = useState(value);
  const ref = useRef(value);
  useEffect(() => {
    let raf = 0;
    const step = () => {
      ref.current += (value - ref.current) * 0.14;
      if (Math.abs(value - ref.current) < Math.pow(10, -digits) * 0.4) ref.current = value;
      setShown(ref.current);
      if (ref.current !== value) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, digits]);
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {shown.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })}
      {suffix}
    </span>
  );
}

export function Gauge({
  label,
  value,
  max = 1,
  tone = "cyan",
  readout,
}: {
  label: string;
  value: number;
  max?: number;
  tone?: "cyan" | "violet" | "crimson" | "amber";
  readout?: string;
}) {
  const pct = Math.max(0, Math.min(1, value / max));
  const color =
    tone === "violet"
      ? "var(--violet)"
      : tone === "crimson"
        ? "var(--crimson)"
        : tone === "amber"
          ? "var(--amber)"
          : "var(--cyan)";
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-[10px] tracking-[0.22em] text-eng-ink-faint">
        <span>{label}</span>
        <span className="text-eng-ink/80 tabular-nums">
          {readout ?? `${(pct * 100).toFixed(1)}%`}
        </span>
      </div>
      <div className="relative h-[6px] w-full overflow-hidden bg-eng-hairline-faint hairline">
        <div
          className="absolute inset-y-0 left-0 transition-[width] duration-500 ease-out"
          style={{ width: `${pct * 100}%`, background: color, boxShadow: `0 0 14px ${color}` }}
        />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent 0 7px, oklch(0 0 0 / 0.55) 7px 8px)",
          }}
        />
      </div>
    </div>
  );
}

export function Sparkline({
  data,
  tone = "cyan",
  height = 34,
}: {
  data: number[];
  tone?: "cyan" | "crimson" | "violet";
  height?: number;
}) {
  const color =
    tone === "crimson" ? "var(--crimson)" : tone === "violet" ? "var(--violet)" : "var(--cyan)";
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const span = Math.max(max - min, 1e-6);
  const pts = data
    .map((d, i) => `${(i / Math.max(data.length - 1, 1)) * 100},${100 - ((d - min) / span) * 100}`)
    .join(" ");
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ height }} className="w-full">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        vectorEffect="non-scaling-stroke"
      />
      <polyline points={`0,100 ${pts} 100,100`} fill={color} opacity="0.12" stroke="none" />
    </svg>
  );
}

export function Bracket({
  children,
  className = "",
  tone = "cyan",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "cyan" | "crimson";
}) {
  const c = tone === "crimson" ? "var(--crimson)" : "var(--cyan)";
  return (
    <div className={`panel-glass ${className}`}>
      {[
        "left-[-1px] top-[-1px] border-l border-t",
        "right-[-1px] top-[-1px] border-r border-t",
        "left-[-1px] bottom-[-1px] border-l border-b",
        "right-[-1px] bottom-[-1px] border-r border-b",
      ].map((pos) => (
        <span
          key={pos}
          className={`pointer-events-none absolute h-3 w-3 ${pos}`}
          style={{ borderColor: c }}
        />
      ))}
      {children}
    </div>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10px] uppercase tracking-[0.3em] text-eng-ink-faint">{children}</div>
  );
}

export function Rail() {
  return (
    <div className="relative h-px w-full overflow-hidden bg-eng-hairline">
      <span
        className="absolute inset-y-0 w-1/4"
        style={{
          background: "linear-gradient(90deg, transparent, var(--cyan), transparent)",
          animation: "rail-sweep 3.6s linear infinite",
        }}
      />
    </div>
  );
}
