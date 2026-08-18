/**
 * Lens definitions for the radar. The PRODUCT scan opens the interior over a
 * product silhouette, then DEFENSE SWARM / UNDERGROUND GRID / SEISMIC RISK
 * read a full terrain volume. All are amber-gold, so the lattice reads as a
 * single golden volume under different moods.
 */
import * as THREE from "three";

export type LensId = "product" | "defense" | "city" | "seismic";

export interface LensConfig {
  id: LensId;
  name: string;
  designation: string;
  hex: string;
  color: THREE.Color;
  scanLabel: string;
}

export const LENSES: Record<LensId, LensConfig> = {
  product: {
    id: "product",
    name: "PRODUCT SCAN",
    designation: "LENS/00",
    hex: "#f0a24a",
    color: new THREE.Color("#f0a24a"),
    scanLabel: "INTERNAL LAYER DEPTH",
  },
  defense: {
    id: "defense",
    name: "DEFENSE SWARM",
    designation: "LENS/01",
    hex: "#ffc76a",
    color: new THREE.Color("#ffc76a"),
    scanLabel: "ENGAGEMENT ALTITUDE",
  },
  city: {
    id: "city",
    name: "UNDERGROUND GRID",
    designation: "LENS/02",
    hex: "#e0982f",
    color: new THREE.Color("#e0982f"),
    scanLabel: "SUBSURFACE DEPTH",
  },
  seismic: {
    id: "seismic",
    name: "SEISMIC RISK",
    designation: "LENS/03",
    hex: "#b8701a",
    color: new THREE.Color("#b8701a"),
    scanLabel: "STRATA FAULT DEPTH",
  },
};

export const LENS_ORDER: LensId[] = ["product", "defense", "city", "seismic"];
/** The spatial (terrain) act of the interior: the three terrain lenses. */
export const TERRAIN_ORDER: LensId[] = ["defense", "city", "seismic"];
