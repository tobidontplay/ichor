// The Warrant loader seam. Reads a real Warrant run from one of two sources
// and hands back ONLY what the strict parser accepts:
//
//   VITE_WARRANT_LOG_URL                  a JSONL RunEvent log (one event per line)
//   VITE_WARRANT_API_URL + VITE_WARRANT_RUN_ID
//                                         the service's /v1/runs/{id}/events feed
//                                         (JSONL, or a JSON array of events)
//
// With neither set the seam reports "absent" and every Warrant visual stays
// hidden. Nothing here generates, pads, repairs or replays events: a failed
// fetch is an error, a bad line is a parse error, and an empty log is empty.
import { parseRunLog, validateRunEvent, type ParsedRun, type RunEvent } from "./runEvent";

export type WarrantSource =
  { kind: "log"; url: string } | { kind: "api"; url: string; runId: string };

export type WarrantLoad =
  | { status: "absent" }
  | { status: "error"; reason: string }
  | { status: "loaded"; source: WarrantSource; run: ParsedRun };

const env = (key: string): string | undefined => {
  const v =
    typeof import.meta !== "undefined" && import.meta.env
      ? (import.meta.env[key] as string | undefined)
      : undefined;
  return v && v.trim() ? v.trim() : undefined;
};

/** The configured Warrant source, or null when no log is configured. */
export function warrantSource(): WarrantSource | null {
  const log = env("VITE_WARRANT_LOG_URL");
  if (log) return { kind: "log", url: log };
  const api = env("VITE_WARRANT_API_URL");
  const runId = env("VITE_WARRANT_RUN_ID");
  if (api && runId) {
    const base = api.replace(/\/+$/, "");
    return { kind: "api", url: `${base}/v1/runs/${encodeURIComponent(runId)}/events`, runId };
  }
  return null;
}

/** Parse a feed body that may be JSONL or a JSON array of events. */
export function parseFeed(body: string): ParsedRun {
  const trimmed = body.trim();
  if (!trimmed.startsWith("[")) return parseRunLog(body);
  let arr: unknown;
  try {
    arr = JSON.parse(trimmed);
  } catch {
    return { events: [], errors: [{ line: 1, reason: "invalid JSON array" }] };
  }
  if (!Array.isArray(arr)) return { events: [], errors: [{ line: 1, reason: "not an array" }] };
  // run the array through the same strict line parser, so ordering and
  // schema rules are identical for both feed shapes
  const asLines = arr.map((o) => JSON.stringify(o)).join("\n");
  return parseRunLog(asLines);
}

/** Load the configured run. Resolves "absent" when nothing is configured. */
export async function loadWarrantRun(signal?: AbortSignal): Promise<WarrantLoad> {
  const source = warrantSource();
  if (!source) return { status: "absent" };
  try {
    const res = await fetch(source.url, {
      headers: { Accept: "application/x-ndjson, application/json, text/plain" },
      ...(signal ? { signal } : {}),
    });
    if (!res.ok) return { status: "error", reason: `HTTP ${res.status}` };
    const run = parseFeed(await res.text());
    if (source.kind === "api") {
      // the feed must belong to the run that was asked for
      const foreign = run.events.filter((e) => e.run_id !== source.runId);
      if (foreign.length) {
        run.events = run.events.filter((e) => e.run_id === source.runId);
        run.errors.push({ line: 0, reason: `${foreign.length} events from another run dropped` });
      }
    }
    return { status: "loaded", source, run };
  } catch (err) {
    if (signal?.aborted) return { status: "absent" };
    return { status: "error", reason: err instanceof Error ? err.message : String(err) };
  }
}

/** One mark on the trace: a parsed event placed on its node's lane. */
export type TraceMark = {
  seq: number;
  kind: RunEvent["kind"];
  node: string;
  lane: number;
  /** 0..1 position along the run's own clock (from the events' timestamps) */
  t: number;
  parent: number | null;
};

/**
 * Lay out parsed events for drawing: one lane per node in order of first
 * appearance, position along the run from the recorded timestamps. Pure: the
 * output is a function of the parsed events alone.
 */
export function traceLayout(events: readonly RunEvent[]): { marks: TraceMark[]; lanes: string[] } {
  const lanes: string[] = [];
  if (!events.length) return { marks: [], lanes };
  const times = events.map((e) => Date.parse(e.ts));
  const t0 = Math.min(...times);
  const span = Math.max(1, Math.max(...times) - t0);
  const marks = events.map((e, i) => {
    const node = e.node ?? "run";
    let lane = lanes.indexOf(node);
    if (lane < 0) lane = lanes.push(node) - 1;
    return {
      seq: e.seq,
      kind: e.kind,
      node,
      lane,
      t: (times[i]! - t0) / span,
      parent: e.parent_seq,
    };
  });
  return { marks, lanes };
}

export { validateRunEvent };
