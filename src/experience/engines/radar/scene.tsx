/**
 * The radar scene: R3F canvas contents, camera rig, dissolve timeline,
 * fps metering, and the postprocessing stack.
 */

import { useEffect, useMemo, useRef, type ComponentRef } from "react";
import { framing } from "@/experience/gl/framing";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { VoxelField, WORLD, MAX_HEIGHT } from "./voxel-field";
import { Overlays } from "./overlays";
import { useApotheosis } from "./lib/store";
import { LENSES } from "./lib/lenses";
import { VelocityBlur } from "@/experience/gl/velocity-blur";
import { BlueNoise } from "@/experience/gl/blue-noise";
import { CRTGlass } from "@/experience/gl/crt-glass";
import { GoldEnvironment } from "@/experience/gl/GoldEnvironment";

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// Drives the vortex dissolve timeline: scatter, hold, reform.
function DissolveController() {
  const phase = useRef(0);
  useFrame((_, delta) => {
    const s = useApotheosis.getState();
    if (!s.dissolveActive) {
      phase.current = 0;
      return;
    }
    phase.current += delta;
    const outT = 1.1;
    const holdT = 0.35;
    const inT = 1.3;
    let d: number;
    if (phase.current < outT) {
      d = easeInOut(phase.current / outT);
    } else if (phase.current < outT + holdT) {
      d = 1;
    } else if (phase.current < outT + holdT + inT) {
      d = 1 - easeInOut((phase.current - outT - holdT) / inT);
      if (s.pipeline !== "REFORMING") s.setPipeline("REFORMING");
    } else {
      useApotheosis.getState().endDissolve();
      phase.current = 0;
      return;
    }
    s.setDissolve(d);
  });
  return null;
}

// Idle security-camera drift + soft entrance settle. The distance follows the
// shared framing zoom along the view axis to the target, so zooming out pulls
// straight back and reveals the whole terrain instead of climbing over it.
// OrbitControls owns rotation only; its own zoom is disabled so it never
// fights the rig.
function CameraRig() {
  const controls = useRef<ComponentRef<typeof OrbitControls> | null>(null);
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 8, 0));
  const offset = useRef(new THREE.Vector3());
  const entered = useRef(0);
  useFrame((state, delta) => {
    entered.current = Math.min(1, entered.current + delta * 0.4);
    const t = state.clock.elapsedTime;
    camera.position.y += Math.sin(t * 0.25) * 0.02;
    const want = 172 * (framing.zoom / 1.68);
    offset.current.subVectors(camera.position, target.current);
    const len = offset.current.length();
    if (len > 0.001 && Math.abs(len - want) > 0.5) {
      const k = 1 + (want / len - 1) * Math.min(1, delta * 2.6);
      offset.current.multiplyScalar(k);
      camera.position.copy(target.current).add(offset.current);
    }
    if (controls.current) controls.current.update();
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableZoom={false}
      autoRotate
      autoRotateSpeed={0.28}
      minDistance={90}
      maxDistance={520}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2.15}
      target={[0, 8, 0]}
      dampingFactor={0.06}
      enableDamping
    />
  );
}

// Survive GPU context loss so the browser restores instead of leaving a dead canvas.
function ContextGuard() {
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (e: Event) => {
      e.preventDefault();
    };
    const onRestored = () => {
      invalidate();
    };
    canvas.addEventListener("webglcontextlost", onLost as EventListener, false);
    canvas.addEventListener("webglcontextrestored", onRestored as EventListener, false);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost as EventListener);
      canvas.removeEventListener("webglcontextrestored", onRestored as EventListener);
    };
  }, [gl, invalidate]);
  return null;
}

function FpsMeter() {
  const acc = useRef({ t: 0, frames: 0 });
  useFrame((_, delta) => {
    acc.current.t += delta;
    acc.current.frames += 1;
    if (acc.current.t >= 0.5) {
      const fps = Math.round(acc.current.frames / acc.current.t);
      useApotheosis.getState().setFps(fps);
      acc.current.t = 0;
      acc.current.frames = 0;
    }
  });
  return null;
}

// The scan level anchor: a full-width gold disc with a bright rim riding the
// cut, so the boundary between surface and subsurface always reads clearly.
function ScanPlane() {
  const discRef = useRef<THREE.Mesh>(null);
  const rimRef = useRef<THREE.Mesh>(null);

  const discMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: new THREE.Color("#ffb052") } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform vec3 uColor;
          varying vec2 vUv;
          void main(){
            float r = length(vUv - 0.5) * 2.0;
            gl_FragColor = vec4(uColor * 0.5, exp(-r * 3.0) * 0.05);
          }
        `,
      }),
    [],
  );

  useFrame(() => {
    const y = (1 - useApotheosis.getState().scanDepth) * MAX_HEIGHT;
    if (discRef.current) discRef.current.position.y = y;
    if (rimRef.current) rimRef.current.position.y = y + 0.2;
  });

  return (
    <group>
      <mesh ref={discRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[WORLD / 2, 128]} />
        <primitive object={discMat} attach="material" />
      </mesh>
      <mesh ref={rimRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[WORLD / 2 - 1.2, WORLD / 2, 200]} />
        <meshBasicMaterial
          color="#ffb052"
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function LensLight() {
  const ref = useRef<THREE.PointLight>(null);
  const target = useRef(new THREE.Color());
  useFrame(() => {
    const s = useApotheosis.getState();
    target.current.set(LENSES[s.lens].hex);
    if (ref.current) ref.current.color.lerp(target.current, 0.05);
  });
  return <pointLight ref={ref} position={[0, 90, 0]} intensity={1.4} distance={400} decay={1.2} />;
}

export function Scene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: false,
      }}
      camera={{ position: [190, 130, 190], fov: 46, near: 0.1, far: 2000 }}
      onCreated={({ gl, scene }) => {
        gl.setClearColor("#020204", 1);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        scene.fog = new THREE.FogExp2("#020204", 0.0019);
      }}
    >
      <ambientLight intensity={0.16} />
      <LensLight />
      <GoldEnvironment />
      <VoxelField />
      <ScanPlane />
      <Overlays />
      <CameraRig />
      <DissolveController />
      <FpsMeter />
      <ContextGuard />
      <EffectComposer>
        <Bloom
          /* only the hottest voxels bloom: the resting lattice sits under the
             threshold so the field reads deep amber instead of a white wall */
          intensity={0.6}
          luminanceThreshold={0.92}
          luminanceSmoothing={0.45}
          mipmapBlur
          radius={0.6}
        />
        <VelocityBlur />
        <ChromaticAberration offset={new THREE.Vector2(0.0003, 0.0005)} />
        <Vignette eskil={false} offset={0.2} darkness={0.9} />
        <CRTGlass scan={0.5} streams={0.6} />
        <BlueNoise />
      </EffectComposer>
    </Canvas>
  );
}
