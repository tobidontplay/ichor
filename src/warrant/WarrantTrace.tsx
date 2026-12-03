// The Warrant trace: the only Warrant visual in the rite. It draws marks for
// parsed RunEvents and nothing else. With no log configured (or a log that
// fails to load or holds no valid events) it renders nothing at all.
import { useEffect, useMemo, useState } from "react";
import { STRINGS } from "../experience/core/strings";
import { loadWarrantRun, traceLayout, type WarrantLoad } from "./loader";

const W = STRINGS.warrant;

export function WarrantTrace() {
  const [load, setLoad] = useState<WarrantLoad>({ status: "absent" });

  useEffect(() => {
    const ctl = new AbortController();
    void loadWarrantRun(ctl.signal).then((r) => {
      if (!ctl.signal.aborted) setLoad(r);
      if (r.status === "error" && import.meta.env?.DEV) console.warn("[warrant]", r.reason);
    });
    return () => ctl.abort();
  }, []);

  const layout = useMemo(
    () => (load.status === "loaded" ? traceLayout(load.run.events) : null),
    [load],
  );

  if (load.status !== "loaded" || !layout || layout.marks.length === 0) return null;

  const runId = load.run.events[0]!.run_id;
  const laneH = 14;
  const h = layout.lanes.length * laneH + 8;
  const errors = load.run.errors.length;

  return (
    <div
      className="pointer-events-none fixed bottom-24 right-8 z-10 w-72 select-none font-mono text-instrument"
      aria-label={W.label}
    >
      <div className="text-[11px] tracking-[0.26em] text-instrument">
        {W.label} / {runId}
      </div>
      <svg className="mt-2 w-full" viewBox={`0 0 280 ${h}`} height={h} role="img">
        {layout.lanes.map((lane, i) => (
          <g key={lane}>
            <line
              x1={64}
              x2={276}
              y1={i * laneH + 8}
              y2={i * laneH + 8}
              stroke="currentColor"
              strokeOpacity={0.2}
            />
            <text x={0} y={i * laneH + 11} fontSize={10} fill="currentColor" fillOpacity={0.85}>
              {lane.slice(0, 10).toUpperCase()}
            </text>
          </g>
        ))}
        {layout.marks.map((m) => (
          <circle
            key={`${m.seq}`}
            cx={64 + m.t * 212}
            cy={m.lane * laneH + 8}
            r={m.kind === "verdict" || m.kind === "error" ? 3 : 2}
            fill={m.kind === "error" || m.kind === "tool_denied" ? "#ff6a3d" : "#e2a64a"}
          >
            <title>{`${m.seq} ${m.kind}`}</title>
          </circle>
        ))}
      </svg>
      <div className="mt-1 text-[11px] tracking-[0.18em] text-instrument/80">
        {W.events(layout.marks.length)}
        {errors > 0 ? ` ${W.rejected(errors)}` : ""}
      </div>
    </div>
  );
}
