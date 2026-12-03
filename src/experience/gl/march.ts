// Optional relaxed ray march for the Ichor surface, OFF by default. Far from
// every surface (d > 0.3) the march may take near-full steps instead of the
// conservative 0.7. Opt in with ?march=relaxed to measure; it ships off
// unless stills at the same pin are identical.
const read = (): number => {
  if (typeof window === "undefined") return 0;
  try {
    return new URLSearchParams(window.location.search).get("march") === "relaxed" ? 1 : 0;
  } catch {
    return 0;
  }
};

export const MARCH_RELAX = read();
