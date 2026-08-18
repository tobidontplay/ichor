/**
 * Memory guard lens. A sealed-enclave overlay: a local inference log stream
 * and a resident memory ring, both animated on intervals and rAF.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { makeLogLine, mulberry32 } from "../../instrument/mock";

const RING = 48;

export function MemoryGuardOverlay() {
  const rand = useMemo(() => mulberry32(20260814), []);
  const [lines, setLines] = useState(() =>
    Array.from({ length: 14 }, (_, i) => makeLogLine(rand, i)),
  );
  const seq = useRef(14);
  const ringRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLines((prev) => {
        const next = prev.slice(1);
        next.push(makeLogLine(rand, seq.current++));
        return next;
      });
    }, 420);
    return () => window.clearInterval(id);
  }, [rand]);

  useEffect(() => {
    let raf = 0;
    let t = 0;
    const tick = () => {
      t += 0.016;
      for (let i = 0; i < RING; i++) {
        const el = ringRef.current[i];
        if (!el) continue;
        const v = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 0.41);
        el.style.opacity = String(0.12 + v * 0.8);
        el.style.height = `${3 + v * 9}px`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      {/* vault shell: the terminal closes around the prism */}
      <div className="pointer-events-none absolute inset-x-4 inset-y-4 anim-rise border border-eng-cyan/12" />
      <div className="pointer-events-none absolute inset-x-8 inset-y-8 anim-rise border border-eng-cyan/[0.06]" />

      {/* left: local inference log */}
      <aside className="anim-rise pointer-events-auto absolute left-6 top-1/2 hidden w-[300px] -translate-y-1/2 flex-col gap-2 border border-eng-hairline bg-eng-void/70 p-3 backdrop-blur-md lg:flex">
        <div className="flex items-baseline justify-between border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-cyan">LOCAL_INFERENCE_LOG</span>
          <span className="label-micro">TTY0 / NO_EGRESS</span>
        </div>
        <div className="flex flex-col gap-[3px] font-mono">
          {lines.map((l, i) => (
            <div
              key={l.id}
              className="flex items-baseline gap-2 text-[9px] leading-[1.4]"
              style={{ opacity: 0.25 + (i / lines.length) * 0.75 }}
            >
              <span className="tabular w-[52px] text-eng-ink-faint">{l.t}</span>
              <span className="flex-1 truncate text-eng-ink-dim">{l.verb}</span>
              <span className="tabular w-[42px] text-right text-eng-cyan">{l.val}</span>
              <span
                className={`w-[28px] text-right ${l.level === "OK" ? "text-eng-ink-faint" : "text-eng-gold"}`}
              >
                {l.level}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-1 flex items-center justify-between border-t border-eng-hairline pt-2">
          <span className="label-micro">SOCKETS</span>
          <span className="tabular text-[9px] text-eng-gold">0 OPEN</span>
        </div>
      </aside>

      {/* right: resident memory ring */}
      <aside className="anim-rise pointer-events-auto absolute right-6 top-1/2 hidden w-[240px] -translate-y-1/2 flex-col gap-3 border border-eng-hairline bg-eng-void/70 p-3 backdrop-blur-md lg:flex">
        <div className="flex items-baseline justify-between border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-cyan">RESIDENT MEMORY RING</span>
        </div>
        <div className="flex h-14 items-end gap-[2px]">
          {Array.from({ length: RING }, (_, i) => (
            <span
              key={i}
              ref={(el) => {
                ringRef.current[i] = el;
              }}
              className="w-full bg-eng-cyan"
              style={{ height: 3 }}
            />
          ))}
        </div>
        <dl className="grid grid-cols-2 gap-y-1.5">
          {[
            ["RESIDENT", "7.42 GB"],
            ["PAGED", "0.00 GB"],
            ["MEMBRANE", "INTACT"],
            ["REFLECTED", "18,204"],
            ["QUANT", "INT4_KV"],
            ["ENCLAVE", "SEALED"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="label-micro">{k}</dt>
              <dd className="tabular text-[10px] text-eng-ink">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </>
  );
}
