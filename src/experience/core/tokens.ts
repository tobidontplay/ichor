// Frozen design tokens for the Golden Rite (rite-v2).
//
// Every color, type size, HUD position and act timing the rite uses lives
// here. CSS mirrors the color tokens as custom properties in src/styles.css
// (--void, --ichor, --ichor-cool, --ichor-hot, --instrument); GLSL receives
// the linear values through uniforms. Change a value here, never inline.

export type RGB = readonly [number, number, number];

/** sRGB hex values, for DOM and documentation. */
export const HEX = {
  /** the void: the only background the rite ever shows */
  void: "#020204",
  /** cold instrument cyan: every HUD glyph */
  instrument: "#7fd3e0",
  instrumentBright: "#b4f1fb",
  /** gold ramp anchors, cool to white-hot */
  platinum: "#b89a70",
  amber: "#ff9e30",
  whiteHot: "#ffedc2",
} as const;

/**
 * The gold ramp, in linear-ish shader space (the renderer outputs linear and
 * the post chain applies ACES). Temperature 0 is cold platinum gold, 0.5 is
 * amber temple gold, 1 is white-hot ichor. Every gold surface reads this ramp.
 */
export const GOLD_RAMP = {
  platinum: [0.72, 0.6, 0.44] as RGB,
  amber: [1.0, 0.62, 0.19] as RGB,
  whiteHot: [1.0, 0.93, 0.76] as RGB,
} as const;

/**
 * The sealed lens marks the body for the rest of the rite: the founder path
 * burns a little hotter amber, the engineer path leans toward cool platinum.
 */
export const PATH_MARK = {
  founder: { temp: 0.08, tint: [1.0, 0.62, 0.2] as RGB, tintAmount: 0.06 },
  engineer: { temp: -0.04, tint: [0.86, 0.84, 0.8] as RGB, tintAmount: 0.22 },
} as const;

/** Physically based gold reflectance at normal incidence (linear). */
export const GOLD_F0: RGB = [1.0, 0.766, 0.336];

/** The molten core of the incoming droplets: deep amber, never white. */
export const MOLTEN_CORE: RGB = [1.0, 0.42, 0.08];

/**
 * The settled vein: a full, creamy liquid gold lit from inside, matched to the
 * previous build's column. cream is the lit center, deep the shadowed flank.
 */
export const VEIN = {
  cream: [0.6, 0.31, 0.065] as RGB,
  deep: [0.15, 0.052, 0.01] as RGB,
} as const;

/**
 * The one gold look every Ichor form shares (column, sphere, slab, products,
 * interface, terrain, Forge). saturation > 1 pushes the hue toward amber,
 * sheen scales the mirror streaks and rig glints over the liquid body, and
 * the soft shoulder (knee, shoulder) keeps crests rich instead of letting
 * ACES bleach them to pale yellow.
 */
export const GOLD_LOOK = {
  saturation: 1.18,
  sheen: 1.0,
  knee: 0.85,
  shoulder: 0.9,
} as const;

/**
 * The APOTHEOSIS slab of Act 1, as a form of the one Ichor surface: the
 * gathered sphere flattens into this long lens (an ellipsoid, the previous
 * build's proportions) and the letters are carved into its face. World units;
 * the 4.26 width to height ratio matches the letter mask.
 */
export const SLAB = {
  y: 1.0,
  // about 0.8 of the s13 size, measured against the previous build's stills
  // (the sphere about 0.35 and the slab about 0.82 of the frame height wide)
  sphereRadius: 0.8,
  halfWidth: 1.98,
  halfHeight: 0.465,
  halfDepth: 0.24,
  round: 0,
  carveDepth: 0.045,
} as const;

/**
 * The Act 1 sphere's churn: how much of the previous build's mercury
 * churn (wave + 0.9, spike + 0.55) rises on top of its resting crumple
 * (wave 0.16, spike 0.12). Full strength blew the SDF body into petals.
 */
export const SKIN = {
  wave: 0.12,
  spike: 0.2,
} as const;

/** Linear clear color that lands on #020204 after ACES and sRGB. */
export const VOID_LINEAR: RGB = [0.0018, 0.0018, 0.004];

/** Instrument cyan in linear space, for any GL readout. */
export const CYAN_LINEAR: RGB = [0.2, 0.66, 0.75];

export function goldAt(temp: number): [number, number, number] {
  const t = temp < 0 ? 0 : temp > 1 ? 1 : temp;
  const { platinum: a, amber: b, whiteHot: c } = GOLD_RAMP;
  const mix = (x: number, y: number, k: number) => x + (y - x) * k;
  if (t < 0.5) {
    const k = t / 0.5;
    return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
  }
  const k = (t - 0.5) / 0.5;
  return [mix(b[0], c[0], k), mix(b[1], c[1], k), mix(b[2], c[2], k)];
}

