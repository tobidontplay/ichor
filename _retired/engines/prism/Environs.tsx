import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { frameState } from "./instrument/useInstrument";
import { CAUSTIC_FRAG, PLANE_VERT } from "./shaders";

/** Refracted caustic pattern projected onto the price plane. */
export function CausticFloor() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: PLANE_VERT,
        fragmentShader: CAUSTIC_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 0.35 },
          uLiquid: { value: 0 },
          uColorA: { value: new THREE.Color("#f5c15a") },
          uColorB: { value: new THREE.Color("#ffa64d") },
          uColorC: { value: new THREE.Color("#b45309") },
        },
      }),
    [],
  );

  const t = useRef(0);
  useFrame((_, delta) => {
    t.current += frameState.reducedMotion ? 0 : Math.min(delta, 1 / 20);
    mat.uniforms["uTime"]!.value = t.current;
    mat.uniforms["uIntensity"]!.value = frameState.caustics * 0.5;
    mat.uniforms["uLiquid"]!.value = frameState.liquid;
  });

  return (
    <mesh material={mat} rotation={[-Math.PI / 2, 0, 0]} position={[1.6, -2.05, 0]}>
      <planeGeometry args={[15, 9, 1, 1]} />
    </mesh>
  );
}

/** Stage 02 collector: molten gold surface that fills as the field melts. */
export function GoldBasin() {
  const group = useRef<THREE.Group>(null);
  const disc = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const t = useRef(0);

  useFrame((_, delta) => {
    t.current += Math.min(delta, 1 / 20);
    const l = frameState.liquid;
    if (group.current) {
      group.current.visible = l > 0.004;
      group.current.position.y = -3.35 + (1 - l) * 0.5;
    }
    if (disc.current) {
      const s = 0.25 + l * 2.2 + Math.sin(t.current * 0.8) * 0.02 * l;
      disc.current.scale.set(s, s, s);
      const m = disc.current.material as THREE.MeshPhysicalMaterial;
      m.opacity = Math.min(1, l * 1.4);
    }
    if (ring.current) {
      const s = 0.3 + l * 2.75 + Math.sin(t.current * 1.6) * 0.06 * l;
      ring.current.scale.set(s, s, s);
      const m = ring.current.material as THREE.MeshBasicMaterial;
      m.opacity = Math.max(0, 0.35 * l * (0.6 + 0.4 * Math.sin(t.current * 1.6)));
    }
  });

  return (
    <group ref={group} visible={false}>
      <mesh ref={disc} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1, 96]} />
        <meshPhysicalMaterial
          color={new THREE.Color("#b45309")}
          metalness={1}
          roughness={0.12}
          envMapIntensity={2.2}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[0.96, 1.0, 128]} />
        <meshBasicMaterial
          color={new THREE.Color("#ffa64d")}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

/** Slow-drifting dust motes: scale reference for the void. */
export function DustField({ count = 420 }: { count?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    let s = 4242;
    const rnd = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * 26;
      pos[i * 3 + 1] = (rnd() - 0.5) * 14;
      pos[i * 3 + 2] = (rnd() - 0.5) * 12;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count]);

  const ref = useRef<THREE.Points>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.006;
  });

  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial
        size={0.018}
        color={new THREE.Color("#8a5a1a")}
        transparent
        opacity={0.4}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}
