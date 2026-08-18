/**
 * The auction war lens. Two desks fire bids into the core; dominance
 * drags the accretion spectrum toward cyan or ember.
 */
import { useEffect, useState } from "react";
import { engine, fireBeam } from "../state/engineState";
import { BIDDERS } from "../state/mockData";
import { Bracket, Gauge, Label, Odometer, Rail, Sparkline } from "../hud/Instruments";

type Bid = { id: string; who: string; faction: 0 | 1; amount: number };

export function AuctionLens({ active }: { active: boolean }) {
  const [high, setHigh] = useState(1450);
  const [bids, setBids] = useState<Bid[]>([]);
  const [dominance, setDominance] = useState(0.5);
  const [velocity, setVelocity] = useState<number[]>(() =>
    Array.from({ length: 40 }, () => Math.random() * 0.6 + 0.2),
  );
  const [clock, setClock] = useState(283);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      const b = BIDDERS[Math.floor(Math.random() * BIDDERS.length)];
      if (!b) return;
      setHigh((h) => {
        const next = h + Math.floor(Math.random() * 26) + 4;
        setBids((list) =>
          [{ id: `${Date.now()}`, who: b.id, faction: b.faction, amount: next }, ...list].slice(
            0,
            8,
          ),
        );
        return next;
      });
      const angle =
        b.faction === 0
          ? Math.PI * 0.5 + (Math.random() - 0.5) * 0.5
          : Math.PI * 1.5 + (Math.random() - 0.5) * 0.5;
      fireBeam(angle, b.faction, 0.85 + Math.random() * 0.5);
      setDominance((d) => Math.max(0.05, Math.min(0.95, d + (b.faction === 1 ? 0.07 : -0.07))));
      setVelocity((v) => [...v.slice(1), 0.3 + Math.random() * 0.7]);
    }, 1400);
    return () => clearInterval(id);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    // the mock auction is a live war, not a resolved event: the clock wraps
    // rather than pinning at 00:00 forever
    const id = setInterval(() => setClock((c) => (c > 0 ? c - 1 : 283)), 1000);
    return () => clearInterval(id);
  }, [active]);

  useEffect(() => {
    if (!active) return;
    engine.spectralTarget = dominance;
    engine.turbulenceTarget =
      0.4 + Math.abs(dominance - 0.5) * 0.2 + (1 - Math.abs(dominance - 0.5) * 2) * 0.55;
    // leaving the lens returns the field to its neutral reading
    return () => {
      engine.spectralTarget = 0.5;
      engine.turbulenceTarget = 0.2;
    };
  }, [dominance, active]);

  const manualBid = (faction: 0 | 1) => {
    const next = high + 25 + Math.floor(Math.random() * 40);
    setHigh(next);
    fireBeam(faction === 0 ? Math.PI * 0.5 : Math.PI * 1.5, faction, 1.5);
    setDominance((d) => Math.max(0.03, Math.min(0.97, d + (faction === 1 ? 0.16 : -0.16))));
    setBids((list) =>
      [
        {
          id: `${Date.now()}`,
          who: faction === 0 ? "YOUR DESK / CYAN" : "YOUR DESK / EMBER",
          faction,
          amount: next,
        },
        ...list,
      ].slice(0, 8),
    );
    engine.diskTarget = Math.min(engine.diskTarget + 0.2, 1.7);
  };

  const mm = String(Math.floor(clock / 60)).padStart(2, "0");
  const ss = String(clock % 60).padStart(2, "0");

  return (
    <div
      className={`pointer-events-none absolute inset-0 transition-all duration-700 ${
        active ? "opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      {/* left faction */}
      <Bracket className="pointer-events-auto absolute left-6 top-28 w-[320px] p-5 animate-void-boot">
        <Label>LENS 03 / LIVE AUCTION WAR</Label>
        <div className="mt-2 display-font text-xl text-eng-ink text-glow">BIDS BURN COLOR</div>
        <p className="mt-1 text-[11px] leading-relaxed text-eng-ink-faint">
          TWO DESKS FIRE INTO THE CORE FROM OPPOSITE SIDES. THE WINNING SIDE DRAGS THE ACCRETION
          SPECTRUM WITH IT.
        </p>
        <div className="mt-5 display-font text-3xl text-cyan-hot text-glow">
          <Odometer value={high} suffix=" ETH" />
        </div>
        <div className="text-[10px] tracking-[0.24em] text-eng-ink-faint">HIGH BID</div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => manualBid(0)}
            className="border py-3 text-[10px] tracking-[0.24em]"
            style={{
              borderColor: "var(--cyan)",
              color: "var(--cyan)",
              boxShadow: "var(--glow-cyan)",
            }}
          >
            [ BID CYAN ]
          </button>
          <button
            onClick={() => manualBid(1)}
            className="border py-3 text-[10px] tracking-[0.24em]"
            style={{
              borderColor: "var(--crimson)",
              color: "var(--crimson)",
              boxShadow: "var(--glow-crimson)",
            }}
          >
            [ BID EMBER ]
          </button>
        </div>
        <div className="mt-4">
          <Sparkline data={velocity} tone={dominance > 0.5 ? "crimson" : "cyan"} />
          <div className="mt-1 flex justify-between text-[9px] tracking-[0.2em] text-eng-ink-faint">
            <span>BID VELOCITY</span>
            <span>LIVE</span>
          </div>
        </div>
      </Bracket>

      {/* right ladder */}
      <Bracket
        tone={dominance > 0.5 ? "crimson" : "cyan"}
        className="pointer-events-auto absolute right-6 top-28 w-[340px] p-4 animate-void-boot"
      >
        <div className="flex items-center justify-between">
          <Label>BID LADDER</Label>
          <span className="text-[11px] tabular-nums text-amber-hot">
            T MINUS {mm}:{ss}
          </span>
        </div>
        <div className="mt-3 space-y-1">
          {bids.length === 0 && (
            <div className="py-6 text-center text-[10px] tracking-[0.24em] text-eng-ink-faint">
              AWAITING FIRST STRIKE
            </div>
          )}
          {bids.map((b, i) => (
            <div
              key={b.id}
              className="flex items-center justify-between px-2 py-1.5 text-[10px] tracking-[0.14em]"
              style={{
                background: i === 0 ? "oklch(0.85 0.16 199 / 0.06)" : "transparent",
                color: b.faction === 1 ? "var(--crimson)" : "var(--cyan)",
              }}
            >
              <span className="truncate">{b.who}</span>
              <span className="tabular-nums">{b.amount.toLocaleString("en-US")} ETH</span>
            </div>
          ))}
        </div>
        <div className="mt-4">
          <Rail />
        </div>
        <div className="mt-3">
          <div className="flex justify-between text-[9px] tracking-[0.2em]">
            <span style={{ color: "var(--cyan)" }}>CYAN {Math.round((1 - dominance) * 100)}%</span>
            <span style={{ color: "var(--crimson)" }}>{Math.round(dominance * 100)}% EMBER</span>
          </div>
          <div className="mt-1.5 flex h-[6px] w-full overflow-hidden hairline">
            <span
              style={{
                width: `${(1 - dominance) * 100}%`,
                background: "var(--cyan)",
                boxShadow: "0 0 12px var(--cyan)",
              }}
            />
            <span
              style={{
                width: `${dominance * 100}%`,
                background: "var(--crimson)",
                boxShadow: "0 0 12px var(--crimson)",
              }}
            />
          </div>
          <div className="mt-1 text-center text-[9px] tracking-[0.24em] text-eng-ink-faint">
            SPECTRAL DOMINANCE
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <Gauge label="RING INSTABILITY" value={engine.turbulence} tone="amber" />
        </div>
      </Bracket>
    </div>
  );
}
