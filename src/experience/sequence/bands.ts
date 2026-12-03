import { smooth } from "../rite";

export type SequenceBand =
  | "arrival"
  | "product-shoe"
  | "product-bottle"
  | "product-ring"
  | "interface"
  | "engine-intro"
  | "engine-interior"
  | "summit";

export const BANDS: readonly { id: SequenceBand; range: readonly [number, number] }[] = [
  { id: "arrival", range: [0, 0.075] },
  { id: "product-shoe", range: [0.075, 0.165] },
  { id: "product-bottle", range: [0.165, 0.26] },
  { id: "product-ring", range: [0.26, 0.355] },
  { id: "interface", range: [0.355, 0.66] },
  { id: "engine-intro", range: [0.66, 0.69] },
  { id: "engine-interior", range: [0.69, 0.955] },
  { id: "summit", range: [0.955, 1] },
];

export function sequenceAt(altitude: number) {
  const a = Math.max(0, Math.min(1, altitude));
  const index = BANDS.findIndex(({ range }) => a >= range[0] && a <= range[1]);
  const activeIndex = index < 0 ? (a < BANDS[0]!.range[0] ? 0 : BANDS.length - 1) : index;
  const band = BANDS[activeIndex]!;
  const previous = BANDS[activeIndex - 1];
  const next = BANDS[activeIndex + 1];
  const overlap = 0.012;
  const transitionProgress = smooth(band.range[0] - overlap, band.range[1] + overlap, a);
  return {
    activeBand: band.id,
    activeIndex,
    transitionProgress,
    previousBand: previous?.id ?? null,
    nextBand: next?.id ?? null,
  } as const;
}

export function bandVisibility(altitude: number, band: SequenceBand) {
  const current = BANDS.find(({ id }) => id === band);
  if (!current) return 0;
  return smooth(current.range[0] - 0.012, current.range[1] + 0.012, altitude);
}
