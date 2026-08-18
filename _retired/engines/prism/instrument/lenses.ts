export type LensId = "raw" | "memory" | "zk" | "sentiment";

export interface TelemetryLine {
  key: string;
  value: string;
  channel: "violet" | "cyan" | "gold" | "ink";
}

export interface LensConfig {
  id: LensId;
  index: string;
  title: string;
  subtitle: string;
  /** Optical explanation, rendered as micro-copy only. */
  optic: string;
  telemetry: TelemetryLine[];
  /** Simulation parameters read directly by the shaders. */
  sim: {
    beams: number;
    /** 0 = free traverse, 1 = sealed containment membrane */
    contain: number;
    /** core densification multiplier */
    compress: number;
    /** beam emission gain */
    emission: number;
    /** caustic floor intensity */
    caustics: number;
    /** membrane isosurface opacity */
    membrane: number;
  };
}

export const LENSES: LensConfig[] = [
  {
    id: "raw",
    index: "00",
    title: "RAW INSTRUMENT",
    subtitle: "UNLENSED",
    optic: "Bare prism. Three collimated channels, no application shell.",
    telemetry: [
      { key: "LENS", value: "NONE", channel: "ink" },
      { key: "APERTURE", value: "OPEN", channel: "ink" },
    ],
    sim: {
      beams: 3,
      contain: 0,
      compress: 1,
      emission: 1,
      caustics: 0.35,
      membrane: 0,
    },
  },
  {
    id: "memory",
    index: "01",
    title: "AI MEMORY GUARD",
    subtitle: "LOCAL INFERENCE VAULT",
    optic:
      "Particles reach the membrane and are reflected inward. Nothing exits right. That is the containment proof.",
    telemetry: [
      { key: "CONTAINMENT", value: "100% LOCAL", channel: "cyan" },
      { key: "EXFILTRATION", value: "0.00%", channel: "gold" },
    ],
    sim: {
      beams: 1,
      contain: 1,
      compress: 2.6,
      emission: 0.12,
      caustics: 0.08,
      membrane: 1,
    },
  },
  {
    id: "zk",
    index: "02",
    title: "ZK-PROOF ENGINE",
    subtitle: "CONSTRAINT VALIDATION",
    optic:
      "The field splits into exactly two channels. Every completed traverse writes one row. The table is driven by the light.",
    telemetry: [
      { key: "PROOF_STATUS", value: "VALIDATED", channel: "cyan" },
      { key: "LATENCY", value: "0.18ms", channel: "gold" },
    ],
    sim: {
      beams: 2,
      contain: 0,
      compress: 1.35,
      emission: 1.5,
      caustics: 0.22,
      membrane: 0.22,
    },
  },
  {
    id: "sentiment",
    index: "03",
    title: "SENTIMENT WIRE",
    subtitle: "MARKET CAUSTICS",
    optic:
      "Refracted caustics fall onto the price plane. The pattern is the volatility. The candles are lit by it.",
    telemetry: [{ key: "SENTIMENT", value: "HIGHLY_BULLISH", channel: "gold" }],
    sim: {
      beams: 3,
      contain: 0,
      compress: 1.1,
      emission: 1.25,
      caustics: 1,
      membrane: 0,
    },
  },
];

export const LENS_BY_ID = Object.fromEntries(LENSES.map((l) => [l.id, l])) as Record<
  LensId,
  LensConfig
>;

export const STAGES = [
  { id: "00", name: "ENTRY", note: "PRISM AT REST" },
  { id: "01", name: "INGESTION", note: "ENTROPY RIVER" },
  { id: "02", name: "REFRACTION", note: "SPECTRAL SORT" },
  { id: "03", name: "LIQUEFACTION", note: "MERCURY YIELD" },
] as const;