/** Type: one face, one size for the instrument. */
export const TYPE = {
  family: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  /** every HUD glyph and the void prompt: 9px was unreadable at 1080p, so the
   *  size follows the window (13px at 1280 wide, about 14px at 1920, 17px cap) */
  hudPx: "clamp(13px, 0.74vw, 17px)",
  /** the sentences the rite speaks (the intro, the notes under the lenses,
   *  the closing coda): larger than the instrument glyphs, about 18px at 1080p */
  readPx: "clamp(16px, 0.94vw, 21px)",
  /** letter spacing of the instrument, in em */
  trackingEm: 0.28,
  /** letter spacing of the sentences: a sentence cannot read at the glyph tracking */
  readTrackingEm: 0.07,
  lineHeight: 1.6,
} as const;

/**
 * HUD placement, in CSS pixels from the viewport edges. The four corners are
 * fixed for the whole rite: readouts never move, only their values change.
 */
export const HUD = {
  inset: 32,
  /** the void prompt sits on the bottom edge, centered */
  promptBottom: 16,
  corners: {
    topLeft: "flow / temp",
    topRight: "phase / density",
    bottomRight: "altitude / channel",
    bottomLeft: "system lines",
  },
} as const;

/**
 * Act timings, in seconds. Act 1 runs on the scroll-fed boot clock (see
 * surface/boot.ts), so every value scales together with the visitor's pace.
 */
export const TIMING = {
  /** Act 0: how long the beating thread holds alone before its words fade in */
  promptDelay: 2.2,
  /** Act 1 */
  coalesce: {
    /** faint dust fades in and drifts */
    dustIn: 0.0,
    dustInDur: 1.0,
    /** the dust gathers into one churning gold sphere */
    gatherStart: 0.3,
    gatherDur: 1.7,
    /** the sphere flattens and stretches sideways into the slab */
    slabStart: 2.5,
    slabDur: 0.9,
    /** the APOTHEOSIS letters pour in one by one, in a random order */
    lettersStart: 2.9,
    letterStagger: 0.2,
    letterDur: 0.45,
    /** after a held beat the slab melts into the twelve droplets */
    shatterStart: 5.6,
    shatterDur: 0.6,
    /** the hanging droplets fuse into one column */
    mergeStart: 6.5,
    mergeDur: 1.7,
    /** the column settles after the last droplet lands */
    settleDur: 0.7,
    /** system lines etch left to right, one after another */
    linesStart: 7.6,
    lineStagger: 0.3,
    lineDur: 0.45,
    /** the corner HUD fades in after the last line */
    hudStart: 8.6,
    hudDur: 0.8,
    /** the HUD is up; the old hand-off point to Act 2 */
    end: 9.7,
  },

  /**
   * What this is: the intro lines etch out of the settled body, one after
   * the other, then the choice begins. Same boot clock, so scroll moves it
   * and it runs on by itself at a reading pace when the visitor rests.
   */
  intro: {
    start: 9.4,
    /** was 1.5: each line gets a longer etch and the second waits for the first */
    lineStagger: 1.15,
    /** was 0.9 */
    lineDur: 0.8,
    /** the act clock may run no faster than this while the lines read (was
     *  1.5: it is now real time, so no scroll can hurry the reading) */
    vmax: 1.45,
    /** the choice begins (was 13.2: the last line now holds fully etched
     *  for about 4.3 s before the lenses reach out, it was 1.4 s) */
    end: 13.4,
  },

  /**
   * Acts 0 and 1 on scroll (see surface/boot.ts). One wheel notch moves the
   * act clock by about gain / friction * 0.042 seconds; a steady normal
   * scroll reaches the mass in under a second and the shape in about three.
   */
  boot: {
    /** act seconds per second of velocity added per unit of scroll input */
    gain: 34,
    /** exponential bleed of that velocity, per second */
    friction: 2.5,
    /** the fastest the act clock may run, act seconds per second */
    vmax: 4.5,
    /** the name holds: the clock may run no faster than nameVmax in here */
    nameHold: [4.4, 5.9] as const,
    nameVmax: 1.3,
    /** past the settled column the act runs on to the choice by itself */
    autoFrom: 8.9,
    /** the heartbeat period, seconds */
    period: 1.45,
  },

  /** reduced motion compresses Act 1 by this factor */
  reducedScale: 0.42,
} as const;

/** Physical scale of the Ichor body (world units). */
export const BODY = {
  columnRadius: 0.45,
  /** the shaft the column fills, bottom and top in world y */
  columnBottom: -2,
  columnTop: 46,
  /** upward flow speed of the liquid surface, world units per second */
  flowSpeed: 0.55,
} as const;

/** Act 0 to Act 2 camera: still, framing the vertical center. */
export const BOOT_CAMERA = {
  position: [0, 1.05, 6.2] as RGB,
  lookAt: [0, 1.25, 0] as RGB,
  fov: 42,
} as const;
