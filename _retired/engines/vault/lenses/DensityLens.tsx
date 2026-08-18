/**
 * The portfolio density lens. Stars tracked as orbiting bodies, a
 * ranked gravity ladder, hover inspection of each asset.
 */
import { useEffect, useRef, useState } from "react";
import { engine } from "../state/engineState";
import { Bracket, Gauge, Label, Odometer, Rail } from "../hud/Instruments";

export function DensityLens({ active }: { active: boolean }) {
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoverId, setHoverId] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const step = () => {
      raf = requestAnimationFrame(step);
      for (let i = 0; i < engine.stars.length; i++) {
        const s = engine.stars[i];
        const el = nodeRefs.current[i];
        if (!s || !el) continue;
        el.style.transform = `translate3d(${s.screenX}px, ${s.screenY}px, 0) translate(-50%, -50%)`;
        el.style.opacity = s.visible ? "1" : "0";
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  useEffect(() => {
    engine.stars.forEach((s) => {
      s.hover = s.id === hoverId ? 1 : 0;
    });
  }, [hoverId]);

  const stars = engine.stars;
  const hovered = stars.find((s) => s.id === hoverId) ?? null;
  const total = stars.reduce((a, s) => a + s.valuation, 0);

  return (
    <div
      className={`pointer-events-none absolute inset-0 transition-all duration-700 ${
        active ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      {/* star node hit targets */}
      <div className="pointer-events-none absolute inset-0">
        {stars.map((s, i) => (
          <div
            key={s.id}
            ref={(el) => {
              nodeRefs.current[i] = el;
            }}
            className="pointer-events-auto absolute left-0 top-0 transition-opacity duration-300"
            onMouseEnter={() => setHoverId(s.id)}
            onMouseLeave={() => setHoverId((h) => (h === s.id ? null : h))}
          >
            <div className="relative grid h-14 w-14 cursor-crosshair place-items-center">
              <span
                className="absolute h-2 w-2 rotate-45"
                style={{
                  border: `1px solid ${hoverId === s.id ? "var(--cyan)" : "var(--cyan-dim)"}`,
                  boxShadow: hoverId === s.id ? "var(--glow-cyan)" : "none",
                }}
              />
              {hoverId === s.id && (
                <span
                  className="absolute h-10 w-10 rounded-full"
                  style={{
                    border: "1px solid var(--cyan-dim)",
                    animation: "pulse-ring 1.4s ease-out infinite",
                  }}
                />
              )}
              <span
                className="absolute -bottom-1 whitespace-nowrap text-[8px] tracking-[0.2em]"
                style={{ color: hoverId === s.id ? "var(--cyan)" : "oklch(0.63 0.03 230)" }}
              >
                {s.id}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* left: fund readout */}
      <Bracket className="pointer-events-auto absolute left-6 top-28 w-[330px] p-5 animate-void-boot">
        <Label>LENS 02 / PORTFOLIO GRAVITY DENSITY</Label>
        <div className="mt-2 display-font text-xl text-eng-ink text-glow">VALUATION IS GRAVITY</div>
        <p className="mt-1 text-[11px] leading-relaxed text-eng-ink-faint">
          WINNERS FALL INWARD: TIGHTER ORBIT, FASTER PERIOD, BRIGHTER EMISSION. LAGGARDS DRIFT WIDE
          AND DIM.
        </p>
        <div className="mt-5 display-font text-3xl text-cyan-hot text-glow">
          <Odometer value={1.2} prefix="$" suffix="B" digits={2} />
        </div>
        <div className="text-[10px] tracking-[0.24em] text-eng-ink-faint">PORTFOLIO VALUATION</div>
        <div className="mt-4 space-y-3">
          <Gauge label="DENSITY INDEX" value={0.78} readout="0.780" />
          <Gauge label="ORBITAL DECAY" value={0.31} tone="violet" readout="0.31 AU/Q" />
          <Gauge label="CAPTURE RATE" value={0.64} tone="amber" readout="64.0%" />
        </div>
        <div className="mt-4">
          <Rail />
        </div>
      </Bracket>

      {/* right: ranked table */}
      <Bracket className="pointer-events-auto absolute right-6 top-28 w-[340px] p-4 animate-void-boot">
        <Label>GRAVITY LADDER / 8 ASSETS</Label>
        <div className="mt-3 space-y-1">
          {[...stars]
            .sort((a, b) => b.valuation - a.valuation)
            .map((s) => (
              <button
                key={s.id}
                onMouseEnter={() => setHoverId(s.id)}
                onMouseLeave={() => setHoverId((h) => (h === s.id ? null : h))}
                className="flex w-full items-center gap-3 px-1 py-1.5 text-left transition-colors"
                style={{
                  background: hoverId === s.id ? "oklch(0.85 0.16 199 / 0.08)" : "transparent",
                }}
              >
                <span className="w-6 text-[10px] tracking-[0.2em] text-cyan-hot">{s.id}</span>
                <span className="flex-1 truncate text-[11px] tracking-[0.1em] text-eng-ink/85">
                  {s.name}
                </span>
                <span className="w-16 text-right text-[10px] tabular-nums text-eng-ink-faint">
                  ${s.valuation}M
                </span>
                <span className="relative h-1 w-14 bg-eng-hairline-faint">
                  <span
                    className="absolute inset-y-0 left-0"
                    style={{
                      width: `${(s.valuation / total) * 260}%`,
                      maxWidth: "100%",
                      background: "var(--cyan)",
                      boxShadow: "0 0 10px var(--cyan)",
                    }}
                  />
                </span>
              </button>
            ))}
        </div>
      </Bracket>

      {/* hovered metrics card */}
      {hovered && (
        <Bracket className="pointer-events-none absolute bottom-24 left-1/2 w-[420px] -translate-x-1/2 p-4 animate-void-boot">
          <div className="flex items-baseline justify-between">
            <div>
              <div className="display-font text-lg text-eng-ink text-glow">{hovered.name}</div>
              <Label>
                {hovered.sector} / {hovered.stage}
              </Label>
            </div>
            <div className="text-right">
              <div className="display-font text-2xl text-cyan-hot">${hovered.valuation}M</div>
              <div className="text-[10px] tracking-[0.2em] text-eng-ink-faint">MARK</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-4 gap-3">
            {[
              ["MULTIPLE", `${hovered.multiple.toFixed(1)}X`],
              ["MOMENTUM", hovered.momentum.toFixed(2)],
              ["ORBIT", `${hovered.orbit.toFixed(1)} AU`],
              ["PERIOD", `${(60 / hovered.speed).toFixed(0)} D`],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="text-[9px] tracking-[0.22em] text-eng-ink-faint">{k}</div>
                <div className="mt-0.5 text-sm tabular-nums text-eng-ink/90">{v}</div>
              </div>
            ))}
          </div>
        </Bracket>
      )}
    </div>
  );
}
