/**
 * Deterministic mock generators. Everything is seeded lazily inside functions
 * so no randomness or I/O ever runs at module scope.
 */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HEX = "0123456789abcdef";

export function hashPrefix(rand: () => number, len = 10) {
  let out = "";
  for (let i = 0; i < len; i++) out += HEX[Math.floor(rand() * 16)] ?? "0";
  return out;
}

export interface ProofRow {
  id: number;
  hash: string;
  circuit: string;
  constraints: number;
  verdict: "VALID";
  channel: "cyan" | "gold";
  ms: string;
}

const CIRCUITS = [
  "poseidon_merkle_r1cs",
  "plonk_range_check",
  "groth16_scalar_mul",
  "halo2_lookup_tbl",
  "bulletproof_inner",
  "stark_fri_fold",
];

export function makeProofRow(rand: () => number, id: number): ProofRow {
  return {
    id,
    hash: hashPrefix(rand, 12),
    circuit: CIRCUITS[Math.floor(rand() * CIRCUITS.length)] ?? CIRCUITS[0]!,
    constraints: 1024 + Math.floor(rand() * 63488),
    verdict: "VALID",
    channel: rand() > 0.5 ? "cyan" : "gold",
    ms: (0.11 + rand() * 0.19).toFixed(2),
  };
}

const LLM_VERBS = [
  "resident_kv_cache",
  "attn_block",
  "tokenizer_merge",
  "quant_int4_pack",
  "context_window",
  "embed_lookup",
  "rope_scale",
  "sandbox_syscall_deny",
  "page_lock",
  "vault_seal",
];

export function makeLogLine(rand: () => number, seq: number) {
  const verb = LLM_VERBS[Math.floor(rand() * LLM_VERBS.length)] ?? LLM_VERBS[0]!;
  const val = (rand() * 100).toFixed(2);
  return {
    id: seq,
    t: `T+${(seq * 0.037).toFixed(3)}`,
    verb,
    val,
    level: rand() > 0.93 ? ("HOLD" as const) : ("OK" as const),
  };
}

export interface Candle {
  i: number;
  o: number;
  h: number;
  l: number;
  c: number;
  vol: number;
  t: string;
}

export function makeCandles(count = 48, seed = 20260814): Candle[] {
  const rand = mulberry32(seed);
  const out: Candle[] = [];
  let price = 118.4;
  for (let i = 0; i < count; i++) {
    const drift = 0.42;
    const move = (rand() - 0.42) * 3.4 + drift;
    const o = price;
    const c = Math.max(24, o + move);
    const h = Math.max(o, c) + rand() * 1.5;
    const l = Math.min(o, c) - rand() * 1.5;
    price = c;
    const hh = 9 + Math.floor(i / 4);
    const mm = (i % 4) * 15;
    out.push({
      i,
      o,
      h,
      l,
      c,
      vol: 0.2 + rand() * 0.8,
      t: `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`,
    });
  }
  return out;
}

export interface BookLevel {
  px: string;
  size: string;
  depth: number;
}

export function makeOrderBook(seed = 7731): { bids: BookLevel[]; asks: BookLevel[] } {
  const rand = mulberry32(seed);
  const mid = 164.22;
  const bids: BookLevel[] = [];
  const asks: BookLevel[] = [];
  for (let i = 0; i < 8; i++) {
    bids.push({
      px: (mid - 0.04 * (i + 1)).toFixed(2),
      size: (rand() * 900 + 40).toFixed(0),
      depth: 0.25 + rand() * 0.75,
    });
    asks.push({
      px: (mid + 0.04 * (i + 1)).toFixed(2),
      size: (rand() * 900 + 40).toFixed(0),
      depth: 0.25 + rand() * 0.75,
    });
  }
  return { bids, asks: asks.reverse() };
}

export const TICKER_SYMBOLS = [
  "NVDA",
  "ASML",
  "TSM",
  "AVGO",
  "MU",
  "AMD",
  "SMCI",
  "ARM",
  "INTC",
  "QCOM",
  "MRVL",
  "KLAC",
];

export function makeTicker(seed = 4412) {
  const rand = mulberry32(seed);
  return TICKER_SYMBOLS.map((sym) => {
    const chg = (rand() - 0.32) * 6;
    return {
      sym,
      px: (40 + rand() * 900).toFixed(2),
      chg: `${chg >= 0 ? "+" : ""}${chg.toFixed(2)}%`,
      up: chg >= 0,
    };
  });
}

export function makeLattice(nodes = 34, seed = 991) {
  const rand = mulberry32(seed);
  return Array.from({ length: nodes }, (_, i) => ({
    i,
    x: rand(),
    y: rand(),
    r: 0.4 + rand() * 0.6,
    phase: rand() * Math.PI * 2,
  }));
}
