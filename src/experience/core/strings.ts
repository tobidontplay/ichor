// Every word the rite puts on screen, in one place.
//
// The originals are kept verbatim for now. A neutral rewrite (the plan's
// non-religious wording) can replace this table without touching a component.
// Dynamic readouts are functions so their fixed parts live here too.

export const STRINGS = {
  meta: {
    title: "Apotheosis Ichor: The Final Story",
    description:
      "A cinematic WebGL demonstration. Watch Ichor take the shape of products, interfaces and terrain, scan a subject layer by layer, and forge your brief at the summit.",
  },

  /** Act 1: the word carved into the slab, one letter at a time */
  wordmark: "APOTHEOSIS",

  /** Act 0: the few words under the beating thread, after a beat */
  voidPrompt: "SCROLL TO GATHER",

  /** Act 1: the system lines the gold etches, left to right, in order */
  systemLines: [
    "APX KERNEL 9.4.1",
    "INPUT INTK",
    "TELEMETRY LINK",
    "ICHOR FLOW STABLE",
    "ASCENT CHANNEL OPEN",
  ],

  /** corner HUD labels; values are formatted by the readout functions */
  hud: {
    flow: "ICHOR FLOW",
    temp: "ICHOR TEMP",
    phase: "PHASE",
    density: "DENSITY",
    alt: "ALT",
    lens: "LENS",
    altUnit: "M",
    separator: " \u00b7 ",
    phaseNames: {
      void: "VOID",
      coalesce: "COALESCE",
      choice: "CHOICE",
      ascent: "ASCENT",
      summit: "SUMMIT",
      offering: "OFFERING",
      afterimage: "AFTERIMAGE",
    },
  },

  channel: {
    clear: "CHANNEL CLEAR",
    forgeInRange: "THE FORGE IN RANGE",
    gate: (label: string, pct: number) => `${label} GATE ${pct.toFixed(0)}%`,
    resident: (label: string) => `INTERIOR RESIDENT / ${label}`,
    piercing: (pct: number) => `PIERCING HORIZON / ${Math.round(pct)}%`,
  },

  /** Act 2 */
  choice: {
    founder: { label: "FOUNDER", note: "I COMMISSION ENVIRONMENTS" },
    engineer: { label: "ENGINEER", note: "I BUILD WITH THE FRAMEWORK" },
    scrollHint: "SCROLL TO ASCEND",
    /** the quiet line under the two lenses before a pick */
    leanHint: "MOVE TOWARD THE ONE THAT IS YOU",
    sealedHint: (lens: string) => `SCROLL TO ASCEND : ${lens} LENS SEALED`,
  },

  /** Acts 4 to 6: the in-shaft revelation cards */
  reveals: {
    product: {
      tag: "CAPABILITY 01 / ICHOR / PRODUCT",
      head: "YOUR PRODUCT, MADE OF ICHOR.",
      sub: "Ichor adapts to any form, any brand, any object.",
      case: "CASE / FOOTWEAR. A brand showed an unreleased sole construction before a single prototype was cut. The silhouette is Ichor; the layers inside are the radar's read.",
      /** the live label naming the form the body holds right now */
      forms: ["FORM 01 / SNEAKER", "FORM 02 / BOTTLE", "FORM 03 / RING"],
    },
    interface: {
      tag: "CAPABILITY 01 / ICHOR / INTERFACE",
      head: "ICHOR BECOMES THE INTERFACE.",
      sub: "Buttons, forms, dashboards. The interface itself becomes a physical material.",
      case: "CASE / FLIGHT DECK. Throttle and trim controls rendered in solid gold, readable at arm's length in low light, answering to the cursor.",
      forms: ["CARD : BUTTON : FIELD : TOGGLE"],
    },
    radar: {
      tag: "CAPABILITY 02 / TOMOGRAPHY RADAR",
      head: "SEE WHAT'S INSIDE.",
      sub: "Pair Ichor with Tomography Radar for layered product inspection.",
      case: "CASE / LUXURY OBJECTS. A house mapped the internals of a sealed case without opening it. Outer material, stitching, hardware, all on the scan plane.",
      forms: [] as string[],
    },
  },

  /** the Warrant trace: shown only when a real run log is configured */
  warrant: {
    label: "WARRANT RUN",
    events: (n: number) => `${n} EVENTS FROM THE RUN LOG`,
    rejected: (n: number) => `/ ${n} LINES REJECTED`,
  },

  /** the Forge's product cycle, in the order the body carves them */
  forgeProducts: ["SNEAKER", "BOTTLE", "RING"],

  /** the altitude ladder's fixed rungs (engine rungs come from engines.ts) */
  ladder: {
    summit: { label: "THE FORGE", note: "SUMMIT PLAYGROUND" },
    bedrock: { label: "BEDROCK", note: "INITIALISATION" },
  },

  /** Act 3: tags beside the Ichor collars on the column */
  rungs: {
    product: "PRODUCT",
    ichorGate: "ICHOR GATE",
    interface: "INTERFACE",
    radar: "TOMOGRAPHY RADAR",
    approach: "THE FORGE",
    meters: (m: number) => `${String(m).padStart(4, "0")} M`,
  },

  /** the commercial strip during the ascent */
  cta: {
    build: "BOOK A BUILD",
    license: "LICENSE ICHOR",
    contact: "CONTACT",
    contactAria: "Contact Apotheosis Labs at the summit",
  },

  /** Act 10 */
  afterimage: {
    taken: "THE OFFERING WAS TAKEN",
    signature: "APOTHEOSIS ICHOR : THE GOLDEN RITE",
    coda: "You have not filled out a form. You have fed a singularity.",
  },
} as const;
