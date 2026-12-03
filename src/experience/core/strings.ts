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
    founder: { label: "FOUNDER", note: "I need Apotheosis Labs to build a digital experience." },
    engineer: {
      label: "ENGINEER",
      note: "I build digital systems and want to work with the material.",
    },
    scrollHint: "SCROLL TO ASCEND",
    /** the quiet line under the two lenses before a pick */
    leanHint: "MOVE TOWARD THE ONE THAT IS YOU",
    sealedHint: (lens: string) => `SCROLL TO CONTINUE : ${lens} PATH SELECTED`,
  },

  /**
   * After the name and the shape, before the choice: what this is, in one
   * breath. Two short lines, etched out of the gathered material in turn.
   */
  intro: [
    "Apotheosis Labs is a creative digital agency.",
    "Ichor is the liquid gold it uses to shape products and interfaces.",
  ],

  /**
   * Three short etches on the climb, same mechanism and voice as the intro
   * above: two lines, etched out of the body in turn, one pair before each
   * moment (surface/middle.ts holds their altitudes).
   */
  morph: {
    /** after the choice, before the shoe */
    shoe: ["The same material does not stay a column.", "Next it becomes a product."],
    /** after the products, before the interface resolves */
    take: ["Ichor can become an interface.", "The work becomes clear."],
    /** on the approach, before the three summit switches */
    summit: ["This is the commissioning room.", "Show us what the system should become."],
  },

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
    products: [
      {
        lead: "Ichor can be products",
        connector: "like",
        name: "a shoe",
        description: "A product that changes as the material moves.",
      },
      {
        lead: "Ichor can be products",
        connector: "like",
        name: "a bottle",
        description: "A physical object with its own behavior and identity.",
      },
      {
        lead: "Ichor can be products",
        connector: "like",
        name: "a ring",
        description: "A small object made memorable through form, color, and motion.",
      },
    ],
    mess: {
      tag: "WHAT MOST TEAMS START WITH",
      file: "Example spreadsheet (placeholder)",
    },
    screen: {
      title: "Operating system",
      live: "Live system",
      description: "A digital experience turns incoming signals into a clear next move.",
      kpis: ["Signal", "Throughput", "Response"],
      chart: "System response",
      table: "Active signals",
      cols: ["Date", "Customer", "Item", "Qty", "Amount", "Status"],
      paid: "Paid",
      pending: "Pending",
      /** a row whose values were carried in from the sheet */
      fromSheet: "From sheet",
      more: (n: number) => `+ ${n} more in the full table`,
      form: "Next action",
      fields: ["Subject", "Intent", "Priority"],
      submit: "Resolve",
      added: "System updated",
    },
    wall: {
      tag: "A DIGITAL EXPERIENCE IN USE",
      rule: "The system meets the work as it arrives.",
      data: "Signals enter. Decisions become visible.",
      adapted: "The interface makes the next move clear.",
      nudge: "Choose a signal colour",
      overflow: "Signal volume exceeds the first frame.",
      brands: ["Cobalt", "Emerald", "Crimson"],
    },
    /** the quiet right after the wall */
    after: "The interface is the material, made useful.",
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
    product: "PRODUCTS THAT CHANGE COLOR",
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
