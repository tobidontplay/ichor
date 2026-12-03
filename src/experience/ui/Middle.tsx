// The middle of the climb, as real DOM riding the material (see
// surface/middle.ts for the beats and their altitudes). Everything here is
// written straight to the DOM from one frame loop, so it tracks the body.
//
//  - the product page beside the shoe: Color, Gold / Brown / Black (the
//    visitor can pick; the shoe follows on the same law)
//  - the messy sheet waiting where the screen will grow; then it is taken in:
//    a faint cut of its whole grid, a soft gold front that crosses the grid
//    from the column's side, the values Ichor can read lifted into the column
//    as gold glyphs, the broken cells left behind
//  - the screen poured from the joined edge the way the letters fill: a faint
//    cut of the whole interface, a soft front, the carried values settling
//    into their rows behind it. One object from here on: the orders tool
//  - the wall: the brand is not gold and there are more rows than room; the
//    screen takes the brand color and re-flows its table without breaking
//  - the quiet after it, then the screen works: numbers tick, the form fills
//    itself, the chart draws its own line
import { useEffect, useRef } from "react";
import { clamp, rite, smooth } from "../rite";
import { STRINGS } from "../core/strings";
import { HUD, TYPE } from "../core/tokens";
import { BRANDS, etchAt, mid, midAt, nudgeBrand } from "../surface/middle";
import { revealPresence } from "./RevealStack";

const M = STRINGS.middle;
/** the three morph etches, two lines each (before the shoe, the take-in, the summit) */
const ETCHES = [STRINGS.morph.shoe, STRINGS.morph.take, STRINGS.morph.summit];
const W = 560; // the screen's design size; it is scaled onto the slab
const H = 353;
const ROWS = 14; // the data the wall brings
const ROOM = 6; // the rows the screen has room for
const GOLD: [number, number, number] = [214, 165, 70];
const SWATCH = ["#d6a546", "#6b3a1c", "#141312"];
/** the molten front's hot gold (material, not the screen's accent) */
const HOT = "255, 208, 132";

const hexRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const BRAND_RGB = BRANDS.map((b) => hexRgb(b.css));
const rgb = (c: readonly number[], a = 1) =>
  `rgba(${Math.round(c[0]!)}, ${Math.round(c[1]!)}, ${Math.round(c[2]!)}, ${a})`;
const ease = (k: number) => k * k * (3 - 2 * k);

// ---- the sheet: a generic mess, clearly a placeholder ----------------------
const SHEET_COLS = "28px 1.1fr 1fr 0.8fr 1fr 1.2fr";
const SHEET_HEAD = ["", "A", "B", "C", "D", "E"];
const SHEET: string[][] = [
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
];
/** every cell of the grid, the column letters first */
const CELLS = [SHEET_HEAD, ...SHEET].flatMap((r, gi) => r.map((t, c) => ({ t, gi, r: gi - 1, c })));

type Field = "date" | "item" | "qty" | "amt";
/** The values Ichor can read, and where each one lands. Only what the sheet
 *  says: names, readable dates, quantities and amounts that survived. The
 *  duplicates (row 3, 7, 9), the errors, the formula over a broken total and
 *  the notes are left behind. Nothing is recalculated. */
const KEEP: { r: number; c: number; row: number; f: Field; v: string }[] = [
  { r: 1, c: 1, row: 2, f: "item", v: "Item A" },
  { r: 1, c: 2, row: 2, f: "date", v: "Mar 4" },
  { r: 1, c: 3, row: 2, f: "qty", v: "2" },
  { r: 1, c: 4, row: 2, f: "amt", v: "$80" },
  { r: 3, c: 1, row: 1, f: "item", v: "Item B" },
  { r: 3, c: 2, row: 1, f: "date", v: "Mar 5" },
  { r: 3, c: 3, row: 1, f: "qty", v: "1" },
  { r: 3, c: 4, row: 1, f: "amt", v: "$120" },
  { r: 5, c: 1, row: 0, f: "item", v: "Item C" },
  { r: 5, c: 2, row: 0, f: "date", v: "May 3" },
  { r: 5, c: 3, row: 0, f: "qty", v: "3" },
];
const KEEP_AT = new Map(KEEP.map((k, i) => [`${k.r}-${k.c}`, i]));
const keptIn = (row: number, f: Field) => KEEP.findIndex((k) => k.row === row && k.f === f);

