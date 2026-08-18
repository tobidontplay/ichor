/**
 * Sentiment wire lens. A caustic-lit price plane with candle history and an
 * L2 order book; hovering a candle repolarizes the field pointer.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { makeCandles, makeOrderBook } from "../../instrument/mock";
import { frameState } from "../../instrument/useInstrument";

export function SentimentWireOverlay() {
  const candles = useMemo(() => makeCandles(44), []);
  const book = useMemo(() => makeOrderBook(), []);
  const [hover, setHover] = useState<number | null>(null);

  const lo = useMemo(() => Math.min(...candles.map((c) => c.l)), [candles]);
  const hi = useMemo(() => Math.max(...candles.map((c) => c.h)), [candles]);
  const span = hi - lo || 1;
  const y = (v: number) => 100 - ((v - lo) / span) * 100;

  // hovering a candle repolarizes the field toward that timestamp
  useEffect(() => {
    if (hover === null) return;
    const t = hover / Math.max(1, candles.length - 1);
    frameState.pointerY = -(0.5 - t) * 1.2;
    return () => {
      frameState.pointerY = 0;
    };
  }, [hover, candles.length]);

  const active = hover === null ? candles[candles.length - 1]! : candles[hover]!;
  const up = active.c >= active.o;

  return (
    <>
      <div className="pointer-events-none absolute inset-x-4 inset-y-4 anim-rise border border-eng-gold/10" />

      {/* price plane: the caustics fall onto this chart */}
      <section className="anim-rise pointer-events-auto absolute bottom-40 left-6 right-6 flex flex-col gap-2 border border-eng-hairline bg-eng-void/55 p-3 backdrop-blur-sm lg:left-1/2 lg:right-6 lg:w-auto">
        <div className="flex items-baseline justify-between border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-gold">PRICE PLANE / CAUSTIC LIT</span>
          <div className="flex items-baseline gap-4">
            <span className="label-micro">{active.t}</span>
            <span className={`tabular text-[11px] ${up ? "text-eng-cyan" : "text-eng-gold"}`}>
              {active.c.toFixed(2)}
            </span>
          </div>
        </div>
        <div
          className="relative h-28 w-full"
          onPointerLeave={() => setHover(null)}
          role="presentation"
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            {[20, 40, 60, 80].map((g) => (
              <line
                key={g}
                x1="0"
                x2="100"
                y1={g}
                y2={g}
                stroke="var(--eng-hairline-faint)"
                strokeWidth="0.2"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {candles.map((c, i) => {
              const w = 100 / candles.length;
              const cx = i * w + w / 2;
              const isUp = c.c >= c.o;
              const on = hover === i;
              const col = isUp ? "var(--eng-cyan)" : "var(--eng-gold)";
              return (
                <g
                  key={c.i}
                  onPointerEnter={() => setHover(i)}
                  style={{ cursor: "crosshair" }}
                  opacity={hover === null || on ? 1 : 0.42}
                >
                  <rect x={i * w} y={0} width={w} height={100} fill="transparent" />
                  <line
                    x1={cx}
                    x2={cx}
                    y1={y(c.h)}
                    y2={y(c.l)}
                    stroke={col}
                    strokeWidth="0.6"
                    vectorEffect="non-scaling-stroke"
                  />
                  <rect
                    x={cx - w * 0.3}
                    width={w * 0.6}
                    y={Math.min(y(c.o), y(c.c))}
                    height={Math.max(0.8, Math.abs(y(c.o) - y(c.c)))}
                    fill={col}
                    fillOpacity={isUp ? 0.85 : 0.5}
                  />
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <span
              className="pointer-events-none absolute top-0 h-full w-px bg-eng-gold/45"
              style={{ left: `${((hover + 0.5) / candles.length) * 100}%` }}
            />
          )}
        </div>
        <div className="flex items-baseline justify-between border-t border-eng-hairline pt-2">
          {[
            ["OPEN", active.o.toFixed(2)],
            ["HIGH", active.h.toFixed(2)],
            ["LOW", active.l.toFixed(2)],
            ["VOL", `${(active.vol * 42).toFixed(1)}M`],
            ["POLARITY", up ? "WARM" : "COOL"],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <span className="label-micro">{k}</span>
              <span className="tabular text-[10px] text-eng-ink">{v}</span>
            </div>
          ))}
        </div>
      </section>

      {/* order book */}
      <aside className="anim-rise pointer-events-auto absolute right-6 top-1/2 hidden w-[200px] -translate-y-1/2 flex-col gap-1.5 border border-eng-hairline bg-eng-void/70 p-3 backdrop-blur-md xl:flex">
        <div className="flex items-baseline justify-between border-b border-eng-hairline pb-2">
          <span className="label-small text-eng-gold">ORDER BOOK</span>
          <span className="label-micro">L2</span>
        </div>
        {book.asks.map((a) => (
          <Level key={`a${a.px}`} px={a.px} size={a.size} depth={a.depth} tone="gold" />
        ))}
        <div className="my-1 flex items-baseline justify-between border-y border-eng-hairline py-1">
          <span className="label-micro">MID</span>
          <span className="tabular text-[10px] text-eng-ink">164.22</span>
        </div>
        {book.bids.map((b) => (
          <Level key={`b${b.px}`} px={b.px} size={b.size} depth={b.depth} tone="cyan" />
        ))}
      </aside>
    </>
  );
}

function Level({
  px,
  size,
  depth,
  tone,
}: {
  px: string;
  size: string;
  depth: number;
  tone: "cyan" | "gold";
}) {
  return (
    <div className="relative flex items-baseline justify-between px-1 py-[1px]">
      <span
        className={`absolute inset-y-0 right-0 ${tone === "cyan" ? "bg-eng-cyan/12" : "bg-eng-gold/12"}`}
        style={{ width: `${depth * 100}%` }}
      />
      <span
        className={`relative tabular text-[9px] ${tone === "cyan" ? "text-eng-cyan" : "text-eng-gold"}`}
      >
        {px}
      </span>
      <span className="relative tabular text-[9px] text-eng-ink-faint">{size}</span>
    </div>
  );
}
