import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { pointer } from "../../pointer";

const LENSES = [
  ["DENSITY", "Where attention is accumulating."],
  ["ALLOCATION", "What deserves the next resource."],
  ["FIELD TENSION", "Which forces are competing."],
] as const;

function VaultObject({ mode }: { mode: number }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!group.current) return;
    group.current.rotation.y += dt * (0.08 + mode * 0.04);
    group.current.rotation.x = pointer.y * 0.08;
    group.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 0.7) * 0.025);
  });
  const color = mode === 1 ? "#f0c77e" : mode === 2 ? "#c97b39" : "#e0a758";
  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1.25, 64, 64]} />
        <meshBasicMaterial color="#020204" />
      </mesh>
      <mesh scale={1.25}>
        <torusGeometry args={[1.7, 0.055, 16, 160]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} />
      </mesh>
      <mesh rotation={[0.65, 0.3, 0.1]} scale={1.15}>
        <torusGeometry args={[2.15, 0.022, 12, 160]} />
        <meshBasicMaterial color="#b8522e" transparent opacity={0.6} />
      </mesh>
      <pointLight color={color} intensity={4.5} distance={8} />
    </group>
  );
}

export function VaultStage() {
  const [mode, setMode] = useState(0);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050403]">
      <Canvas camera={{ position: [0, 0.1, 6.5], fov: 38 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#050403"]} />
        <ambientLight intensity={0.16} />
        <VaultObject mode={mode} />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-6 font-mono text-[10px] tracking-[0.22em] text-white/65">
        <span>VAULT / 04</span>
        <span>CONVERGENCE FIELD</span>
      </div>
      <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-6 font-mono">
        <div className="max-w-sm">
          <div className="text-[11px] tracking-[0.2em] text-[#e0a758]">{LENSES[mode]![0]}</div>
          <div className="mt-2 text-sm leading-relaxed text-white/70">{LENSES[mode]![1]}</div>
        </div>
        <div className="flex gap-1">
          {LENSES.map((lens, i) => (
            <button
              key={lens[0]}
              type="button"
              onClick={() => setMode(i)}
              className={`border px-3 py-2 text-[9px] tracking-[0.16em] transition-colors ${mode === i ? "border-[#e0a758] text-[#e0a758]" : "border-white/15 text-white/45 hover:border-white/45"}`}
            >
              {String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
