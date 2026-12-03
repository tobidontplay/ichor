// The four capability organs of Apotheosis Labs. This is the single source of
// truth for order, altitude, copy, and whether a visitor can enter an engine.
import { ALT } from "./core/altitude";

export type EngineId = "prism" | "mercury" | "radar" | "vault";

export interface EngineDef {
  id: EngineId;
  index: string;
  name: string;
  matter: string;
  altitude: number;
  brief: string;
  interior: string;
  domain: string;
  read: string;
  founder: string;
  engineer: string;
  uses: string[];
  lenses: string[];
  hasInterior: boolean;
  onPath: boolean;
}

export const ENGINES: EngineDef[] = [
  {
    id: "prism",
    index: "01 / 04",
    name: "PRISM",
    matter: "REFRACTIVE FIELD",
    altitude: 0.18,
    brief: "Make a complex system visible before you ask people to act on it.",
    interior: "ENTER THE PRISM",
    domain: "SEE / SEPARATE / UNDERSTAND",
    read: "A refractive field separates one difficult subject into readable layers.",
    founder: "See the hidden structure in a product, organization, or audience.",
    engineer: "Render complex state as a responsive field with inspectable layers.",
    uses: ["product intelligence", "research tools", "trust and proof systems"],
    lenses: ["PRODUCT INTELLIGENCE", "TRUST / PROOF", "RESEARCH FIELD"],
    hasInterior: true,
    onPath: true,
  },
  {
    id: "mercury",
    index: "02 / 04",
    name: "MERCURY",
    matter: "LIQUID DECISION FIELD",
    altitude: 0.36,
    brief: "Let a system respond when pressure, priorities, and inputs change.",
    interior: "ENTER MERCURY",
    domain: "FLOW / SOLVE / ADAPT",
    read: "Liquid metal responds to pressure and constraints, then resolves into a decision.",
    founder: "Make the next move clearer when operations become difficult to coordinate.",
    engineer: "Turn changing inputs and constraints into a dynamic material response.",
    uses: ["operations", "logistics", "decision support"],
    lenses: ["CAPACITY", "NETWORK STRESS", "CONSTRAINT MATCH"],
    hasInterior: true,
    onPath: true,
  },
  {
    id: "radar",
    index: "03 / 04",
    name: "RADAR",
    matter: "VOXEL LATTICE",
    altitude: 0.54,
    brief: "Inspect what is buried inside a place, product, or system.",
    interior: "ENTER RADAR",
    domain: "SCAN / SLICE / REVEAL",
    read: "A dense volume opens at different depths so hidden structure can be read.",
    founder: "Understand the risk, terrain, or internal structure that the surface hides.",
    engineer: "Build depth-aware inspection into a spatial interface.",
    uses: ["spatial planning", "infrastructure", "risk analysis"],
    lenses: ["PRODUCT SCAN", "UNDERGROUND GRID", "SEISMIC RISK"],
    hasInterior: true,
    onPath: true,
  },
  {
    id: "vault",
    index: "04 / 04",
    name: "VAULT",
    matter: "CONVERGENCE FIELD",
    altitude: 0.72,
    brief: "See where value, attention, and competing forces are concentrating.",
    interior: "ENTER THE VAULT",
    domain: "CONCENTRATE / MODEL / COMMIT",
    read: "A singularity gathers competing forces until the important decision becomes visible.",
    founder: "Find where resources and attention should converge next.",
    engineer: "Compose a high-energy simulation with a controlled interaction surface.",
    uses: ["portfolio strategy", "resource allocation", "prioritization"],
    lenses: ["DENSITY", "ALLOCATION", "FIELD TENSION"],
    hasInterior: true,
    onPath: true,
  },
];

export const SUMMIT_START = ALT.approach;
export const PRODUCT_REVEAL = ALT.product;
export const INTERFACE_REVEAL = ALT.interface;
export const SHAFT_DEPTH = 3.1;
export const SPATIAL_PLUNGE = 0.55;

export function engineAt(altitude: number): number {
  for (let i = 0; i < ENGINES.length; i++) {
    if (ENGINES[i]!.onPath && Math.abs(altitude - ENGINES[i]!.altitude) < 0.055) return i;
  }
  return -1;
}
