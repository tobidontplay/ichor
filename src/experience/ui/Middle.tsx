// The middle of the climb, as real DOM riding the material (see
// surface/middle.ts for the beats and their altitudes). Everything here is
// written straight to the DOM from one frame loop, so it tracks the body.
//
//  - the product page beside the shoe: Color, Gold / Brown / Black (the
//    visitor can pick; the shoe follows on the same law)
//  - the messy sheet waiting where the screen will grow, then swallowed
//  - the clean screen poured out of the column's flank, its left edge inside
//    the body, a real little orders app
//  - the wall: the brand is not gold and there are more rows than room; the
//    screen takes the brand color and re-flows its table without breaking
//  - the quiet after it, then the screen works: numbers tick, the form fills
//    itself, the chart draws its own line
import { useEffect, useRef } from "react";
import { clamp, rite, smooth } from "../rite";
import { STRINGS } from "../core/strings";
import { HUD, TYPE } from "../core/tokens";
import { BRANDS, mid, midAt, nudgeBrand } from "../surface/middle";
import { revealPresence } from "./RevealStack";

const M = STRINGS.middle;
const W = 560; // the screen's design size; it is scaled onto the slab
const H = 353;
const ROWS = 14; // the data the wall brings
const ROOM = 6; // the rows the screen has room for
const GOLD: [number, number, number] = [214, 165, 70];
const SWATCH = ["#d6a546", "#6b3a1c", "#141312"];

const hexRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const BRAND_RGB = BRANDS.map((b) => hexRgb(b.css));
const rgb = (c: readonly number[], a = 1) =>
  `rgba(${Math.round(c[0]!)}, ${Math.round(c[1]!)}, ${Math.round(c[2]!)}, ${a})`;

// sample rows for the demo screen: generic, clearly sample data
const SAMPLE = Array.from({ length: ROWS }, (_, i) => ({
  id: `#${String(1040 - i).padStart(4, "0")}`,
  who: `Customer ${String(i + 1).padStart(2, "0")}`,
  amt: 40 + ((i * 37) % 160),
  st: i % 4 === 1 ? "Pending" : "Paid",
}));
// the chart's 14 days
const SERIES = [32, 35, 31, 38, 42, 40, 47, 45, 51, 49, 56, 60, 58, 66];
const FILL = ["Sample customer", "Dress shoe", "2"];

