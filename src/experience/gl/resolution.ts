// Optional internal resolution scale. OFF by default (1.0): the rite renders
// at the adaptive device pixel ratio exactly as designed. A visitor or a
// tester can opt into a lower internal resolution for weaker GPUs with
// ?res=0.75 (any value from 0.5 to 1) or localStorage "ichor:res". The look
// is unchanged apart from sharpness; nothing else reads this.
const read = (): number => {
  if (typeof window === "undefined") return 1;
  let raw: string | null = null;
  try {
    raw = new URLSearchParams(window.location.search).get("res");
    if (raw === null) raw = window.localStorage.getItem("ichor:res");
  } catch {
    raw = null;
  }
  const v = raw === null ? NaN : Number(raw);
  return Number.isFinite(v) ? Math.min(1, Math.max(0.5, v)) : 1;
};

export const RES_SCALE = read();

/**
 * The frame-time driven pixel ratio drop. OFF by default: it softened the
 * birth (down to 1200x675 on a 1600x900 window) exactly when the sphere skin
 * and the letters carry the most detail. Opt in with ?dpr=adaptive or
 * localStorage "ichor:dpr" = "adaptive".
 */
const readAdaptive = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const q = new URLSearchParams(window.location.search).get("dpr");
    return (q ?? window.localStorage.getItem("ichor:dpr")) === "adaptive";
  } catch {
    return false;
  }
};

export const ADAPTIVE_DPR = readAdaptive();
