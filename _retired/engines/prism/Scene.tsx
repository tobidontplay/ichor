/**
 * The prism scene graph. Camera rail, procedural studio, lights, the
 * tesseract and its environs, the particle field, and the full cinematic
 * post pipeline, all driven by shared frame state.
 */
import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { LensId } from "./instrument/lenses";
import { frameState } from "./instrument/useInstrument";
import { framing } from "@/experience/gl/framing";
import { CRTGlass } from "@/experience/gl/crt-glass";
import { VelocityBlur } from "@/experience/gl/velocity-blur";
import { BlueNoise } from "@/experience/gl/blue-noise";
import { CausticFloor, DustField, GoldBasin } from "./Environs";
import { ParticleField } from "./ParticleField";
import { Tesseract } from "./Tesseract";

/**
 * Owns the prism camera. The shared framing zoom (CLOSE / WIDE / ORBIT) is a
 * multiplier on the rail so the control actually lands, and the fov widens with
 * it, the same contract FrameRig gives the other engines.
 */
function CameraRig() {
  const camera = useThree((s) => s.camera);
  const v = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const t = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    t.current += dt;
    const p = frameState.progress;
    const l = frameState.liquid;
    const z = framing.zoom;

    // single rail: pull back and drift right as the timeline advances
    // three-quarter hero framing: we see the ingest face and the exit facets
    const railX = 2.55 + p * 1.35;
    const railY = 1.15 - l * 2.1 + Math.sin(t.current * 0.23) * 0.06;
    const railZ = 7.6 - p * 0.9 + l * 0.9;

    v.set(
      (railX + frameState.pointerX * 0.55) * z,
      (railY - frameState.pointerY * 0.42) * z,
      railZ * z,
    );
    camera.position.lerp(v, Math.min(1, dt * 1.6));

    look.set(0.15 + p * 0.75, -0.05 - l * 1.7, 0);
    camera.lookAt(look);

    const cam = camera as THREE.PerspectiveCamera;
    if (cam.isPerspectiveCamera) {
      const want = 42 + 6 * Math.min(1, Math.max(0, (z - 1.34) / 0.71));
      if (Math.abs(cam.fov - want) > 0.02) {
        cam.fov += (want - cam.fov) * Math.min(1, dt * 3);
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}

/** ZK commitment lattice: nodes ignite as proofs land. */
function CommitmentLattice({ active }: { active: boolean }) {
  const { geo, mat } = useMemo(() => {
    const cols = 14;
    const rows = 9;
    const pos = new Float32Array(cols * rows * 3);
    const seeds = new Float32Array(cols * rows);
    let i = 0;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        pos[i * 3] = (c / (cols - 1) - 0.5) * 15;
        pos[i * 3 + 1] = (r / (rows - 1) - 0.5) * 8.5;
        pos[i * 3 + 2] = -5.2;
        seeds[i] = (c * 7 + r * 13) % 29;
        i++;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uActive: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aSeed;
        uniform float uTime;
        uniform float uActive;
        varying float vGlow;
        void main(){
          float ph = aSeed * 0.7 + uTime * 1.4;
          float pulse = pow(0.5 + 0.5 * sin(ph), 8.0);
          vGlow = (0.12 + pulse) * uActive;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (2.0 + pulse * 7.0) * uActive * (30.0 / max(1.0, -mv.z));
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        varying float vGlow;
        void main(){
          vec2 d = gl_PointCoord - 0.5;
          float r2 = dot(d, d);
          if (r2 > 0.25) discard;
          float a = exp(-r2 * 14.0) * vGlow;
          gl_FragColor = vec4(vec3(0.0, 0.72, 0.78) * (1.0 + vGlow * 2.0), a);
        }
      `,
    });
    return { geo: g, mat: m };
  }, []);

  const t = useRef(0);
  const act = useRef(0);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    t.current += dt;
    act.current += ((active ? 1 : 0) - act.current) * Math.min(1, dt * 3);
    mat.uniforms["uTime"]!.value = t.current;
    mat.uniforms["uActive"]!.value = act.current;
  });

  return <points geometry={geo} material={mat} frustumCulled={false} />;
}

export function Scene({ lens, texSize }: { lens: LensId; texSize: number }) {
  return (
    <>
      <color attach="background" args={["#020204"]} />
      <fog attach="fog" args={["#020204", 12, 30]} />

      <CameraRig />

      {/* Procedural studio: no external HDR fetch, fully offline. Hot, tight
          light sources against a near-void shell: the glass catches razor
          speculars while the surrounding field stays pitch black. */}
      <Environment resolution={512} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.2}
          color="#ffa64d"
          position={[-6, 1, 2]}
          scale={[7, 5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={4.6}
          color="#b45309"
          position={[5, 2, 3]}
          scale={[5, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#f5c15a"
          position={[3, -3, -4]}
          scale={[7, 3, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={1.8}
          color="#ffd08a"
          position={[0, 6, 0]}
          scale={[4, 4, 1]}
          target={[0, 0, 0]}
        />
        <mesh scale={40}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshBasicMaterial color="#020208" side={THREE.BackSide} />
        </mesh>
      </Environment>

      <ambientLight intensity={0.12} />
      <pointLight position={[-4, 1, 2]} intensity={9} color="#ffa64d" distance={14} />
      <pointLight position={[4, 0, 2]} intensity={11} color="#b45309" distance={14} />
      <pointLight position={[2, -2, 1]} intensity={6} color="#f5c15a" distance={10} />

      <CommitmentLattice active={lens === "zk"} />
      <DustField />
      <CausticFloor />
      <Tesseract />
      <ParticleField texSize={texSize} />
      <GoldBasin />

      {/* Cinematic pipeline: a high threshold keeps the near-black field out of
          the bloom entirely, so only the pure gold/ember emissive peaks throw
          light. Velocity blur streaks the frame on plunge; grain + vignette
          hold the lens look. */}
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={1.15}
          luminanceThreshold={0.8}
          luminanceSmoothing={0.12}
          mipmapBlur
          radius={0.82}
        />
        <ChromaticAberration offset={new THREE.Vector2(0.00022, 0.0003)} />
        <VelocityBlur />
        <Noise premultiply blendFunction={BlendFunction.OVERLAY} opacity={0.2} />
        <Vignette eskil={false} offset={0.24} darkness={0.95} />
        <CRTGlass scan={0.5} streams={0.4} />
        <BlueNoise />
      </EffectComposer>
    </>
  );
}
