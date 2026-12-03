// The two capability organs of the organism. Single source of truth for
// capability metadata: altitudes, copy, lenses. Everything else reads this
// module.
//
// ICHOR has no interior: it is the whole body of the site. The only plunge
// interior is TOMOGRAPHY RADAR. The two capability reveals (products and
// interface) are in-shaft morphs of the vein, paced by the reveal altitudes
// below, never engine entrances.
import { ALT } from "./core/altitude";

export interface EngineDef {
  id: "ichor" | "radar";
  index: string;
  name: string;
  matter: string;
  altitude: number;
  brief: string;
  interior: string;
  domain: string;
  read: string;
  lenses: string[];
  hasInterior: boolean;
  /** false: kept in the build (and the radar keeps its own canvas), but no
   *  longer met on the visitor's climb, so it cannot interrupt the story */
  onPath: boolean;
}

export const ENGINES: EngineDef[] = [
  {
    id: "ichor",
    index: "01 / 2",
    name: "ICHOR",
    matter: "LIQUID GOLD, TO START",
    altitude: ALT.ichorGate,
    brief:
      "A living material that starts as liquid gold. It changes color and form to become your product, your interface, your terrain.",
    interior: "THIS IS THE BODY / CONTINUE ASCENDING",
    domain: "FORM / FLOW / ADOPT",
    read: "Ichor starts as liquid gold. Watch it change color and take the shape of products, interfaces and terrain as you climb.",
    lenses: ["PRODUCT", "INTERFACE", "TERRAIN"],
    hasInterior: false,
    onPath: false,
  },
  {
    id: "radar",
    index: "02 / 2",
    name: "TOMOGRAPHY RADAR",
    matter: "VOXEL LATTICE",
    altitude: ALT.radar,
    brief:
      "A spatial scanning engine that slices any subject at any depth. Pair it with Ichor for layered inspection of products, terrain and infrastructure.",
    interior: "DROP INTO THE LATTICE",
    domain: "SURVEY / SLICE / TARGET",
    read: "A dense volume you can open at any depth. Drive the scan plane to slice through the subject and read what is buried.",
    lenses: ["PRODUCT", "DEFENSE SWARM", "UNDERGROUND GRID", "SEISMIC RISK"],
    hasInterior: true,
    onPath: false,
  },
];

// The reveal altitudes: in-shaft morphs of the vein, not engine entrances.
export const PRODUCT_REVEAL = ALT.product;
export const INTERFACE_REVEAL = ALT.interface;
// The second act of the radar interior: past this plunge depth the terrain
// lenses take over from the PRODUCT scan (the interior's own 0.85).
export const SPATIAL_PLUNGE = 0.55;
export const SUMMIT_START = ALT.approach;
export const SHAFT_DEPTH = 3.1;

export function engineAt(altitude: number): number {
  for (let i = 0; i < ENGINES.length; i++) {
    if (!ENGINES[i]!.onPath) continue;
    if (Math.abs(altitude - ENGINES[i]!.altitude) < 0.055) return i;
  }
  return -1;
}
