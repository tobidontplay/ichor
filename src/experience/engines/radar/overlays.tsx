/**
 * In-scene 3D overlays: drone swarm vectors, the target lock beam, and
 * seismic fault lines.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { useApotheosis } from "./lib/store";
import { LENSES } from "./lib/lenses";

const DRONE_COUNT = 16;
const GOLD = LENSES.defense.hex;
const EMBER = LENSES.seismic.hex;

// ---- Defense: drone trajectory vectors slicing airspace ----
function useDronePaths() {
  return useMemo(() => {
    const paths: Array<{
      points: THREE.Vector3[];
      speed: number;
      offset: number;
      curve: THREE.QuadraticBezierCurve3;
    }> = [];
    for (let i = 0; i < DRONE_COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 90 + Math.random() * 40;
      const start = new THREE.Vector3(Math.cos(a) * r, 40 + Math.random() * 40, Math.sin(a) * r);
      const b = a + Math.PI + (Math.random() - 0.5) * 1.2;
      const end = new THREE.Vector3(Math.cos(b) * r, 40 + Math.random() * 40, Math.sin(b) * r);
      const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
      mid.y += 20 + Math.random() * 25;
      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      paths.push({
        points: curve.getPoints(40),
        speed: 0.06 + Math.random() * 0.08,
        offset: Math.random(),
        curve,
      });
    }
    return paths;
  }, []);
}

function DroneSwarm() {
  const paths = useDronePaths();
  const pipsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!pipsRef.current) return;
    pipsRef.current.children.forEach((pip, i) => {
      const p = paths[i];
      if (!p) return;
      const u = (t * p.speed + p.offset) % 1;
      const pos = p.curve.getPointAt(u);
      const tan = p.curve.getTangentAt(u);
      pip.position.copy(pos);
      pip.lookAt(pos.clone().add(tan));
    });
  });

  return (
    <group>
      {paths.map((p, i) => (
        <Line
          key={i}
          points={p.points}
          color={GOLD}
          lineWidth={0.6}
          transparent
          opacity={0.28}
          dashed
          dashSize={4}
          gapSize={3}
        />
      ))}
      <group ref={pipsRef}>
        {paths.map((_, i) => (
          <mesh key={i}>
            {/* stretched cone reads as motion blur along heading */}
            <coneGeometry args={[0.7, 5, 6]} />
            <meshBasicMaterial color={GOLD} transparent opacity={0.9} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ---- Defense: target lock beam + hovering drone icon ----
function TargetLock() {
  const target = useApotheosis((s) => s.target);
  const lens = useApotheosis((s) => s.lens);
  const droneRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!droneRef.current) return;
    const t = state.clock.elapsedTime;
    droneRef.current.rotation.y = t * 1.4;
    droneRef.current.position.y = (target ? target.height : 0) + 26 + Math.sin(t * 2) * 1.5;
  });

  if (lens === "product" || !target) return null;
  const topY = target.height;
  const droneY = topY + 26;
  const beamH = droneY - topY;
  const tint = LENSES[lens].hex;

  return (
    <group position={[target.x, 0, target.z]}>
      {/* laser-thin lock beam */}
      <mesh position={[0, topY + beamH / 2, 0]}>
        <cylinderGeometry args={[0.14, 0.14, beamH, 8]} />
        <meshBasicMaterial color={tint} transparent opacity={0.85} />
      </mesh>
      {/* lock reticle at column top */}
      <mesh position={[0, topY + 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.2, 2.6, 32]} />
        <meshBasicMaterial color={tint} transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* hovering drone icon */}
      <group ref={droneRef} position={[0, droneY, 0]}>
        <mesh>
          <octahedronGeometry args={[1.6, 0]} />
          <meshBasicMaterial color={tint} wireframe />
        </mesh>
        <mesh>
          <octahedronGeometry args={[0.7, 0]} />
          <meshBasicMaterial color={"#ffd08a"} />
        </mesh>
      </group>
    </group>
  );
}

// ---- Seismic: glowing fault-line cracks with heat bloom ----
function FaultLines() {
  const lens = useApotheosis((s) => s.lens);

  const lines = useMemo(() => {
    const out: THREE.Vector3[][] = [];
    for (let f = 0; f < 5; f++) {
      const pts: THREE.Vector3[] = [];
      const x = (Math.random() - 0.5) * 200;
      const z = -120;
      const drift = (Math.random() - 0.5) * 40;
      for (let s = 0; s <= 24; s++) {
        const tz = z + (s / 24) * 240;
        const tx = x + Math.sin(s * 0.5 + f) * 14 + (s / 24) * drift;
        pts.push(new THREE.Vector3(tx, 0.4, tz));
      }
      out.push(pts);
    }
    return out;
  }, []);

  const groupRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!groupRef.current) return;
    const pulse = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 2.2);
    groupRef.current.children.forEach((c) => {
      const line = c as unknown as { material?: { opacity: number } };
      if (line.material) line.material.opacity = 0.4 + pulse * 0.5;
    });
  });

  if (lens !== "seismic") return null;
  return (
    <group ref={groupRef}>
      {lines.map((pts, i) => (
        <Line key={i} points={pts} color={EMBER} lineWidth={2} transparent opacity={0.8} />
      ))}
    </group>
  );
}

export function Overlays() {
  const lens = useApotheosis((s) => s.lens);
  return (
    <group>
      {lens === "defense" && <DroneSwarm />}
      <TargetLock />
      <FaultLines />
    </group>
  );
}
