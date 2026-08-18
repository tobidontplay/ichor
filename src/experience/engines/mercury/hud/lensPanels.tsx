/**
 * The Mercury lens columns. ControlColumn and TelemetryColumn route by the
 * active lens to per-use-case panels, all fed by seeded streams off the
 * shared tickers; pure instrumentation, no real data.
 */
import { useEffect, useMemo, useState } from "react";

import { LANES, LensId, NODE_NAMES, seeded, set, targets } from "../core/state";
import { Bar, LogStream, Panel, Readout, Slider, Spark, Trigger, useTicker } from "./primitives";

function useSeries(seed: number, length = 28) {
  const tick = useTicker(180);
  return useMemo(() => {
    const rnd = seeded(seed + tick);
    return Array.from({ length }, (_, i) => 0.35 + rnd() * 0.4 + Math.sin((i + tick) * 0.4) * 0.12);
  }, [seed, tick, length]);
}

/* ------------------------------- LENS 01 -------------------------------- */

function AllocatorControls() {
  const [load, setLoad] = useState(0.5);
  const tick = useTicker(200);
  const util = useMemo(() => {
    const rnd = seeded(7 + tick);
    return NODE_NAMES.map((_, i) => {
      const bias = i < 2 ? load : 1 - load;
      return Math.min(0.99, 0.18 + bias * 0.7 + rnd() * 0.08);
    });
  }, [load, tick]);

  return (
    <Panel code="CTL / 01" title="CAPACITY SURGE">
      <Slider
        label="INGRESS TRAFFIC"
        value={load}
        onChange={(v) => {
          setLoad(v);
          set("load", v);
        }}
      />
      <div className="hud-stack">
        {NODE_NAMES.map((name, i) => (
          <div key={name} className="hud-row">
            <span className="hud-row-label">{name}</span>
            <Bar value={util[i]!} tone={util[i]! > 0.86 ? "alert" : "signal"} />
            <span className="hud-row-value">{(util[i]! * 100).toFixed(1)}</span>
          </div>
        ))}
      </div>
      <p className="hud-note">MASS TRANSFER IS THE PROOF. VOLUME MOVES, LATENCY DOES NOT.</p>
    </Panel>
  );
}

function AllocatorTelemetry() {
  const series = useSeries(11);
  const tick = useTicker(160);
  const lines = useMemo(() => {
    const rnd = seeded(31 + tick);
    return Array.from({ length: 9 }, (_, i) => {
      const node = NODE_NAMES[Math.floor(rnd() * 4)]!;
      return `REBALANCE ${node} +${(rnd() * 40 + 4).toFixed(1)} GB/S  OK`;
    }).slice(0, 9);
  }, [tick]);

  return (
    <>
      <Panel code="TLM / 01" title="CLUSTER STATE">
        <Readout label="CLUSTER_HEALTH" value="99.999%" tone="signal" />
        <Readout label="ACTIVE POOLS" value="04 / 04" />
        <Readout label="REBALANCE WINDOW" value="0.9ms" />
        <Spark values={series} tone="signal" />
      </Panel>
      <Panel code="LOG / 01" title="ALLOCATION STREAM">
        <LogStream lines={lines} />
      </Panel>
    </>
  );
}

/* ------------------------------- LENS 02 -------------------------------- */

function FreightControls() {
  const [state, setState] = useState<"stable" | "struck" | "solving">("stable");
  const tick = useTicker(240);

  useEffect(() => {
    if (state !== "solving") return;
    const id = window.setTimeout(() => setState("stable"), 2200);
    return () => window.clearTimeout(id);
  }, [state]);

  return (
    <Panel code="CTL / 02" title="NETWORK STRESS">
      <div className="hud-triggers">
        <Trigger
          label="INJECT_STRIKE"
          tone="alert"
          active={state === "struck"}
          onFire={() => {
            setState("struck");
            set("turbulence", 1);
          }}
        />
        <Trigger
          label="SOLVE"
          tone="signal"
          active={state === "solving"}
          onFire={() => {
            setState("solving");
            set("turbulence", 0);
          }}
        />
      </div>
      <div className="hud-stack">
        {LANES.map((lane, i) => {
          const rnd = seeded(i * 13 + tick);
          const stress =
            state === "struck"
              ? 0.55 + rnd() * 0.45
              : state === "solving"
                ? 0.3 + rnd() * 0.2
                : 0.1 + rnd() * 0.14;
          return (
            <div key={lane.code} className="hud-row">
              <span className="hud-row-label">{lane.code}</span>
              <Bar value={stress} tone={state === "struck" ? "alert" : "signal"} />
              <span className="hud-row-value">{(lane.base * (1 + stress * 0.4)).toFixed(1)}d</span>
            </div>
          );
        })}
      </div>
      <p className="hud-note">TURBULENCE IS DISRUPTION. THE FLATTENING IS THE SOLVE.</p>
    </Panel>
  );
}

