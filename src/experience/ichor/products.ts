// The three product silhouettes, shared by the in-shaft revelation mass and
// the Forge. Chunky low-poly golds, each contained inside a ~1.2 sphere so the
// substance can melt from the sphere body into the silhouette without a cut.

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export function sneakerGeometry(): THREE.BufferGeometry {
  const sole = new THREE.BoxGeometry(1.7, 0.2, 0.62).translate(0, -0.26, 0);
  const upper = new THREE.BoxGeometry(1.4, 0.55, 0.5).translate(0.05, 0.06, 0);
  const heel = new THREE.BoxGeometry(0.42, 0.8, 0.52).translate(-0.62, 0.02, 0);
  const toe = new THREE.BoxGeometry(0.45, 0.3, 0.5);
  toe.rotateZ(-0.5);
  toe.translate(0.64, -0.02, 0);
  return mergeGeometries([sole, upper, heel, toe])!;
}

export function bottleGeometry(): THREE.BufferGeometry {
  const body = new THREE.CylinderGeometry(0.46, 0.58, 0.72, 20).translate(0, 0, 0);
  const neck = new THREE.CylinderGeometry(0.16, 0.22, 0.34, 20).translate(0, 0.53, 0);
  const cap = new THREE.CylinderGeometry(0.24, 0.24, 0.16, 20).translate(0, 0.78, 0);
  return mergeGeometries([body, neck, cap])!;
}

export function ringGeometry(): THREE.BufferGeometry {
  const band = new THREE.TorusGeometry(0.5, 0.15, 14, 36);
  const gem = new THREE.BoxGeometry(0.3, 0.22, 0.3);
  gem.rotateY(Math.PI / 4);
  gem.translate(0, 0.63, 0);
  return mergeGeometries([band, gem])!;
}

export const PRODUCTS = [
  {
    make: sneakerGeometry,
    name: "SNEAKER",
    pos: [-1.15, 0, 0.45] as const,
    rot: [0, 0.35, 0] as const,
    s: 0.8,
  },
  {
    make: bottleGeometry,
    name: "BOTTLE",
    pos: [1.15, 0, -0.25] as const,
    rot: [0, -0.4, 0] as const,
    s: 0.85,
  },
  {
    make: ringGeometry,
    name: "RING",
    pos: [0, 0.62, 1.1] as const,
    rot: [0, 0.2, 0.15] as const,
    s: 0.9,
  },
];
