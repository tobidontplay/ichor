// Every word the rite puts on screen, in one place.
//
// The originals are kept verbatim for now. A neutral rewrite (the plan's
// non-religious wording) can replace this table without touching a component.
// Dynamic readouts are functions so their fixed parts live here too.

export const STRINGS = {
  meta: {
    title: "Apotheosis Ichor: The Final Story",
    description:
      "A cinematic WebGL demonstration. Watch one liquid gold material, Ichor, take the shape of products, interfaces and terrain, scan a subject layer by layer, and keep changing form at the summit.",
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
      offering: "RELEASE",
      afterimage: "AFTERIMAGE",
    },
  },

  channel: {
    clear: "CHANNEL CLEAR",
    summitInRange: "THE SUMMIT IN RANGE",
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

  /**
   * After the name and the shape, before the choice: what this is, in one
   * breath. Two short lines, etched out of the gathered material in turn.
   */
  intro: [
    "Apotheosis Labs is a creative digital agency.",
    "Ichor is the liquid gold it uses to shape products and interfaces.",
  ],

  /** The middle of the climb (surface/middle.ts), in visit order */
  middle: {
    product: {
      // neutral placeholders until Tobi approves real product copy: no
      // invented name, price or materials
      tag: "PRODUCT PAGE",
      name: "Dress shoe",
      line: "Placeholder product. Copy to come.",
      price: "",
      colorLabel: "Color",
      colors: ["Gold", "Brown", "Black"],
    },
    mess: {
      tag: "WHAT MOST TEAMS START WITH",
      file: "Example spreadsheet (placeholder)",
    },
    screen: {
      title: "Orders",
      live: "Live",
      kpis: ["Revenue today", "Orders", "Avg. order"],
      chart: "Revenue, last 14 days",
      table: "Recent orders",
      more: (n: number) => `+ ${n} more in the full table`,
      form: "New order",
      fields: ["Customer", "Product", "Quantity"],
      submit: "Create order",
      added: "Order added",
    },
    wall: {
      tag: "THE WALL",
      rule: "Brand rule: the primary color is not gold.",
      data: "And 14 rows of orders, with room for 6.",
      adapted: "Adapted. The brand color holds, and every order still fits.",
      nudge: "Try another brand color",
      overflow: "14 rows. Room for 6.",
      brands: ["Cobalt", "Emerald", "Crimson"],
    },
    /** the quiet right after the wall */
    after: "It adapted. Now what can it do?",
  },

  /** the Warrant trace: shown only when a real run log is configured */
  warrant: {
    label: "WARRANT RUN",
    events: (n: number) => `${n} EVENTS FROM THE RUN LOG`,
    rejected: (n: number) => `/ ${n} LINES REJECTED`,
  },

  /** the altitude ladder's fixed rungs (engine rungs come from engines.ts) */
  ladder: {
    summit: { label: "THE SUMMIT", note: "PRODUCT, INTERFACE, PLACE" },
    bedrock: { label: "BEDROCK", note: "INITIALISATION" },
  },

  /** the small second line under each climb rung on the ladder */
  ladderNotes: {
    product: "A SHOE THAT CHANGES COLOR",
    screen: "A MESS MADE CLEAN",
    wall: "IT ADAPTS",
    working: "A SCREEN THAT WORKS",
    approach: "SUMMIT",
  },

  /** Act 3: tags beside the Ichor collars on the column */
  rungs: {
    product: "PRODUCT",
    screen: "THE SCREEN",
    wall: "THE WALL",
    working: "IT WORKS",
    approach: "APPROACH",
    meters: (m: number) => `${String(m).padStart(4, "0")} M`,
  },

  /** the summit: the material on its own, becoming each of its forms */
  summit: {
    lines: [
      "You can try the material here.",
      "The same Ichor can be a product, an interface, or a place.",
    ],
  },

  /** what the lead seam (src/lib/leads.ts) puts on a delivered email; never on screen */
  brief: {
    /** the email subject Web3Forms delivers */
    subject: (name: string, domain: string) =>
      `Apotheosis Labs brief from ${name || "a visitor"}${domain ? ` (${domain})` : ""}`,
    fromName: "Apotheosis Labs Golden Brief",
  },

  /** Act 10 */
  afterimage: {
    taken: "THE MATERIAL SETTLES",
    signature: "APOTHEOSIS ICHOR : THE GOLDEN RITE",
    coda: "One material. A product, an interface, a place.",
  },
} as const;
