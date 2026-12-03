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
    /** before the sheet is taken in and the screen poured */
    take: ["Ichor can take this in.", "What comes out is an interface, still joined to the body."],
    /** on the approach, before the three summit switches */
    summit: [
      "You can try the material here.",
      "The same Ichor can be a product, an interface, or a place.",
    ],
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
      cols: ["Date", "Customer", "Item", "Qty", "Amount", "Status"],
      paid: "Paid",
      pending: "Pending",
      /** a row whose values were carried in from the sheet */
      fromSheet: "From sheet",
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
    summit: { label: "THE FORGE", note: "SUMMIT PLAYGROUND" },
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

  /** Act 9: the golden brief terminal, and what the visitor is told about delivery */
  brief: {
    dialogLabel: "Golden brief terminal",
    fields: {
      name: {
        label: "01 / NAME",
        question: "WHO IS MAKING THE OFFERING?",
        placeholder: "FULL NAME",
        hint: "The identity the reply returns to.",
      },
      domain: {
        label: "02 / DOMAIN",
        question: "WHAT DOMAIN DOES THE BUILD SERVE?",
        placeholder: "PRODUCT, INTERFACE, TERRAIN, OTHER",
        hint: "Where Ichor will work for you.",
      },
      desire: {
        label: "03 / DESIRE",
        question: "WHAT MUST THE ENVIRONMENT MAKE UNDENIABLE?",
        placeholder: "DESCRIBE THE RESULT YOU WANT",
        hint: "The result, not the features.",
      },
      channel: {
        label: "04 / RETURN CHANNEL",
        question: "WHERE SHOULD THE ANSWER BE SENT?",
        placeholder: "EMAIL ADDRESS",
        hint: "The address the brief reply goes to.",
      },
    },
    errors: {
      blank: "This field cannot be left blank.",
      email: "A reachable address is required so the brief can be answered.",
      rejected: "The brief was not received. Try again.",
      network: "The brief could not reach Apotheosis Labs. Check your connection and try again.",
    },
    back: "BACK",
    next: "NEXT FIELD",
    submit: "FORGE MY BRIEF",
    sending: "SENDING...",
    sent: (email: string) => `BRIEF RECEIVED. THE REPLY WILL COME TO ${email.toUpperCase()}.`,
    notConfigured:
      "BRIEF DELIVERY IS NOT CONNECTED ON THIS BUILD. NOTHING WILL BE SENT UNTIL IT IS.",
    notConfiguredAfter:
      "NOT SENT. BRIEF DELIVERY IS NOT CONNECTED YET, SO THIS BRIEF WENT NOWHERE.",
    /** the email subject Web3Forms delivers */
    subject: (name: string, domain: string) =>
      `Apotheosis Labs brief from ${name || "a visitor"}${domain ? ` (${domain})` : ""}`,
    fromName: "Apotheosis Labs Golden Brief",
  },

  /** Act 10 */
  afterimage: {
    taken: "THE OFFERING WAS TAKEN",
    signature: "APOTHEOSIS ICHOR : THE GOLDEN RITE",
    coda: "You have not filled out a form. You have fed a singularity.",
  },
} as const;
