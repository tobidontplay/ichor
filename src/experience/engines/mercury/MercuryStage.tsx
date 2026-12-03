/**
 * Mercury stage canvas. Renders the engraved gold volume and its orbiting
 * droplets, lens-specific annotations, a procedural studio, the pointer
 * bridge, and the shared cinematic post pipeline.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, AdaptiveDpr, Html } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useEffect, useMemo, useRef } from "react";
import { FrameRig } from "../shared/FrameRig";
import * as THREE from "three";

import { createMercuryMaterial, createMercuryUniforms } from "./core/mercuryMaterial";
import { LensId, NODE_NAMES, pointer, spring, targets } from "./core/state";
import { VelocityBlur } from "@/experience/gl/velocity-blur";
import { BlueNoise } from "@/experience/gl/blue-noise";
import { CRTGlass } from "@/experience/gl/crt-glass";

const KEYS = [
  "wave",
  "spike",
  "flow",
  "fission",
  "terrain",
  "turbulence",
  "freeze",
  "magnet",
  "load",
  "accent",
] as const;

const UNIFORM_OF: Record<(typeof KEYS)[number], string> = {
  wave: "uWave",
  spike: "uSpike",
  flow: "uFlow",
  fission: "uFission",
  terrain: "uTerrain",
  turbulence: "uTurbulence",
  freeze: "uFreeze",
  magnet: "uMagnet",
  load: "uLoad",
  accent: "uAccent",
};

function MercuryVolume({ lens }: { lens: LensId }) {
  const uniforms = useMemo(() => createMercuryUniforms(), []);
  const material = useMemo(() => createMercuryMaterial(uniforms), [uniforms]);
  const group = useRef<THREE.Group>(null);
  const velocity = useRef<Record<string, number>>({});
  const { size } = useThree();

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30);
    uniforms.uTime.value = state.clock.elapsedTime;

    for (const key of KEYS) {
      const u = uniforms[UNIFORM_OF[key]] as THREE.IUniform<number>;
      const v = velocity.current[key] ?? 0;
      const stiff = key === "magnet" ? 60 : key === "turbulence" ? 130 : 95;
      const next = spring(u.value, targets[key], v, dt, stiff, key === "magnet" ? 13 : 15);
      u.value = next.value;
      velocity.current[key] = next.velocity;
    }

    uniforms.uPointer.value.set(pointer.x, pointer.y);
    uniforms.uPressure.value += (pointer.pressure - uniforms.uPressure.value) * dt * 6;

    if (group.current) {
      const drift = state.clock.elapsedTime * 0.06;
      group.current.rotation.y = drift + pointer.x * 0.35;
      group.current.rotation.x = -pointer.y * 0.22 + Math.sin(drift * 1.4) * 0.04;
      const s = 1 - uniforms.uMagnet.value * 0.1;
      group.current.scale.setScalar(s * (size.width < 900 ? 0.78 : 1));
    }
  });

  const dropletMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#b45309"),
        metalness: 1,
        roughness: 0.1,
        clearcoat: 1,
        envMapIntensity: 2.1,
      }),
    [],
  );
  useEffect(() => () => dropletMaterial.dispose(), [dropletMaterial]);

  const droplets = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        angle: (i / 7) * Math.PI * 2,
        radius: 1.75 + (i % 3) * 0.28,
        height: Math.sin(i * 2.1) * 0.6,
        scale: 0.05 + (i % 4) * 0.022,
        speed: 0.18 + (i % 5) * 0.06,
      })),
    [],
  );

  return (
    <group ref={group}>
      <mesh material={material} frustumCulled={false}>
        {/* The material supplies the fine surface detail; 96 subdivisions
            created an unnecessarily large CPU/GPU mesh on engine entry. */}
        <icosahedronGeometry args={[1, 12]} />
      </mesh>
      {droplets.map((d, i) => (
        <Droplet key={i} data={d} material={dropletMaterial} uniforms={uniforms} />
      ))}
      {lens === "allocator" ? <PoolAnnotations /> : null}
      {lens === "freight" ? <TerrainAnnotations /> : null}
      {lens === "matcher" ? <MatchAnnotations /> : null}
    </group>
  );
}

function Droplet({
  data,
  material,
  uniforms,
}: {
  data: { angle: number; radius: number; height: number; scale: number; speed: number };
  material: THREE.Material;
  uniforms: ReturnType<typeof createMercuryUniforms>;
}) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime * data.speed + data.angle;
    const absorb = 1 - Math.max(uniforms.uFreeze.value, uniforms.uMagnet.value);
    const r = data.radius * absorb + 0.2;
    ref.current.position.set(
      Math.cos(t) * r,
      data.height * absorb + Math.sin(t * 1.7) * 0.12,
      Math.sin(t) * r,
    );
    ref.current.scale.setScalar(data.scale * (0.4 + absorb * 0.6));
  });
  return (
    <mesh ref={ref} material={material}>
      <icosahedronGeometry args={[1, 4]} />
    </mesh>
  );
}

function Tag({
  position,
  label,
  value,
  align = "left",
}: {
  position: [number, number, number];
  label: string;
  value?: string | undefined;
  align?: "left" | "right" | undefined;
}) {
  return (
    <Html position={position} center={false} zIndexRange={[8, 0]} style={{ pointerEvents: "none" }}>
      <div className={`hud-tag ${align === "right" ? "hud-tag-right" : ""}`}>
        <span className="hud-tag-line" />
        <span className="hud-tag-label">{label}</span>
        {value ? <span className="hud-tag-value">{value}</span> : null}
      </div>
    </Html>
  );
}

