// The three capability organs of Apotheosis Labs. This is the single source of
// truth for order, altitude, copy, and whether a visitor can enter an engine.
import { ALT } from "./core/altitude";

export type EngineId = "mercury" | "radar" | "vault";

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
    id: "mercury",
    index: "01 / 03",
    name: "MERCURY",
    matter: "LIQUID RESPONSE",
    altitude: 0.7,
    brief: "Let a system respond when pressure, priorities, and inputs change.",
    interior: "Enter",
    domain: "",
    read: "Ichor can be a liquid that responds. Press it, and the plan reshapes.",
    founder: "Make the next move clearer when operations become difficult to coordinate.",
    engineer: "Turn changing inputs and constraints into a dynamic material response.",
    uses: ["operations", "logistics", "decision support"],
    lenses: ["CAPACITY", "NETWORK STRESS", "CONSTRAINT MATCH"],
    hasInterior: true,
    onPath: true,
  },
  {
    id: "radar",
    index: "02 / 03",
    name: "RADAR",
    matter: "LAYERED VIEW",
    altitude: 0.84,
    brief: "Inspect what is buried inside a place, product, or system.",
    interior: "Enter",
    domain: "",
    read: "Ichor can open in layers. Look inside, and the hidden structure shows.",
    founder: "Understand the risk, terrain, or internal structure that the surface hides.",
    engineer: "Build depth-aware inspection into a spatial interface.",
    uses: ["spatial planning", "infrastructure", "risk analysis"],
    lenses: ["PRODUCT SCAN", "UNDERGROUND GRID", "SEISMIC RISK"],
    hasInterior: true,
    onPath: true,
  },
  {
    id: "vault",
    index: "03 / 03",
    name: "VAULT",
    matter: "GATHERED PRIORITY",
    altitude: 0.93,
    brief: "See where value, attention, and competing forces are concentrating.",
    interior: "Enter",
    domain: "",
    read: "Ichor can gather what competes. Pull it together, and the priorities settle.",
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