// ---- the screen's orders: the carried rows, then clearly sample rows -------
type Order = { date: string; who: string; item: string; qty: string; amt: string; st: 0 | 1 | 2 };
const field = (row: number, f: Field) => KEEP[keptIn(row, f)]?.v ?? "";
const SAMPLE_DATES = [
  "Mar 3",
  "Mar 2",
  "Mar 1",
  "Feb 28",
  "Feb 27",
  "Feb 26",
  "Feb 25",
  "Feb 24",
  "Feb 23",
  "Feb 22",
  "Feb 21",
];
const TABLE: Order[] = [
  ...[0, 1, 2].map((row) => ({
    date: field(row, "date"),
    who: "",
    item: field(row, "item"),
    qty: field(row, "qty"),
    amt: field(row, "amt"),
    st: 2 as const,
  })),
  ...Array.from({ length: ROWS - 3 }, (_, i) => ({
    date: SAMPLE_DATES[i]!,
    who: `Customer ${String(i + 1).padStart(2, "0")}`,
    item: ["Item A", "Item B", "Item C"][i % 3]!,
    qty: String(1 + ((i * 2) % 3)),
    amt: `$${40 + ((i * 37) % 160)}`,
    st: (i % 4 === 1 ? 1 : 0) as 0 | 1,
  })),
];
const TABLE_COLS = "40px 1fr 44px 24px 46px 58px";
// the chart's 14 days
const SERIES = [32, 35, 31, 38, 42, 40, 47, 45, 51, 49, 56, 60, 58, 66];
const FILL = ["Sample customer", "Dress shoe", "2"];
/** where the carried glyphs hold on the body, in design px left of the slab */
const HOLD_X = -30;