function PoolAnnotations() {
  const nodes: [number, number, number][] = [
    [0.86, 0.16, 0.86],
    [-0.86, 0.16, 0.86],
    [0.86, 0.16, -0.86],
    [-0.86, 0.16, -0.86],
  ];
  return (
    <>
      {nodes.map((raw, i) => {
        const len = Math.hypot(raw[0], raw[1], raw[2]);
        const p: [number, number, number] = [
          (raw[0] / len) * 1.5,
          (raw[1] / len) * 1.5,
          (raw[2] / len) * 1.5,
        ];
        return (
          <group key={i}>
            <mesh position={p} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.46, 0.472, 64]} />
              <meshBasicMaterial
                color="#63e0ff"
                transparent
                opacity={0.35}
                side={THREE.DoubleSide}
              />
            </mesh>
            <Tag
              position={p}
              label={`POOL ${String(i + 1).padStart(2, "0")}`}
              value={NODE_NAMES[i]}
            />
          </group>
        );
      })}
    </>
  );
}

function TerrainAnnotations() {
  const ports: [number, number, number][] = [
    [1.2, 0.35, 0.5],
    [-0.9, 0.35, 1.05],
    [0.1, 0.35, -1.25],
    [-1.25, 0.35, -0.35],
  ];
  const codes = ["SHA", "RTM", "LAX", "HAM"];
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, 0]}>
        <ringGeometry args={[1.5, 1.508, 128]} />
        <meshBasicMaterial color="#63e0ff" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
      {ports.map((p, i) => (
        <group key={i}>
          <mesh position={p}>
            <sphereGeometry args={[0.028, 12, 12]} />
            <meshBasicMaterial color="#63e0ff" />
          </mesh>
          <Tag position={p} label={`PORT ${codes[i]}`} align={i % 2 ? "right" : "left"} />
        </group>
      ))}
    </>
  );
}

function MatchAnnotations() {
  return (
    <>
      <Tag position={[0, 1.5, 0]} label="CONSTRAINT LOCK" value="BID / ASK" />
      <Tag position={[1.3, -0.9, 0]} label="FILL VECTOR" align="right" />
    </>
  );
}

function Studio() {
  // Procedural studio in the gold family: one soft overhead bar, two side
  // fills, an ember kicker, and a large dim backdrop so the mirror never
  // reflects empty void.
  return (
    <Environment resolution={768} background={false}>
      <Lightformer
        form="rect"
        intensity={1.5}
        position={[0, 0, 7]}
        scale={[40, 40, 1]}
        color="#6a4a20"
      />
      <Lightformer
        form="rect"
        intensity={0.9}
        position={[0, 0, -8]}
        rotation={[0, Math.PI, 0]}
        scale={[40, 40, 1]}
        color="#4a3010"
      />
      <Lightformer
        form="rect"
        intensity={9.5}
        position={[0, 5, 1]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[7, 2.6, 1]}
        color="#ffd08a"
      />
      <Lightformer
        form="rect"
        intensity={3.6}
        position={[-6, 1, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[6, 9, 1]}
        color="#7a5a2a"
      />
      <Lightformer
        form="rect"
        intensity={2.8}
        position={[6, -1, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[5, 7, 1]}
        color="#ffcfa1"
      />
      <Lightformer
        form="ring"
        intensity={3.2}
        position={[2.5, 3, 4]}
        scale={[3, 3, 1]}
        color="#ffa64d"
      />
      <Lightformer
        form="rect"
        intensity={1.6}
        position={[0, -5, 1]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[10, 6, 1]}
        color="#4a3010"
      />
    </Environment>
  );
}

function PointerBridge() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    const down = () => (pointer.pressure = 1);
    const up = () => (pointer.pressure = 0);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, []);
  return null;
}

export default function MercuryStage({ lens }: { lens: LensId }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.4, 4.6], fov: 38 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.25;
        gl.setClearColor("#020204", 1);
      }}
    >
      <FrameRig base={[0, 0.4, 4.6]} target={[0, 0.1, 0]} fovBase={38} />
      <PointerBridge />
      <AdaptiveDpr pixelated={false} />
      <Studio />
      {/* Punctual key set: guarantees sculpted specular form on every driver,
          independent of the environment probe. */}
      <directionalLight position={[3, 5, 4]} intensity={7} color="#ffd08a" />
      <directionalLight position={[-5, 1, 2]} intensity={3.2} color="#7a5a2a" />
      <directionalLight position={[2, -3, 3]} intensity={2.4} color="#ffa64d" />
      <pointLight position={[0, 0, 3.2]} intensity={14} distance={12} color="#ffcfa1" />
      <ambientLight intensity={0.35} color="#6a4a20" />
      <MercuryVolume lens={lens} />
      {/* Cinematic pipeline: high-threshold bloom so only the specular highlights
          and accent emissives throw light off the gold, plus the plunge
          velocity blur and the same lens grain/vignette as the radar. */}
      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={0.95}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.12}
          mipmapBlur
          radius={0.75}
        />
        <ChromaticAberration offset={new THREE.Vector2(0.00035, 0.0006)} />
        <VelocityBlur />
        <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.28} />
        <Vignette offset={0.28} darkness={0.9} />
        <CRTGlass scan={0.6} streams={0.35} />
        <BlueNoise />
      </EffectComposer>
    </Canvas>
  );
}
