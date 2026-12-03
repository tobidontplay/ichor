// The old in-shaft revelation cards (product charms, interface plate, radar)
// are off the visitor path: the middle of the climb now lives in
// ui/Middle.tsx. This module keeps the shared presence the altitude ladder
// reads, so its rung labels still give way while the middle's cards read.

/** how present the middle's left-column card is right now, 0 .. 1 */
export const revealPresence = { v: 0 };

export function RevealStack() {
  return null;
}
