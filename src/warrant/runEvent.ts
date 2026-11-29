// The Warrant RunEvent seam (schema v1, frozen).
//
// Warrant records its own runs as an append-only JSONL log: one RunEvent per
// line, strictly increasing `seq` per run. The observatory and every Warrant
// visual in the rite render ONLY events parsed from such a log (or the
// service's /v1/runs/{id}/events feed). No Warrant engine exists yet, so this
// module ships the type and a strict parser and nothing else: there are no
// fixtures, no generators, and no fallbacks that invent events.

export const RUN_EVENT_SCHEMA_VERSION = 1 as const;

export const RUN_EVENT_KINDS = [
  "run_started",
  "node_started",
  "node_finished",
  "retrieval",
  "tool_call",
  "tool_denied",
  "llm_call",
  "claim_proposed",
  "verdict",
  "retry",
  "interrupt",
  "resumed",
  "report",
  "error",
  "run_finished",
] as const;

export type RunEventKind = (typeof RUN_EVENT_KINDS)[number];

export type RunEvent<P = Record<string, unknown>> = {
  schema_version: typeof RUN_EVENT_SCHEMA_VERSION;
  run_id: string;
  /** strictly increasing within a run, starting at 0 */
  seq: number;
  /** ISO 8601 UTC timestamp */
  ts: string;
  /** graph node that emitted the event (plan, retrieve, analyze, verify, ...) */
  node: string | null;
  kind: RunEventKind;
  /** seq of the causing event (a verdict points at its claim_proposed) */
  parent_seq: number | null;
  duration_ms: number | null;
  tokens_in: number | null;
  tokens_out: number | null;
  cost_usd: number | null;
  payload: P;
};

export type RunEventParseError = { line: number; reason: string };

export type ParsedRun = {
  events: RunEvent[];
  errors: RunEventParseError[];
};

const KIND_SET = new Set<string>(RUN_EVENT_KINDS);

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const numOrNull = (v: unknown) => v === null || isNum(v);

/** Validate one decoded object against schema v1. Returns a reason on failure. */
export function validateRunEvent(o: unknown): RunEvent | string {
  if (!o || typeof o !== "object" || Array.isArray(o)) return "not an object";
  const e = o as { [K in keyof RunEvent]?: unknown };
  if (e.schema_version !== RUN_EVENT_SCHEMA_VERSION)
    return `schema_version must be ${RUN_EVENT_SCHEMA_VERSION}`;
  if (typeof e.run_id !== "string" || !e.run_id) return "run_id must be a non-empty string";
  if (!isNum(e.seq) || !Number.isInteger(e.seq) || e.seq < 0)
    return "seq must be a non-negative integer";
  if (typeof e.ts !== "string" || Number.isNaN(Date.parse(e.ts))) return "ts must be ISO 8601";
  if (!(e.node === null || typeof e.node === "string")) return "node must be string or null";
  if (typeof e.kind !== "string" || !KIND_SET.has(e.kind)) return `unknown kind ${String(e.kind)}`;
  if (!(e.parent_seq === null || (isNum(e.parent_seq) && Number.isInteger(e.parent_seq))))
    return "parent_seq must be integer or null";
  for (const k of ["duration_ms", "tokens_in", "tokens_out", "cost_usd"] as const) {
    if (!numOrNull(e[k])) return `${k} must be number or null`;
  }
  if (!e.payload || typeof e.payload !== "object" || Array.isArray(e.payload))
    return "payload must be an object";
  return e as unknown as RunEvent;
}

/**
 * Parse a Warrant JSONL log. Invalid lines are reported, never repaired, and
 * a run whose seq does not strictly increase is reported at the offending line.
 */
export function parseRunLog(jsonl: string): ParsedRun {
  const events: RunEvent[] = [];
  const errors: RunEventParseError[] = [];
  const lastSeq = new Map<string, number>();
  jsonl.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    let decoded: unknown;
    try {
      decoded = JSON.parse(line);
    } catch {
      errors.push({ line: i + 1, reason: "invalid JSON" });
      return;
    }
    const v = validateRunEvent(decoded);
    if (typeof v === "string") {
      errors.push({ line: i + 1, reason: v });
      return;
    }
    const prev = lastSeq.get(v.run_id);
    if (prev !== undefined && v.seq <= prev) {
      errors.push({ line: i + 1, reason: `seq ${v.seq} does not increase past ${prev}` });
      return;
    }
    lastSeq.set(v.run_id, v.seq);
    events.push(v);
  });
  return { events, errors };
}
