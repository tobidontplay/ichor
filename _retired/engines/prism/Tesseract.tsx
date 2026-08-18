import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { frameState } from "./instrument/useInstrument";
import { CORE_FRAG, CORE_VERT, MEMBRANE_FRAG, STRUT_FRAG, STRUT_VERT } from "./shaders";

const SEGMENTS = 10;
const K = 0.62;
const PROJ_D = 2.35;
const SCALE = 1.42;

/** 16 vertices of a tesseract and the 32 edges joining them. */
function buildTesseract() {
  const verts: THREE.Vector4[] = [];
  for (let i = 0; i < 16; i++) {
    verts.push(new THREE.Vector4(i & 1 ? K : -K, i & 2 ? K : -K, i & 4 ? K : -K, i & 8 ? K : -K));
  }
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let b = 0; b < 4; b++) {
      const j = i ^ (1 << b);
      if (j > i) edges.push([i, j]);
    }
  }
  return { verts, edges };
}

export function Tesseract() {
  const { verts, edges } = useMemo(buildTesseract, []);

  const frame = useMemo(() => {
    const segCount = edges.length * SEGMENTS;
    const positions = new Float32Array(segCount * 2 * 3);
    const aT = new Float32Array(segCount * 2);
    const aEdge = new Float32Array(segCount * 2);
    let v = 0;
    for (let e = 0; e < edges.length; e++) {
      for (let s = 0; s < SEGMENTS; s++) {
        const t0 = s / SEGMENTS;
        const t1 = (s + 1) / SEGMENTS;
        aT[v] = t0;
        aEdge[v] = e / edges.length;
        v++;
        aT[v] = t1;
        aEdge[v] = e / edges.length;
        v++;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aT", new THREE.BufferAttribute(aT, 1));
    g.setAttribute("aEdge", new THREE.BufferAttribute(aEdge, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    return g;
  }, [edges]);

  const strutMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: STRUT_VERT,
        fragmentShader: STRUT_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uFlux: { value: 0.4 },
          uColor: { value: new THREE.Color("#8a4a12") },
          uPulseColor: { value: new THREE.Color("#FFC533") },
          uOpacity: { value: 1 },
        },
      }),
    [],
  );

  const coreMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CORE_VERT,
        fragmentShader: CORE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uIntensity: { value: 1 },
          uColorA: { value: new THREE.Color("#9a4d00") },
          uColorB: { value: new THREE.Color("#FFC533") },
        },
      }),
    [],
  );

  const membraneMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CORE_VERT,
        fragmentShader: MEMBRANE_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uColor: { value: new THREE.Color("#FFC533") },
        },
      }),
    [],
  );

  const shellRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const t4 = useRef(0);
  const projected = useMemo(() => Array.from({ length: 16 }, () => new THREE.Vector3()), []);

  useFrame((_, delta) => {
    const dt = frameState.reducedMotion ? 0 : Math.min(delta, 1 / 20);
    t4.current += dt;
    const t = t4.current;

    // --- true 4D rotation on two independent planes ---
    const a = t * 0.21;
    const b = t * 0.137;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const cb = Math.cos(b);
    const sb = Math.sin(b);

    for (let i = 0; i < 16; i++) {
      const v = verts[i]!;
      // XW plane
      const x = v.x * ca - v.w * sa;
      let w = v.x * sa + v.w * ca;
      // YZ plane
      const y = v.y * cb - v.z * sb;
      const z = v.y * sb + v.z * cb;
      // ZW plane, slower
      const cc = Math.cos(t * 0.083);
      const sc = Math.sin(t * 0.083);
      const z2 = z * cc - w * sc;
      w = z * sc + w * cc;
      const k = (SCALE * 1.0) / (PROJ_D - w);
      projected[i]!.set(x * k * PROJ_D, y * k * PROJ_D, z2 * k * PROJ_D);
    }

    const posAttr = frame.getAttribute("position") as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    let o = 0;
    for (let e = 0; e < edges.length; e++) {
      const [ia, ib] = edges[e]!;
      const A = projected[ia]!;
      const B = projected[ib]!;
      for (let s = 0; s < SEGMENTS; s++) {
        const t0 = s / SEGMENTS;
        const t1 = (s + 1) / SEGMENTS;
        arr[o++] = A.x + (B.x - A.x) * t0;
        arr[o++] = A.y + (B.y - A.y) * t0;
        arr[o++] = A.z + (B.z - A.z) * t0;
        arr[o++] = A.x + (B.x - A.x) * t1;
        arr[o++] = A.y + (B.y - A.y) * t1;
        arr[o++] = A.z + (B.z - A.z) * t1;
      }
    }
    posAttr.needsUpdate = true;

    strutMat.uniforms["uTime"]!.value = t;
    strutMat.uniforms["uFlux"]!.value = frameState.flux;
    strutMat.uniforms["uOpacity"]!.value = 0.75 + frameState.emission * 0.25;
    coreMat.uniforms["uTime"]!.value = t;
    coreMat.uniforms["uIntensity"]!.value = 0.45 + frameState.flux * 0.9 + frameState.contain * 0.8;
    membraneMat.uniforms["uTime"]!.value = t;
    membraneMat.uniforms["uOpacity"]!.value = frameState.membrane * 0.22;

    const breathe = 1 + Math.sin(t * 0.62) * 0.022;
    if (shellRef.current) {
      shellRef.current.rotation.set(t * 0.09, t * 0.13, Math.sin(t * 0.2) * 0.08);
      shellRef.current.scale.setScalar(breathe);
    }
    if (innerRef.current) {
      const s = 0.44 + (0.5 + 0.5 * Math.sin(t * 0.31)) * 0.72;
      innerRef.current.rotation.set(-t * 0.17, -t * 0.11, 0);
      innerRef.current.scale.setScalar(s);
    }
    if (coreRef.current) {
      coreRef.current.rotation.set(t * 0.3, -t * 0.24, t * 0.11);
      const cs = 0.55 + frameState.compress * 0.14 - frameState.liquid * 0.2;
      coreRef.current.scale.setScalar(Math.max(0.15, cs));
    }
  });

  return (
    <group>
      {/* 4D wireframe: true tesseract projection with travelling flux pulses */}
      <lineSegments geometry={frame} material={strutMat} frustumCulled={false} />

      {/* Frosted silica shells */}
      <group ref={shellRef}>
        <RoundedBox args={[1.92, 1.92, 1.92]} radius={0.07} smoothness={5}>
          {/* physical glass: transmission + ior + native dispersion. three r185
              refracts the scene buffer three times (USE_DISPERSION), so each edge
              throws a real red/green/blue fringe instead of a flat tint. */}
          <meshPhysicalMaterial
            transmission={0.95}
            ior={1.52}
            thickness={1.2}
            roughness={0.06}
            metalness={0}
            clearcoat={1}
            clearcoatRoughness={0.22}
            attenuationDistance={2.4}
            attenuationColor={new THREE.Color("#6b3d10")}
            color={new THREE.Color("#0d0906")}
            envMapIntensity={1.7}
            dispersion={3}
            transparent
            opacity={1}
          />
        </RoundedBox>
      </group>

      <group ref={innerRef}>
        <RoundedBox args={[1.9, 1.9, 1.9]} radius={0.08} smoothness={4}>
          <meshPhysicalMaterial
            transmission={0.95}
            ior={1.52}
            thickness={0.9}
            roughness={0.18}
            metalness={0}
            attenuationDistance={1.6}
            attenuationColor={new THREE.Color("#4a2a0a")}
            color={new THREE.Color("#0a0705")}
            envMapIntensity={1.3}
            dispersion={1.6}
            transparent
            opacity={1}
          />
        </RoundedBox>
      </group>

      {/* Interior volumetric core, visible through refraction */}
      <mesh ref={coreRef} material={coreMat}>
        <icosahedronGeometry args={[0.62, 3]} />
      </mesh>

      {/* Containment membrane isosurface */}
      <mesh material={membraneMat}>
        <sphereGeometry args={[1.46, 48, 32]} />
      </mesh>
    </group>
  );
}