export function Middle() {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const swatches = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const sheetBody = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const cutGrid = useRef<HTMLDivElement>(null);
  const cutCells = useRef<(HTMLDivElement | null)[]>([]);
  const eatFront = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const pourFront = useRef<HTMLDivElement>(null);
  const seam = useRef<HTMLDivElement>(null);
  const glyphs = useRef<(HTMLSpanElement | null)[]>([]);
  const targets = useRef<(HTMLSpanElement | null)[]>([]);
  const wallCard = useRef<HTMLDivElement>(null);
  const wallLines = useRef<(HTMLDivElement | null)[]>([]);
  const brandBtns = useRef<(HTMLButtonElement | null)[]>([]);
  const after = useRef<HTMLDivElement>(null);
  const etches = useRef<(HTMLDivElement | null)[]>([]);
  const rows = useRef<(HTMLDivElement | null)[]>([]);
  const more = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const kpi = useRef<(HTMLSpanElement | null)[]>([]);
  const live = useRef<HTMLDivElement>(null);
  const liveDot = useRef<HTMLSpanElement>(null);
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
    // the sheet's cell centers in its own design px, read once from layout
    let cells: { x: number; y: number }[] | null = null;
    const hold = KEEP.map((_, i) => ({
      x: HOLD_X + (((i * 7) % 5) - 2) * 5,
      y: 64 + i * 22,
    }));
    const cut = (el: HTMLElement | null, v: string) => {
      if (!el) return;
      el.style.maskImage = v;
      el.style.setProperty("-webkit-mask-image", v);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const m = midAt(rite.altitude);
      const any = Math.max(
        m.card,
        m.mess,
        m.swallow * (1 - m.out),
        m.screen,
        m.after,
        m.wallHit * (1 - m.out),
      );
      // the morph etches: two lines each, etched out toward the left of the
      // body the way the intro lines are, then given way. Reduced motion
      // keeps the same holds and fades in place, with no traveling front.
      const etch = etchAt(rite.altitude);
      let etchOn = 0;
      etch.forEach((e, n) => {
        const kids = etches.current[n]?.children;
        if (!kids) return;
        for (let i = 0; i < kids.length; i++) {
          const el = kids[i] as HTMLElement;
          const local = e.p[i]!;
          el.style.clipPath = rite.reduced ? "none" : `inset(0 0 0 ${(1 - local) * 100}%)`;
          el.style.opacity = String(local * e.leave);
        }
        etchOn = Math.max(etchOn, e.p[0]! * e.leave);
      });
      if (root.current)
        root.current.style.display = any > 0.002 || etchOn > 0.002 ? "block" : "none";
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

      // ---- the stage: the rect the slab occupies -------------------------
      // the sheet and the screen share one stage laid out at W wide, so the
      // values the front lifts and the rows they land in are in one space
      const r = mid.rect;
      const s = Math.max(0.05, r.w / W);
      const HS = Math.max(H, r.h / s);
      const st = stage.current;
      if (!st || !screen.current || !sheet.current) return;
      st.style.left = `${r.x}px`;
      st.style.top = `${r.y}px`;
      st.style.width = `${W}px`;
      st.style.height = `${HS}px`;
      st.style.transform = `scale(${s})`;
      const reduced = rite.reduced;

      // ---- the sheet is taken in ----------------------------------------
      // u runs 0..1 over the whole swallow; the faint cut of the grid comes
      // first, then the front crosses the grid from the column's side
      const u = m.swallow;
      if (!cells && grid.current && cutGrid.current && grid.current.offsetWidth > 0) {
        const g = grid.current;
        cutGrid.current.style.left = `${g.offsetLeft}px`;
        cutGrid.current.style.top = `${g.offsetTop}px`;
        cutGrid.current.style.width = `${g.offsetWidth}px`;
        cells = cutCells.current.map((el) =>
          el
            ? {
                x: g.offsetLeft + el.offsetLeft + el.offsetWidth / 2,
                y: g.offsetTop + el.offsetTop + el.offsetHeight / 2,
              }
            : { x: 0, y: 0 },
        );
      }
      const settle = smooth(0, 0.12, u);
      const cutIn = smooth(0.02, 0.15, u);
      const fu = clamp((u - 0.15) / 0.47);
      const F = -40 + (W + 80) * fu;
      const sheetOn = m.mess > 0.002 && fu < 1;
      sheet.current.style.display = sheetOn ? "block" : "none";
      if (sheetOn) {
        sheet.current.style.opacity = String(
          reduced ? m.mess * (1 - smooth(0.15, 0.6, u)) : m.mess,
        );
        sheet.current.style.transform = `rotate(${-2.2 * (1 - settle)}deg)`;
        // what the front has passed is gone from the sheet: taken, not faded
        cut(
          sheetBody.current,
          !reduced && fu > 0
            ? `linear-gradient(90deg, transparent ${F - 10}px, #000 ${F + 14}px)`
            : "none",
        );
        if (tag.current) tag.current.style.opacity = String(1 - smooth(0.04, 0.2, u));
        // the faint cut: the whole grid outlined in gold before anything
        // moves; each line brightens as the front reaches it and dissolves
        // into the gold behind it. Broken cells slough off at the front.
        cutCells.current.forEach((el, i) => {
          if (!el) return;
          const p = cells?.[i];
          const d = reduced || !p ? -999 : F - p.x;
          const glow = Math.exp(-((d / 20) ** 2));
          const base = 0.3 * cutIn * (d > 0 ? 1 - clamp(d / 36) : 1);
          const a = Math.min(1, base + 0.85 * glow * (fu > 0 ? 1 : 0));
          el.style.borderColor = `rgba(${HOT}, ${a.toFixed(3)})`;
          const cell = CELLS[i]!;
          if (!cell.t || KEEP_AT.has(`${cell.r}-${cell.c}`)) return;
          if (d <= 0) {
            el.style.color = "transparent";
            el.style.transform = "none";
          } else {
            const q = clamp(d / 80);
            el.style.color = `rgba(120, 104, 92, ${(0.9 * (1 - q)).toFixed(3)})`;
            el.style.transform = `translate(${-q * 4}px, ${q * q * 16}px)`;
          }
        });
        if (cutGrid.current)
          cutGrid.current.style.opacity = String(reduced ? cutIn * (1 - smooth(0.15, 0.6, u)) : 1);
      }
      if (eatFront.current) {
        const on = !reduced && fu > 0 && fu < 1 ? Math.min(1, fu * 12, (1 - fu) * 12) : 0;
        eatFront.current.style.opacity = String(on * m.mess);
        eatFront.current.style.transform = `translateX(${F}px)`;
      }

      // ---- the screen: poured from the joined edge, then the orders tool --
      // c runs 0..1 over the pour; the faint cut of the whole interface comes
      // with the slab, then a soft front fills it from the column outward
      const sc = screen.current;
      const c = m.clean;
      const ghost = 0.16 * m.cut;
      const P = -40 + (W + 80) * clamp(c / 0.9);
      const shown = m.cut > 0.001 && m.screen > 0.001;
      sc.style.display = shown ? "block" : "none";
      sc.style.height = `${HS}px`;
      if (shown) {
        const fade = 1 - m.out;
        if (reduced) {
          // no travelling front: the faint cut, then the whole screen fills in
          // place, the carried values already in their rows
          cut(sc, "none");
          sc.style.opacity = String((ghost + (1 - ghost) * smooth(0, 0.9, c)) * fade);
        } else if (c < 0.999) {
          const G = 60 + W * m.cut;
          cut(
            sc,
            `linear-gradient(90deg, #000 ${P - 26}px, rgba(0,0,0,${ghost.toFixed(3)}) ${P + 26}px, rgba(0,0,0,${ghost.toFixed(3)}) ${G}px, transparent ${G + 60}px)`,
          );
          sc.style.opacity = String(fade);
        } else {
          cut(sc, "none");
          sc.style.opacity = String(fade);
        }
      }
      if (pourFront.current) {
        const on =
          !reduced && shown && c > 0 && c < 0.92 ? Math.min(1, c * 14, (0.92 - c) * 10) : 0;
        pourFront.current.style.opacity = String(on);
        pourFront.current.style.height = `${HS}px`;
        pourFront.current.style.transform = `translateX(${P}px)`;
      }
      // the seam where the screen stays joined to the column: a thin line of
      // the living material, never a pasted window edge
      if (seam.current) {
        seam.current.style.backgroundPosition = `0 ${((now * 0.018) % 240).toFixed(1)}px`;
      }

      // ---- the carried values ------------------------------------------
      // each lifts as the front passes its cell, travels into the column and
      // holds on the body; in the pour it rides the new front into its row
      const stRect = shown && c < 0.999 ? st.getBoundingClientRect() : null;
      KEEP.forEach((k, i) => {
        const gl = glyphs.current[i];
        const tg = targets.current[i];
        const p = cells?.[CELLS.findIndex((x) => x.r === k.r && x.c === k.c)];
        let landed = c > 0.3;
        if (!reduced && gl && p) {
          const lift = 0.15 + 0.47 * ((p.x + 40) / (W + 80));
          const g = ease(clamp((u - lift) / 0.26));
          const h = hold[i]!;
          let x = p.x + (h.x - p.x) * g;
          let y = p.y + (h.y - p.y) * g - 22 * Math.sin(Math.PI * g);
          let sz = 1 - 0.2 * g;
          let vis = u >= lift ? 1 : 0;
          landed = false;
          if (shown && c >= 0.999) landed = true;
          else if (tg && shown && stRect) {
            const tr = tg.getBoundingClientRect();
            const tx = (tr.left - stRect.left) / s + tr.width / s / 2;
            const ty = (tr.top - stRect.top) / s + tr.height / s / 2;
            const g2 = ease(clamp((P - (tx - 120)) / 120));
            if (g2 > 0) {
              x = h.x + (tx - h.x) * g2;
              y = h.y + (ty - h.y) * g2 - 16 * Math.sin(Math.PI * g2);
              sz = 0.8 + 0.2 * g2;
            }
            landed = g2 >= 1;
          }
          // a held glyph breathes on the body like a landed speck
          if (g >= 1 && !landed) y += Math.sin(now * 0.002 + i * 1.3) * 1.5;
          if (landed) vis = 0;
          gl.style.opacity = String(vis * (1 - m.out));
          gl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${sz.toFixed(3)})`;
        } else if (gl) gl.style.opacity = "0";
        if (tg) tg.style.visibility = landed || !shown ? "visible" : "hidden";
      });

      // ---- the orders tool ----------------------------------------------
      {
        // the wall: a hard knock as the limit is hit, then it settles
        if (!reduced && m.wallHit > 0.05 && lastHit < 0.05) shake = 1;
        lastHit = m.wallHit;
        shake = Math.max(0, shake - dt * 1.6);
        const jx = shake > 0 ? Math.sin(now * 0.06) * 6 * shake * shake : 0;
        sc.style.transform = `translateX(${jx}px)`;

        // the one accent: gold, as it was just poured, until the wall; then
        // the brand the visitor picks
        const want = m.wallFlow > 0.001 ? BRAND_RGB[mid.brand]! : GOLD;
        const k = 1 - Math.exp(-3 * dt);
        const target = [0, 1, 2].map((i) => GOLD[i]! + (want[i]! - GOLD[i]!) * m.wallFlow);
        for (let i = 0; i < 3; i++) accent[i]! += (target[i]! - accent[i]!) * k;
        sc.style.setProperty("--accent", rgb(accent));
        sc.style.setProperty("--accent-soft", rgb(accent, 0.14));
        const loud = m.wallLoud * (1 - m.wallFlow);
        sc.style.boxShadow = `0 0 0 ${1 + loud * 2}px ${loud > 0.05 ? rgb([240, 90, 90], 0.35 + loud * 0.5) : "rgba(255,255,255,0.07)"}, 0 0 ${60 * m.wallLoud}px ${rgb(accent, 0.35 * m.wallLoud)}`;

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
        // Live is only true while the screen works
        if (live.current) live.current.style.opacity = String(smooth(0.02, 0.4, w));
        if (liveDot.current)
          liveDot.current.style.opacity = String(0.55 + 0.45 * Math.sin(now * 0.004));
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
  // the chart sits on a real baseline: y = 0 is the bottom of the plot
  const pts = SERIES.map((v, i) => `${6 + i * (300 / (SERIES.length - 1))},${84 - v}`).join(" ");
  const lastPt = pts.split(" ").at(-1)!.split(",");
  const target = (row: number, f: Field) => {
    const i = row < 3 ? keptIn(row, f) : -1;
    return i < 0
      ? undefined
      : (el: HTMLSpanElement | null) => {
          targets.current[i] = el;
        };
  };
  const status = (st: 0 | 1 | 2) =>
    st === 0 ? M.screen.paid : st === 1 ? M.screen.pending : M.screen.fromSheet;
  const front = (w: number) => ({
    width: w,
    marginLeft: -w / 2,
    background: `linear-gradient(90deg, rgba(${HOT},0) 0%, rgba(${HOT},0.16) 30%, rgba(${HOT},0.9) 50%, rgba(${HOT},0.22) 62%, rgba(${HOT},0) 100%)`,
    mixBlendMode: "screen" as const,
    filter: "blur(3px)",
  });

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

      {/* one stage on the slab: the sheet that is taken in, and the screen
          poured from the same edge */}
      <div
        ref={stage}
        className="absolute left-0 top-0"
        style={{ width: W, height: H, transformOrigin: "0 0" }}
      >
        {/* the mess that waits where the screen will grow: a generic sheet */}
        <div
          ref={sheet}
          className="absolute left-0 top-0"
          style={{ width: W, height: H, transformOrigin: "0 50%", display: "none" }}
        >
          <div
            ref={tag}
            className="text-instrument absolute bottom-full left-0 mb-2 whitespace-nowrap"
            style={mono}
          >
            {M.mess.tag}
          </div>
          <div
            ref={sheetBody}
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
              ref={grid}
              className="grid text-[10.5px]"
              style={{ gridTemplateColumns: SHEET_COLS }}
            >
              {CELLS.map(({ t, gi, r, c }) =>
                gi === 0 ? (
                  <div
                    key={`h${c}`}
                    className="border-b border-r border-neutral-300 bg-[#e6e6e2] px-1 text-center text-neutral-500"
                  >
                    {t}
                  </div>
                ) : (
                  <div
                    key={`${r}-${c}`}
                    className="truncate border-b border-r border-neutral-300 px-1"
                    style={{
                      height: 22,
                      lineHeight: "22px",
                      background:
                        c === 0
                          ? "#e6e6e2"
                          : r === 3 || r === 6
                            ? "#fff59d"
                            : r === 2 && c === 4
                              ? "#ffcdd2"
                              : undefined,
                      color: c === 0 ? "#888" : t.startsWith("#") ? "#c62828" : undefined,
                      fontWeight: r === 0 && c ? 700 : 400,
                      textAlign: c === 0 ? "center" : undefined,
                    }}
                  >
                    {t}
                  </div>
                ),
              )}
            </div>
            <div className="mt-1 flex gap-1 px-2 text-[10px] text-neutral-500">
              <span className="border border-neutral-300 bg-white px-2">Sheet1</span>
              <span className="px-2">Sheet1 (2)</span>
              <span className="px-2">old</span>
            </div>
          </div>
          {/* the faint cut of the whole grid, laid over the same cells; the
              broken values slough off from here as the front passes */}
          <div
            ref={cutGrid}
            className="absolute grid text-[10.5px]"
            style={{ gridTemplateColumns: SHEET_COLS, fontFamily: "Calibri, Arial, sans-serif" }}
          >
            {CELLS.map(({ t, gi, r, c }, i) => (
              <div
                key={`c${gi}-${c}`}
                ref={(el) => {
                  cutCells.current[i] = el;
                }}
                className="truncate border-b border-r px-1"
                style={{
                  height: gi === 0 ? undefined : 22,
                  lineHeight: gi === 0 ? undefined : "22px",
                  borderColor: "transparent",
                  color: "transparent",
                  fontWeight: r === 0 && c ? 700 : 400,
                  textAlign: c === 0 || gi === 0 ? "center" : undefined,
                }}
              >
                {t || "\u00a0"}
              </div>
            ))}
          </div>
          {/* the soft molten front that takes the grid in */}
          <div
            ref={eatFront}
            className="absolute left-0 top-0 h-full"
            style={{ ...front(64), opacity: 0 }}
          />
        </div>

        {/* the screen: the orders tool, poured from the joined edge */}
        <div
          ref={screen}
          className="absolute left-0 top-0 overflow-hidden rounded-[14px] bg-[#0a0a0b]/[0.96] text-white"
          style={{
            width: W,
            height: H,
            display: "none",
            ...sans,
            ["--accent" as string]: rgb(GOLD),
          }}
        >
          {/* the seam: the material it was poured from, still joined */}
          <div
            ref={seam}
            className="absolute inset-y-0 left-0 w-[3px]"
            style={{
              background: `linear-gradient(180deg, ${rgb(GOLD, 0.35)}, rgba(${HOT},0.95) 30%, ${rgb(GOLD, 0.55)} 55%, rgba(${HOT},0.9) 80%, ${rgb(GOLD, 0.35)})`,
              backgroundSize: "100% 240px",
              boxShadow: `0 0 8px rgba(${HOT},0.35)`,
            }}
          />
          {/* the tool's name, and Live only while it works */}
          <div className="flex h-11 items-end justify-between px-6 pb-1">
            <div className="flex items-center gap-2 text-[16px] font-semibold tracking-[-0.01em] text-white/95">
              <span className="h-2 w-2 rounded-[2px]" style={{ background: "var(--accent)" }} />
              {M.screen.title}
            </div>
            <div
              ref={live}
              className="flex items-center gap-1.5 pb-0.5 text-[9.5px] text-white/55"
              style={{ opacity: 0 }}
            >
              <span
                ref={liveDot}
                className="h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--accent)" }}
              />
              {M.screen.live}
            </div>
          </div>
          {/* the figures */}
          <div className="grid grid-cols-3 gap-6 px-6 pt-3">
            {M.screen.kpis.map((k, i) => (
              <div key={k}>
                <div className="text-[9.5px] text-white/45">{k}</div>
                <span
                  ref={(el) => {
                    kpi.current[i] = el;
                  }}
                  className="mt-0.5 block text-[19px] font-semibold tabular-nums tracking-[-0.01em] text-white/95"
                >
                  {["$12,480", "86", "$145.12"][i]}
                </span>
              </div>
            ))}
          </div>
          <div className="grid gap-6 px-6 pt-3" style={{ gridTemplateColumns: "1.75fr 1fr" }}>
            <div>
              {/* the chart: one series on a real baseline */}
              <div className="text-[9.5px] text-white/45">{M.screen.chart}</div>
              <svg
                viewBox="0 0 312 88"
                className="mt-1 block h-[50px] w-full"
                preserveAspectRatio="none"
              >
                <line x1="0" x2="312" y1="84" y2="84" stroke="rgba(255,255,255,0.14)" />
                <polyline
                  ref={line}
                  points={pts}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={1000}
                  style={{ strokeDasharray: 1000, strokeDashoffset: 1000 }}
                />
                <circle
                  ref={dot}
                  cx={lastPt[0]}
                  cy={lastPt[1]}
                  r="3"
                  fill="var(--accent)"
                  style={{ opacity: 0 }}
                />
              </svg>
              {/* the orders */}
              <div className="relative mt-3">
                <div className="text-[9.5px] text-white/45">{M.screen.table}</div>
                <div className="mt-1 text-[10px]">
                  <div
                    className="grid border-b border-white/[0.08] pb-0.5 text-[8.5px] uppercase tracking-[0.08em] text-white/35"
                    style={{ gridTemplateColumns: TABLE_COLS }}
                  >
                    {M.screen.cols.map((h, i) => (
                      <span key={h} className={i >= 3 ? "text-right" : undefined}>
                        {h}
                      </span>
                    ))}
                  </div>
                  {TABLE.map((o, i) => (
                    <div
                      key={i}
                      ref={(el) => {
                        rows.current[i] = el;
                      }}
                      className="grid items-center overflow-hidden border-b border-white/[0.05]"
                      style={{
                        gridTemplateColumns: TABLE_COLS,
                        height: 18,
                        display: i >= ROOM ? "none" : "grid",
                      }}
                    >
                      <span ref={target(i, "date")} className="tabular-nums text-white/45">
                        {o.date}
                      </span>
                      <span className="truncate text-white/80">
                        {o.who || <span className="text-white/25">·</span>}
                      </span>
                      <span ref={target(i, "item")} className="truncate text-white/80">
                        {o.item}
                      </span>
                      <span
                        ref={target(i, "qty")}
                        className="text-right tabular-nums text-white/80"
                      >
                        {o.qty}
                      </span>
                      <span
                        ref={target(i, "amt")}
                        className="text-right tabular-nums text-white/80"
                      >
                        {o.amt || <span className="text-white/25">·</span>}
                      </span>
                      <span
                        className="text-right"
                        style={{ color: o.st === 0 ? "var(--accent)" : "rgba(255,255,255,0.45)" }}
                      >
                        {status(o.st)}
                      </span>
                    </div>
                  ))}
                  <div
                    ref={more}
                    className="pt-1 text-[9.5px] text-white/45"
                    style={{ opacity: 0 }}
                  />
                </div>
              </div>
            </div>
            {/* add one: the form, inside the screen */}
            <div className="relative border-l border-white/[0.08] pl-5">
              <div className="text-[11.5px] font-semibold text-white/90">{M.screen.form}</div>
              {M.screen.fields.map((f, i) => (
                <div key={f} className="mt-2.5">
                  <div className="text-[9.5px] text-white/45">{f}</div>
                  <div className="mt-1 flex h-7 items-center rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[11px] text-white/90">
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
                className="mt-2 rounded-md border px-2 py-1 text-center text-[10px]"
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
            className="absolute bottom-2 left-6 rounded-md border border-red-400/60 bg-red-500/15 px-2 py-0.5 text-[10px] text-red-200"
            style={{ opacity: 0 }}
          >
            {M.wall.overflow}
          </div>
        </div>
        {/* the pour's soft front, over the screen */}
        <div
          ref={pourFront}
          className="absolute left-0 top-0"
          style={{ ...front(56), height: H, opacity: 0 }}
        />

        {/* the values carried from the sheet: gold glyphs */}
        {KEEP.map((k, i) => (
          <span
            key={`g${i}`}
            ref={(el) => {
              glyphs.current[i] = el;
            }}
            className="absolute left-0 top-0 whitespace-nowrap text-[10.5px] font-semibold"
            style={{
              ...sans,
              opacity: 0,
              color: `rgb(${HOT})`,
              textShadow: `0 0 6px rgba(${HOT},0.75), 0 0 1px rgba(60,30,0,0.9)`,
            }}
          >
            {SHEET[k.r]![k.c]}
          </span>
        ))}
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

      {/* the morph etches: the same two-line etch as the intro, left of the
          body, one pair before the shoe, the take-in and the summit */}
      {ETCHES.map((pair, n) => (
        <div
          key={n}
          ref={(el) => {
            etches.current[n] = el;
          }}
          className="text-instrument absolute space-y-2 text-right"
          style={{
            ...mono,
            lineHeight: TYPE.lineHeight,
            right: "calc(50% + 17vh)",
            top: "50%",
            transform: "translateY(-50%)",
            maxWidth: "30vw",
          }}
        >
          {pair.map((l) => (
            <div key={l} style={{ opacity: 0, clipPath: "inset(0 0 0 100%)" }}>
              {l}
            </div>
          ))}
        </div>
      ))}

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