function FreightTelemetry() {
  const series = useSeries(23);
  const tick = useTicker(200);
  const lines = useMemo(() => {
    const rnd = seeded(57 + tick);
    return LANES.map(
      (lane) =>
        `LANE ${lane.code}  REROUTE ${(rnd() * 3 + 1).toFixed(0)} HOPS  ETA ${(lane.base + rnd()).toFixed(1)}d`,
    );
  }, [tick]);

  return (
    <>
      <Panel code="TLM / 02" title="SOLVER STATE">
        <Readout label="OPTIMIZATION" value="COMPLETE" tone="signal" />
        <Readout label="LANES REROUTED" value="41" />
        <Readout label="ETA RECOVERY" value="+2.4d" />
        <Spark values={series} />
      </Panel>
      <Panel code="LOG / 02" title="ROUTING STREAM">
        <LogStream lines={lines} />
      </Panel>
    </>
  );
}

/* ------------------------------- LENS 03 -------------------------------- */

function MatcherControls() {
  const [locked, setLocked] = useState(false);
  const tick = useTicker(90);

  const book = useMemo(() => {
    const rnd = seeded(97 + tick);
    return Array.from({ length: 7 }, (_, i) => ({
      bid: 4128.25 - i * 0.25 - rnd() * 0.1,
      ask: 4128.75 + i * 0.25 + rnd() * 0.1,
      bidSize: Math.floor(rnd() * 900 + 40),
      askSize: Math.floor(rnd() * 900 + 40),
    }));
  }, [tick]);

  return (
    <Panel code="CTL / 03" title="CONSTRAINT LOCK">
      <div className="hud-book">
        {book.map((row, i) => (
          <div key={i} className="hud-book-row">
            <span className="hud-book-bid">{row.bidSize}</span>
            <span className="hud-book-price">{row.bid.toFixed(2)}</span>
            <span className="hud-book-sep">/</span>
            <span className="hud-book-price">{row.ask.toFixed(2)}</span>
            <span className="hud-book-ask">{row.askSize}</span>
          </div>
        ))}
      </div>
      <Trigger
        label={locked ? "RELEASE_LOCK" : "MATCH_CONSTRAINTS"}
        tone="signal"
        active={locked}
        onFire={() => {
          const next = !locked;
          setLocked(next);
          set("freeze", next ? 1 : 0);
          set("spike", next ? 0.06 : 0.34);
        }}
      />
      <p className="hud-note">WHEN CONSTRAINTS CROSS, LIQUID BECOMES LATTICE.</p>
    </Panel>
  );
}

function MatcherTelemetry() {
  const series = useSeries(41);
  const tick = useTicker(90);
  const lines = useMemo(() => {
    const rnd = seeded(73 + tick);
    return Array.from({ length: 10 }, () => {
      const side = rnd() > 0.5 ? "BUY" : "SELL";
      return `FILL ${side} ${Math.floor(rnd() * 500 + 10)} @ ${(4128 + rnd()).toFixed(2)}  ${(rnd() * 0.4 + 0.2).toFixed(2)}ms`;
    });
  }, [tick]);

  return (
    <>
      <Panel code="TLM / 03" title="EXECUTION STATE">
        <Readout label="MATCH_LATENCY" value="0.38ms" tone="signal" />
        <Readout label="BOOK DEPTH" value="12,480" />
        <Readout label="FILL RATE" value="98.7%" />
        <Spark values={series} tone="signal" />
      </Panel>
      <Panel code="LOG / 03" title="FILL STREAM">
        <LogStream lines={lines} />
      </Panel>
    </>
  );
}

/* ------------------------------- ROUTING -------------------------------- */

export function ControlColumn({ lens }: { lens: LensId }) {
  useEffect(() => {
    // Leaving a lens releases any state it was holding on the fluid.
    return () => {
      targets.turbulence = 0;
      targets.freeze = 0;
    };
  }, [lens]);

  if (lens === "allocator") return <AllocatorControls />;
  if (lens === "freight") return <FreightControls />;
  return <MatcherControls />;
}

export function TelemetryColumn({ lens }: { lens: LensId }) {
  if (lens === "allocator") return <AllocatorTelemetry />;
  if (lens === "freight") return <FreightTelemetry />;
  return <MatcherTelemetry />;
}
