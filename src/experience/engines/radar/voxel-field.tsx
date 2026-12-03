/**
 * The voxel terrain: an instanced lattice of up to 250k columns shaped by
 * seeded noise, rendered through the shared radar shaders.
 */

import { useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { fbm, ridge } from "./lib/noise";
import { voxelVertexShader, voxelFragmentShader } from "./lib/voxel-shader";
import { LENSES } from "./lib/lenses";
import { useApotheosis } from "./lib/store";

// Adaptive resolution: keep the lattice expressive without asking high-DPR
// laptops to shade a quarter-million columns through a full post stack.
function resolveGrid(): number {
  if (typeof navigator === "undefined") return 500;
  const cores = navigator.hardwareConcurrency ?? 4;
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  if (cores >= 12 && dpr <= 1.25) return 420; // ~176,400
  if (cores >= 8 && dpr <= 1.5) return 380; // ~144,400
  if (cores >= 4) return 320; // ~102,400
  return 240; // ~57,600
}

export const GRID = resolveGrid();
export const VOXEL_COUNT = GRID * GRID;
export const WORLD = 260;
const CELL = WORLD / GRID;
export const MAX_HEIGHT = 42;

const MODE_INDEX = { product: 3, defense: 0, city: 1, seismic: 2 } as const;

/**
 * The PRODUCT lens re-shapes the lattice into a bottle silhouette: a rounded
 * body, a neck, and a cap, with material channels describing its strata.
 * Heights stay under MAX_HEIGHT so the scan plane always finds material.
 */
function buildProductField() {
  const heightArr = new Float32Array(VOXEL_COUNT);
  const data = new Float32Array(VOXEL_COUNT * 4);
  const BODY_R = 34;
  const NECK_R = 12.5;
  const CAP_R = 8.6;
  const BODY_H = 20;
  const NECK_H = 27;
  const CAP_H = 34;
  let i = 0;
  for (let gx = 0; gx < GRID; gx++) {
    for (let gz = 0; gz < GRID; gz++) {
      const x = (gx - GRID / 2) * CELL;
      const z = (gz - GRID / 2) * CELL;
      const d = Math.hypot(x, z);
      const jitter = Math.abs((Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1);
      let h = 1;
      if (d < BODY_R) h = Math.max(h, 1 + (BODY_H - 1) * (1 - Math.pow(d / BODY_R, 3)));
      if (d < NECK_R) h = Math.max(h, 1 + NECK_H * (1 - Math.pow(d / NECK_R, 2)));
      if (d < CAP_R) h = Math.max(h, 1 + CAP_H * (1 - Math.pow(d / CAP_R, 2)));
      const shell = Math.min(Math.abs(d - BODY_R), Math.abs(d - NECK_R), Math.abs(d - CAP_R));
      heightArr[i] = h;
      data[i * 4 + 0] = jitter;
      data[i * 4 + 1] = Math.min(shell, 12);
      data[i * 4 + 2] = Math.max(0, 1 - d / BODY_R);
      data[i * 4 + 3] = 0;
      i++;
    }
  }
  return { heights: heightArr, data };
}

export function VoxelField() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const productField = useRef<{ heights: Float32Array; data: Float32Array } | null>(null);
  const productLive = useRef(false);
  const targetColor = useRef(new THREE.Color(LENSES.defense.hex));
  const targetVec = useRef(new THREE.Vector2());
  const targetActive = useRef(0);

  // Build the territory once: heights + per-voxel data channels.
  const { geometry, terrainHeights, terrainData } = useMemo(() => {
    const offsets = new Float32Array(VOXEL_COUNT * 3);
    const heightArr = new Float32Array(VOXEL_COUNT);
    const data = new Float32Array(VOXEL_COUNT * 4);

    let i = 0;
    for (let gx = 0; gx < GRID; gx++) {
      for (let gz = 0; gz < GRID; gz++) {
        const x = (gx - GRID / 2) * CELL;
        const z = (gz - GRID / 2) * CELL;

        // Cityscape topography: layered fbm + plateau steps + LiDAR jitter.
        const nx = gx * 0.02;
        const nz = gz * 0.02;
        let h = fbm(nx, nz, 5);
        h = Math.pow(h, 1.6);
        const blocks = fbm(gx * 0.08, gz * 0.08, 2);
        h = h * 0.7 + blocks * 0.3;
        const jitter = (Math.sin(gx * 12.9898 + gz * 78.233) * 43758.5453) % 1;
        const height = h * MAX_HEIGHT + Math.abs(jitter) * 0.6 + 0.5;

        offsets[i * 3 + 0] = x;
        offsets[i * 3 + 1] = 0;
        offsets[i * 3 + 2] = z;
        heightArr[i] = height;

        const rand = Math.abs(jitter);
        const utility = fbm(gx * 0.05 + 40, gz * 0.05 + 40, 3);
        const fault = ridge(gx * 0.03, gz * 0.03);
        const stress = Math.pow(ridge(gx * 0.018 + 10, gz * 0.018 + 10), 1.4);

        data[i * 4 + 0] = rand;
        data[i * 4 + 1] = utility;
        data[i * 4 + 2] = stress;
        data[i * 4 + 3] = fault;
        i++;
      }
    }

    const box = new THREE.BoxGeometry(1, 1, 1);
    const geo = new THREE.InstancedBufferGeometry();
    geo.index = box.index;
    geo.setAttribute("position", box.attributes["position"]!);
    geo.setAttribute("normal", box.attributes["normal"]!);
    geo.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
    geo.setAttribute("aHeight", new THREE.InstancedBufferAttribute(heightArr, 1));
    geo.setAttribute("aData", new THREE.InstancedBufferAttribute(data, 4));
    geo.instanceCount = VOXEL_COUNT;
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), WORLD);

    return { geometry: geo, terrainHeights: heightArr, terrainData: data };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScanY: { value: MAX_HEIGHT * 0.5 },
      uDissolve: { value: 0 },
      uMode: { value: 0 },
      uVoxelSize: { value: CELL * 0.86 },
      uLensColor: { value: new THREE.Color(LENSES.defense.hex) },
      uWater: { value: new THREE.Color("#a26a1c") },
      uTarget: { value: new THREE.Vector2(0, 0) },
      uTargetActive: { value: 0 },
    }),
    [],
  );

  const heightAt = (x: number, z: number) => {
    const gx = Math.round(x / CELL + GRID / 2);
    const gz = Math.round(z / CELL + GRID / 2);
    if (gx < 0 || gx >= GRID || gz < 0 || gz >= GRID) return 1;
    return terrainHeights[gx * GRID + gz] ?? 1;
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const state = useApotheosis.getState();
    if (state.lens === "product" || state.dissolveActive) return;
    e.stopPropagation();
    const { x, z } = e.point;
    const height = heightAt(x, z);
    targetVec.current.set(x, z);
    targetActive.current = 1;
    state.setTarget({
      id: `TGT-${Math.abs(Math.round(x * 7 + z * 13))}`.slice(0, 8),
      x,
      z,
      height,
    });
  };

  useFrame((_, delta) => {
    const s = useApotheosis.getState();

    // The PRODUCT lens re-shapes the lattice: swap the instanced heights and
    // material channels between the terrain and the bottle silhouette, once
    // per lens change.
    const mesh = meshRef.current;
    if (mesh) {
      const wantProduct = s.lens === "product";
      if (wantProduct !== productLive.current) {
        productLive.current = wantProduct;
        const geo = mesh.geometry as THREE.InstancedBufferGeometry;
        if (wantProduct) {
          if (!productField.current) productField.current = buildProductField();
          const f = productField.current;
          geo.setAttribute("aHeight", new THREE.InstancedBufferAttribute(f.heights, 1));
          geo.setAttribute("aData", new THREE.InstancedBufferAttribute(f.data, 4));
        } else {
          geo.setAttribute("aHeight", new THREE.InstancedBufferAttribute(terrainHeights, 1));
          geo.setAttribute("aData", new THREE.InstancedBufferAttribute(terrainData, 4));
        }
      }
    }

    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms["uTime"]!.value += delta;

    mat.uniforms["uScanY"]!.value = (1 - s.scanDepth) * MAX_HEIGHT;

    mat.uniforms["uDissolve"]!.value = s.dissolve;
    mat.uniforms["uMode"]!.value = MODE_INDEX[s.lens];

    // Smoothly shift chromatic dominance toward the active lens.
    targetColor.current.set(LENSES[s.lens].hex);
    (mat.uniforms["uLensColor"]!.value as THREE.Color).lerp(
      targetColor.current,
      Math.min(1, delta * 4),
    );

    const wantActive = s.lens !== "product" && s.target ? 1 : 0;
    targetActive.current += (wantActive - targetActive.current) * Math.min(1, delta * 6);
    mat.uniforms["uTargetActive"]!.value = targetActive.current;
    if (s.target) {
      targetVec.current.set(s.target.x, s.target.z);
    }
    (mat.uniforms["uTarget"]!.value as THREE.Vector2).lerp(
      targetVec.current,
      Math.min(1, delta * 8),
    );
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry} frustumCulled={false} onClick={handleClick}>
        <shaderMaterial
          ref={matRef}
          vertexShader={voxelVertexShader}
          fragmentShader={voxelFragmentShader}
          uniforms={uniforms}
        />
      </mesh>
      {/* Invisible pick plane so any lens click resolves to world coordinates. */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, MAX_HEIGHT * 0.5, 0]}
        onClick={handleClick}
        visible={false}
      >
        <planeGeometry args={[WORLD, WORLD]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}