export function Middle() {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const swatches = useRef<(HTMLButtonElement | null)[]>([]);
  const mess = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const scaler = useRef<HTMLDivElement>(null);
  const wallCard = useRef<HTMLDivElement>(null);
  const wallLines = useRef<(HTMLDivElement | null)[]>([]);
  const brandBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const after = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const more = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const kpi = useRef<(HTMLSpanElement | null)[]>([]);
  const live = useRef<HTMLSpanElement>(null);
  const line = useRef<SVGPolylineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const fields = useRef<(HTMLSpanElement | null)[]>([]);
  const submit = useRef<HTMLDivElement>(null);
  const toast = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const accent: [number, number, number] = [...GOLD];
    // the working screen's own clock: it only runs while the screen works
    let workT = 0;
    let revenue = 12480;
    const orders = 86;
    let tickAcc = 0;
    let extra = 0; // orders the self-filling form has added
    let shake = 0;
    let lastHit = 0;
    const lineLen = 1000;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const m = midAt(rite.altitude);
      const any = Math.max(m.card, m.mess, m.screen, m.after, m.wallHit * (1 - m.out));
      if (root.current) root.current.style.display = any > 0.002 ? "block" : "none";
      revealPresence.v = Math.max(m.card, m.wallHit * (1 - m.work), m.after);
      if (any <= 0.002) return;

      // ---- the product page -------------------------------------------
      if (card.current) {
        card.current.style.opacity = String(m.card);
        card.current.style.transform = `translateY(${(1 - m.card) * 10}px)`;
        card.current.style.pointerEvents = m.card > 0.5 ? "auto" : "none";
        const at = Math.round(clamp(mid.leather, 0, 2));
        swatches.current.forEach((b, i) => {
          if (!b) return;
          b.setAttribute("aria-pressed", String(i === at));
          b.style.borderColor = i === at ? "rgba(140,230,255,0.9)" : "rgba(255,255,255,0.14)";
          b.style.color = i === at ? "#fff" : "rgba(255,255,255,0.6)";
        });
      }

      // ---- the rect the slab occupies ----------------------------------
      const r = mid.rect;
      const s = Math.max(0.05, r.w / W);
      const place = (el: HTMLElement) => {
        el.style.left = `${r.x}px`;
        el.style.top = `${r.y}px`;
        el.style.width = `${Math.max(1, r.w)}px`;
        el.style.height = `${Math.max(1, r.h)}px`;
        el.style.transformOrigin = "0 0";
      };

      // ---- the mess, then the swallow ----------------------------------
      if (mess.current) {
        place(mess.current);
        const sw = smooth(0, 1, m.swallow);
        // it is drawn in toward the column (the slab's left edge), squeezed
        // and warmed to gold as it goes
        mess.current.style.opacity = String(m.mess);
        mess.current.style.width = `${W}px`;
        mess.current.style.height = `${H}px`;
        mess.current.style.transform = `scale(${s}) translate(${-sw * 60}px, ${sw * 40}px) rotate(${-2.2 * (1 - sw)}deg) scale(${1 - sw * 0.75}, ${1 - sw * 0.45})`;
        mess.current.style.filter = `sepia(${sw}) saturate(${1 + sw * 2}) blur(${sw * 3}px)`;
      }

      // ---- the clean screen --------------------------------------------
      if (screen.current && scaler.current) {
        place(screen.current);
        // it pours out of the body from its left edge
        const pour = smooth(0.05, 0.8, m.clean);
        const shown = m.screen * smooth(0, 0.25, m.clean);
        screen.current.style.opacity = String(shown);
        screen.current.style.clipPath = `inset(-40px ${(1 - pour) * 100}% -40px 0 round 14px)`;
        // the wall: a hard knock as the limit is hit, then it settles
        if (!rite.reduced && m.wallHit > 0.05 && lastHit < 0.05) shake = 1;
        lastHit = m.wallHit;
        shake = Math.max(0, shake - dt * 1.6);
        const jx = shake > 0 ? Math.sin(now * 0.06) * 6 * shake * shake : 0;
        scaler.current.style.transform = `scale(${s}) translateX(${jx}px)`;
        // the design is laid out at W wide; its height follows the slab
        scaler.current.style.height = `${Math.max(H, r.h / s)}px`;
        screen.current.style.transform = "none";

        // the brand: gold until the wall, then the brand the visitor picks
        const want = m.wallFlow > 0.001 ? BRAND_RGB[mid.brand]! : GOLD;
        const k = 1 - Math.exp(-3 * dt);
        const target = [0, 1, 2].map((i) => GOLD[i]! + (want[i]! - GOLD[i]!) * m.wallFlow);
        for (let i = 0; i < 3; i++) accent[i]! += (target[i]! - accent[i]!) * k;
        scaler.current.style.setProperty("--accent", rgb(accent));
        scaler.current.style.setProperty("--accent-soft", rgb(accent, 0.16));
        const loud = m.wallLoud * (1 - m.wallFlow);
        scaler.current.style.boxShadow = `0 0 0 ${1 + loud * 2}px ${rgb(loud > 0.05 ? [240, 90, 90] : accent, 0.35 + loud * 0.5)}, 0 30px 80px rgba(0,0,0,0.55), 0 0 ${60 * m.wallLoud}px ${rgb(accent, 0.35 * m.wallLoud)}`;

        // the data limit: 14 rows arrive; before the material adapts they
        // spill out of the screen; then the table re-flows to the room it has
        const spill = m.wallHit * (1 - m.wallFlow);
        rows.current.forEach((row, i) => {
          if (!row) return;
          const extraRow = i >= ROOM;
          if (!extraRow) return;
          row.style.display = m.wallHit > 0.01 ? "grid" : "none";
          row.style.opacity = String(m.wallHit * (1 - m.wallFlow));
          row.style.color = spill > 0.1 ? "rgb(255,140,140)" : "";
          row.style.height = `${18 * (1 - m.wallFlow)}px`;
        });
        if (over.current) over.current.style.opacity = String(spill);
        if (more.current) {
          more.current.style.opacity = String(m.wallFlow);
          more.current.textContent = M.screen.more(ROWS - ROOM + extra);
        }

        // ---- it works: tick, fill, draw ---------------------------------
        if (m.work > 0.01) workT += dt * m.work;
        const w = m.work;
        tickAcc += dt * w;
        if (tickAcc > 0.9) {
          tickAcc = 0;
          revenue += 40 + Math.round(Math.random() * 160);
        }
        if (kpi.current[0]) kpi.current[0].textContent = `$${revenue.toLocaleString("en-US")}`;
        if (kpi.current[1]) kpi.current[1].textContent = String(orders + extra);
        if (kpi.current[2])
          kpi.current[2].textContent = `$${(revenue / (orders + extra)).toFixed(2)}`;
        if (live.current)
          live.current.style.opacity = String(
            0.35 + 0.65 * w * (0.6 + 0.4 * Math.sin(now * 0.004)),
          );
        // the chart draws its own line over the first stretch of work
        const draw = clamp(workT / 3.2);
        if (line.current) line.current.style.strokeDashoffset = String(lineLen * (1 - draw));
        if (dot.current) dot.current.style.opacity = String(draw >= 1 ? 1 : 0);
        // the form fills itself, a character at a time, then sends
        const cycle = 7.5;
        const tc = workT > 0 ? workT % cycle : -1;
        let typed = tc - 0.6;
        FILL.forEach((v, i) => {
          const el = fields.current[i];
          if (!el) return;
          const n = clamp(Math.floor(typed * 14), 0, v.length);
          el.textContent = tc < 0 ? "" : v.slice(0, n);
          el.dataset["caret"] = n > 0 && n < v.length ? "1" : "0";
          typed -= v.length / 14 + 0.35;
        });
        const sendAt = 4.6;
        const pressed = tc > sendAt && tc < sendAt + 0.35;
        if (submit.current) submit.current.style.transform = pressed ? "scale(0.96)" : "none";
        if (toast.current)
          toast.current.style.opacity = tc > sendAt + 0.35 && tc < cycle - 0.4 ? "1" : "0";
        // each sent order lands in the count once per cycle
        const cycles = Math.floor((workT - sendAt - 0.35) / cycle) + 1;
        if (workT > sendAt + 0.35 && cycles > extra) extra = cycles;
      }

      // ---- the wall's words, then the quiet ------------------------------
      if (wallCard.current) {
        const on = m.wallHit * (1 - m.work);
        wallCard.current.style.opacity = String(on);
        wallCard.current.style.pointerEvents = m.wallFlow > 0.5 && on > 0.5 ? "auto" : "none";
        const ops = [1, m.wallHit, smooth(0.2, 1, m.wallHit), m.wallFlow, m.wallFlow];
        wallLines.current.forEach((el, i) => {
          if (el) el.style.opacity = String(ops[i] ?? 1);
        });
        brandBtns.current.forEach((b, i) => {
          if (!b) return;
          b.setAttribute("aria-pressed", String(i === mid.brand));
          b.style.borderColor = i === mid.brand ? BRANDS[i]!.css : "rgba(255,255,255,0.14)";
        });
      }
      if (after.current) after.current.style.opacity = String(m.after);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const inset = HUD.inset;
  const mono = {
    fontFamily: TYPE.family,
    fontSize: TYPE.hudPx,
    letterSpacing: `${TYPE.trackingEm}em`,
  };
  const sans = {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  };
  const pts = SERIES.map((v, i) => `${8 + i * (296 / (SERIES.length - 1))},${92 - v}`).join(" ");
  const lastPt = pts.split(" ").at(-1)!.split(",");

  return (
    <div
      ref={root}
      className="pointer-events-none fixed inset-0 z-[12] select-none"
      style={{ display: "none" }}
    >
      {/* the product page beside the shoe */}
      <div
        ref={card}
        className="absolute rounded-xl border border-white/10 bg-black/55 p-5 backdrop-blur-md"
        style={{ left: inset, top: "50%", marginTop: -110, width: 248, opacity: 0, ...sans }}
      >
        <div className="text-instrument" style={mono}>
          {M.product.tag}
        </div>
        <div className="mt-3 text-[22px] font-medium text-white/95">{M.product.name}</div>
        <div className="mt-1 text-[12px] text-white/55">{M.product.line}</div>
        {M.product.price && <div className="mt-3 text-[15px] text-white/90">{M.product.price}</div>}
        <div className="mt-5 text-[11px] uppercase tracking-[0.14em] text-white/50">
          {M.product.colorLabel}
        </div>
        <div className="mt-2 flex gap-2" role="group" aria-label={M.product.colorLabel}>
          {M.product.colors.map((c, i) => (
            <button
              key={c}
              ref={(el) => {
                swatches.current[i] = el;
              }}
              type="button"
              onClick={() => {
                mid.pick = i as 0 | 1 | 2;
              }}
              className="flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition-colors"
              style={{ borderColor: "rgba(255,255,255,0.14)" }}
            >
              <span
                className="h-3 w-3 rounded-full border border-white/25"
                style={{ background: SWATCH[i] }}
              />
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* the mess that waits where the screen will grow: a generic sheet */}
      <div ref={mess} className="absolute" style={{ opacity: 0 }}>
        <div
          className="h-full w-full overflow-hidden rounded-sm border border-neutral-400 bg-[#f4f4f1] text-[#222] shadow-2xl"
          style={{ fontFamily: "Calibri, Arial, sans-serif" }}
        >
          <div className="flex items-center gap-2 bg-[#2f6e3b] px-2 py-1 text-[11px] text-white">
            <span>▦</span>
            <span>{M.mess.file}</span>
          </div>
          <div className="border-b border-neutral-300 bg-[#e6e6e2] px-2 py-1 font-mono text-[10px] text-neutral-500">
            fx =SUM(D2:D9)+#REF!
          </div>
          <div
            className="grid text-[10.5px]"
            style={{ gridTemplateColumns: "28px 1.1fr 1fr 0.8fr 1fr 1.2fr" }}
          >
            {["", "A", "B", "C", "D", "E"].map((h, i) => (
              <div
                key={`h${i}`}
                className="border-b border-r border-neutral-300 bg-[#e6e6e2] px-1 text-center text-neutral-500"
              >
                {h}
              </div>
            ))}
            {[
              ["1", "item", "date", "qty", "TOTAL??", "notes"],
              ["2", "Item A", "3/4", "2", "80", "ask again"],
              ["3", "item a ", "04-03", "two", "#VALUE!", ""],
              ["4", "Item B", "March 5", "1", "120", "dup? see row 9"],
              ["5", "", "", "", "", ""],
              ["6", "ITEM C", "5/3/2026", "3", "=D4*3", "!!!"],
              ["7", "Item B", "?", "1", "120", "old"],
              ["8", "see other tab", "", "", "", ""],
              ["9", "Item B", "3/5", "1", "#REF!", "dup"],
              ["10", "", "", "", "", ""],
              ["11", "total", "", "9?", "#REF!", "fix later"],
            ].map((r, ri) =>
              r.map((c, ci) => (
                <div
                  key={`${ri}-${ci}`}
                  className="truncate border-b border-r border-neutral-300 px-1"
                  style={{
                    height: 22,
                    lineHeight: "22px",
                    background:
                      ci === 0
                        ? "#e6e6e2"
                        : ri === 3 || ri === 6
                          ? "#fff59d"
                          : ri === 2 && ci === 4
                            ? "#ffcdd2"
                            : undefined,
                    color: ci === 0 ? "#888" : c.startsWith("#") ? "#c62828" : undefined,
                    fontWeight: ri === 0 && ci ? 700 : 400,
                    textAlign: ci === 0 ? "center" : undefined,
                  }}
                >
                  {c}
                </div>
              )),
            )}
          </div>
          <div className="mt-1 flex gap-1 px-2 text-[10px] text-neutral-500">
            <span className="border border-neutral-300 bg-white px-2">Sheet1</span>
            <span className="px-2">Sheet1 (2)</span>
            <span className="px-2">old</span>
          </div>
        </div>
      </div>

      {/* the clean screen, a real little app on the slab */}
      <div ref={screen} className="absolute" style={{ opacity: 0 }}>
        <div
          ref={scaler}
          className="absolute left-0 top-0 overflow-hidden rounded-[14px] bg-[#0d1117]/95 text-white"
          style={{
            width: W,
            height: H,
            transformOrigin: "0 0",
            ...sans,
            ["--accent" as string]: rgb(GOLD),
          }}
        >
          {/* top bar */}
          <div className="flex h-9 items-center justify-between border-b border-white/[0.07] px-4">
            <div className="flex items-center gap-2 text-[13px] font-semibold">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: "var(--accent)" }} />
              {M.screen.title}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-white/60">
              <span
                ref={live}
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--accent)", opacity: 0.35 }}
              />
              {M.screen.live}
            </div>
          </div>
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-2 px-4 pt-3">
            {M.screen.kpis.map((k, i) => (
              <div
                key={k}
                className="rounded-lg border border-white/[0.07] bg-white/[0.03] px-3 py-2"
              >
                <div className="text-[9.5px] text-white/50">{k}</div>
                <span
                  ref={(el) => {
                    kpi.current[i] = el;
                  }}
                  className="mt-0.5 block text-[16px] font-semibold tabular-nums"
                >
                  {["$12,480", "86", "$145.12"][i]}
                </span>
              </div>
            ))}
          </div>
          <div className="grid gap-3 px-4 pt-3" style={{ gridTemplateColumns: "1.55fr 1fr" }}>
            <div>
              {/* chart */}
              <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-2 pb-1 pt-1.5">
                <div className="px-1 text-[9.5px] text-white/50">{M.screen.chart}</div>
                <svg viewBox="0 0 312 96" className="block h-[64px] w-full">
                  {[24, 48, 72].map((y) => (
                    <line key={y} x1="0" x2="312" y1={y} y2={y} stroke="rgba(255,255,255,0.06)" />
                  ))}
                  <polyline
                    ref={line}
                    points={pts}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    pathLength={1000}
                    style={{ strokeDasharray: 1000, strokeDashoffset: 1000 }}
                  />
                  <circle
                    ref={dot}
                    cx={lastPt[0]}
                    cy={lastPt[1]}
                    r="3.5"
                    fill="var(--accent)"
                    style={{ opacity: 0 }}
                  />
                </svg>
              </div>
              {/* table */}
              <div className="relative mt-2">
                <div className="px-1 text-[9.5px] text-white/50">{M.screen.table}</div>
                <div className="mt-1 text-[10.5px]">
                  {SAMPLE.map((r, i) => (
                    <div
                      key={r.id}
                      ref={(el) => {
                        rows.current[i] = el;
                      }}
                      className="grid items-center overflow-hidden border-b border-white/[0.05] px-1"
                      style={{
                        gridTemplateColumns: "48px 1fr 52px 54px",
                        height: 18,
                        display: i >= ROOM ? "none" : "grid",
                      }}
                    >
                      <span className="text-white/40 tabular-nums">{r.id}</span>
                      <span className="truncate text-white/80">{r.who}</span>
                      <span className="text-right tabular-nums text-white/80">${r.amt}</span>
                      <span
                        className="pl-2 text-right"
                        style={{
                          color: r.st === "Paid" ? "var(--accent)" : "rgba(255,255,255,0.45)",
                        }}
                      >
                        {r.st}
                      </span>
                    </div>
                  ))}
                  <div
                    ref={more}
                    className="px-1 pt-1 text-[9.5px] text-white/45"
                    style={{ opacity: 0 }}
                  />
                </div>
              </div>
            </div>
            {/* the form */}
            <div className="relative rounded-lg border border-white/[0.07] bg-white/[0.02] p-3">
              <div className="text-[11.5px] font-semibold">{M.screen.form}</div>
              {M.screen.fields.map((f, i) => (
                <div key={f} className="mt-2.5">
                  <div className="text-[9.5px] text-white/50">{f}</div>
                  <div className="mt-1 flex h-7 items-center rounded-md border border-white/10 bg-black/30 px-2 text-[11px] text-white/90">
                    <span
                      ref={(el) => {
                        fields.current[i] = el;
                      }}
                      className="ichor-field"
                    />
                  </div>
                </div>
              ))}
              <div
                ref={submit}
                className="mt-3 flex h-7 items-center justify-center rounded-md text-[11px] font-semibold text-black"
                style={{ background: "var(--accent)", transition: "transform 120ms" }}
              >
                {M.screen.submit}
              </div>
              <div
                ref={toast}
                className="absolute inset-x-3 bottom-2 rounded-md border px-2 py-1 text-center text-[10px]"
                style={{
                  borderColor: "var(--accent)",
                  background: "var(--accent-soft)",
                  opacity: 0,
                  transition: "opacity 300ms",
                }}
              >
                {M.screen.added}
              </div>
            </div>
          </div>
          {/* the limit, before it adapts */}
          <div
            ref={over}
            className="absolute bottom-2 left-4 rounded border border-red-400/60 bg-red-500/15 px-2 py-0.5 text-[10px] text-red-200"
            style={{ opacity: 0 }}
          >
            {M.wall.overflow}
          </div>
        </div>
      </div>

      {/* the wall's words, on the left where the product page was */}
      <div
        ref={wallCard}
        className="absolute rounded-xl border border-white/10 bg-black/55 p-5 backdrop-blur-md"
        style={{ left: inset, top: "50%", marginTop: -100, width: 260, opacity: 0, ...sans }}
      >
        {[M.wall.tag, M.wall.rule, M.wall.data, M.wall.adapted].map((t, i) => (
          <div
            key={t}
            ref={(el) => {
              wallLines.current[i] = el;
            }}
            className={i === 0 ? "text-instrument" : "mt-2 text-[13px] leading-snug text-white/85"}
            style={i === 0 ? mono : undefined}
          >
            {t}
          </div>
        ))}
        <div
          ref={(el) => {
            wallLines.current[4] = el;
          }}
          className="mt-4"
        >
          <div className="text-[10px] uppercase tracking-[0.14em] text-white/50">
            {M.wall.nudge}
          </div>
          <div className="mt-2 flex gap-2">
            {BRANDS.map((b, i) => (
              <button
                key={b.id}
                ref={(el) => {
                  brandBtns.current[i] = el;
                }}
                type="button"
                onClick={() => nudgeBrand(i)}
                className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] text-white/80"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.css }} />
                {M.wall.brands[i]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* the quiet after the wall */}
      <div
        ref={after}
        className="absolute text-instrument"
        style={{ left: inset, top: "50%", opacity: 0, ...mono }}
      >
        {M.after.toUpperCase()}
      </div>
    </div>
  );
}
