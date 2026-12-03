import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { pointer } from "../../pointer";

const LENSES = [
  ["PRODUCT INTELLIGENCE", "See what the product is really doing."],
  ["TRUST / PROOF", "Make evidence readable."],
  ["RESEARCH FIELD", "Separate signal from noise."],
] as const;

function PrismObject({ mode }: { mode: number }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const nodes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => {
        const a = (i / 42) * Math.PI * 2;
        return [
          Math.cos(a * 1.7) * (1.5 + (i % 5) * 0.18),
          Math.sin(a * 2.1) * 1.1,
          Math.sin(a * 1.3) * (1.5 + (i % 4) * 0.2),
        ] as const;
      }),
    [],
  );
  useFrame((state, dt) => {
    if (!group.current) return;
    group.current.rotation.x += dt * (0.08 + mode * 0.025);
    group.current.rotation.y += dt * (0.12 + mode * 0.04);
    group.current.rotation.z = pointer.x * 0.12;
    if (core.current)
      core.current.scale.setScalar(
        1 + Math.sin(state.clock.elapsedTime * 1.2) * 0.035 + mode * 0.03,
      );
  });
  const color = mode === 1 ? "#f2c47b" : mode === 2 ? "#d98a42" : "#e0a758";
  return (
    <group ref={group}>
      <mesh ref={core} rotation={[0.2, 0.4, 0]}>
        <boxGeometry args={[1.65, 1.65, 1.65]} />
        <meshPhysicalMaterial
          color={color}
          metalness={0.82}
          roughness={0.16}
          transmission={0.32}
          transparent
          opacity={0.82}
          wireframe
        />
      </mesh>
      {nodes.map((p, i) => (
        <mesh key={i} position={p} scale={0.035 + (i % 3) * 0.018}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
      <mesh rotation={[0.4, 0.2, 0.6]} scale={1.55}>
        <boxGeometry args={[1.65, 1.65, 1.65]} />
        <meshBasicMaterial color="#e6b66e" wireframe transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

export function PrismStage() {
  const [mode, setMode] = useState(0);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050608]">
      <Canvas camera={{ position: [0, 0.3, 6.2], fov: 40 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#050608"]} />
        <ambientLight intensity={0.35} color="#9b7440" />
        <pointLight position={[2, 2, 4]} intensity={5} color="#f2c47b" />
        <PrismObject mode={mode} />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-6 font-mono text-[10px] tracking-[0.22em] text-white/65">
        <span>PRISM / 01</span>
        <span>REFRACTIVE FIELD</span>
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
