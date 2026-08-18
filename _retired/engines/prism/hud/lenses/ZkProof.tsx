/**
 * ZK proof lens. A constraint-system summary and a live proof stream whose
 * cadence is driven by beam flux; rows arrive on rAF ticks.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { makeProofRow, mulberry32, type ProofRow } from "../../instrument/mock";
import { frameState } from "../../instrument/useInstrument";

export function ZkProofOverlay() {
  const rand = useMemo(() => mulberry32(775511), []);
  const [rows, setRows] = useState<ProofRow[]>(() =>
    Array.from({ length: 9 }, (_, i) => makeProofRow(rand, 1000 + i)),
  );
  const seq = useRef(1009);
  const total = useRef(482911);
  const totalRef = useRef<HTMLSpanElement>(null);

  // Rows arrive on beam pulses: cadence is driven by the live flux.
  useEffect(() => {
    let raf = 0;
    let acc = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      acc += dt * (0.9 + frameState.flux * 4.6) * (1 - frameState.liquid * 0.9);
      if (acc >= 1) {
        acc = 0;
        total.current += 1;
        setRows((prev) => {
          const next = prev.slice(1);
          next.push(makeProofRow(rand, seq.current++));
          return next;
        });
      }
      if (totalRef.current) totalRef.current.textContent = total.current.toLocaleString("en-US");
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rand]);

  return (
    <>
      <div className="pointer-events-none absolute inset-x-4 inset-y-4 anim-rise border border-eng-gold/10" />

      {/* left: circuit summary */}
      <aside className="anim-rise pointer-events-auto absolute left-6 top-1/2 hidden w-[236px] -translate-y-1/2 flex-col gap-3 border border-eng-hairline bg-eng-void/70 p-3 backdrop-blur-md lg:flex">
        <div className="border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-cyan">CONSTRAINT SYSTEM</span>
        </div>
        <dl className="grid grid-cols-2 gap-y-2">
          {[
            ["CURVE", "BLS12-381"],
            ["SCHEME", "PLONK/KZG"],
            ["WITNESS", "PRIVATE"],
            ["SRS", "PERPETUAL"],
            ["RECURSION", "DEPTH_3"],
            ["SOUNDNESS", "2^-128"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="label-micro">{k}</dt>
              <dd className="tabular text-[10px] text-eng-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-1 border-t border-eng-hairline pt-2">
          <div className="flex items-baseline justify-between">
            <span className="label-micro">PROOFS SEALED</span>
            <span ref={totalRef} className="tabular text-[10px] text-eng-gold" />
          </div>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: 22 }, (_, i) => (
            <span
              key={i}
              className="h-6 flex-1 bg-eng-cyan/20"
              style={{
                opacity: 0.25 + ((i * 37) % 11) / 14,
                animation: `hud-flicker ${1.4 + (i % 5) * 0.22}s linear ${i * 0.06}s infinite`,
              }}
            />
          ))}
        </div>
      </aside>

      {/* right: live proof table, one row per completed traverse */}
      <aside className="anim-rise pointer-events-auto absolute right-6 top-1/2 hidden w-[360px] -translate-y-1/2 flex-col gap-2 border border-eng-hairline bg-eng-void/72 p-3 backdrop-blur-md lg:flex">
        <div className="flex items-baseline justify-between border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-gold">PROOF STREAM</span>
          <span className="label-micro">DRIVEN BY BEAM</span>
        </div>
        <div className="grid grid-cols-[92px_1fr_54px_44px] gap-x-2">
          {["COMMITMENT", "CIRCUIT", "CONSTR", "VERDICT"].map((h) => (
            <span key={h} className="label-micro">
              {h}
            </span>
          ))}
        </div>
        <div className="flex flex-col gap-[3px]">
          {rows.map((r, i) => (
            <div
              key={r.id}
              className="grid grid-cols-[92px_1fr_54px_44px] items-baseline gap-x-2 border-b border-eng-hairline-faint pb-[3px] text-[9px] leading-[1.5]"
              style={{
                opacity: 0.3 + (i / rows.length) * 0.7,
                animation: i === rows.length - 1 ? "wipe-in 0.4s var(--eng-ease) both" : undefined,
              }}
            >
              <span
                className={`tabular ${r.channel === "cyan" ? "text-eng-cyan" : "text-eng-gold"}`}
              >
                {r.hash}
              </span>
              <span className="truncate text-eng-ink-dim">{r.circuit}</span>
              <span className="tabular text-right text-eng-ink-dim">
                {r.constraints.toLocaleString("en-US")}
              </span>
              <span className="text-right text-eng-cyan">{r.verdict}</span>
            </div>
          ))}
        </div>
        <div className="mt-1 flex items-baseline justify-between border-t border-eng-hairline pt-2">
          <span className="label-micro">MEAN VERIFY</span>
          <span className="tabular text-[10px] text-eng-gold">0.18ms</span>
        </div>
      </aside>
    </>
  );
}
