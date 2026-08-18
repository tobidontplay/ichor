import { useEffect, useRef, useState } from "react";

/** Steady clock for mock telemetry. Deterministic first paint, live after. */
export function useTicker(interval = 120) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), interval);
    return () => window.clearInterval(id);
  }, [interval]);
  return tick;
}

export function Panel({
  code,
  title,
  children,
  className = "",
}: {
  code: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`hud-panel ${className}`}>
      <header className="hud-panel-head">
        <span className="hud-code">{code}</span>
        <h2 className="hud-panel-title">{title}</h2>
      </header>
      <div className="hud-panel-body">{children}</div>
    </section>
  );
}

export function Readout({
  label,
  value,
  tone = "base",
}: {
  label: string;
  value: string;
  tone?: "base" | "signal";
}) {
  return (
    <div className="hud-readout">
      <span className="hud-readout-label">{label}</span>
      <span className={tone === "signal" ? "hud-readout-value hud-signal" : "hud-readout-value"}>
        {value}
      </span>
    </div>
  );
}

export function Bar({
  value,
  tone = "base",
}: {
  value: number;
  tone?: "base" | "signal" | "alert";
}) {
  return (
    <div className="hud-bar" role="presentation">
      <span
        className={`hud-bar-fill ${tone === "alert" ? "hud-bar-alert" : tone === "signal" ? "hud-bar-signal" : ""}`}
        style={{ width: `${Math.max(2, Math.min(100, value * 100))}%` }}
      />
    </div>
  );
}

export function Spark({ values, tone = "base" }: { values: number[]; tone?: "base" | "signal" }) {
  const w = 120;
  const h = 26;
  const path = values
    .map((v, i) => `${i === 0 ? "M" : "L"}${(i / Math.max(1, values.length - 1)) * w} ${h - v * h}`)
    .join(" ");
  return (
    <svg className="hud-spark" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden>
      <path d={path} className={tone === "signal" ? "hud-spark-signal" : "hud-spark-line"} />
    </svg>
  );
}

export function Trigger({
  label,
  onFire,
  tone = "base",
  active = false,
}: {
  label: string;
  onFire: () => void;
  tone?: "base" | "signal" | "alert";
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onFire}
      aria-pressed={active}
      className={`hud-trigger ${tone === "alert" ? "hud-trigger-alert" : tone === "signal" ? "hud-trigger-signal" : ""} ${
        active ? "is-active" : ""
      }`}
    >
      <span className="hud-trigger-bracket">[</span>
      {label}
      <span className="hud-trigger-bracket">]</span>
    </button>
  );
}

export function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="hud-slider">
      <span className="hud-slider-head">
        <span>{label}</span>
        <span className="hud-signal">{Math.round(value * 100)}%</span>
      </span>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(value * 100)}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        className="hud-range"
      />
    </label>
  );
}

/** Rolling technical log. Values are mock, motion is real. */
export function LogStream({ lines }: { lines: string[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [lines]);
  return (
    <div className="hud-log" ref={box}>
      {lines.map((line, i) => (
        <p key={`${i}-${line}`} className="hud-log-line">
          <span className="hud-log-idx">{String(i).padStart(3, "0")}</span>
          {line}
        </p>
      ))}
    </div>
  );
}
