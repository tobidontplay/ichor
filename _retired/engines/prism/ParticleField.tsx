/**
 * The molten gold field. A fixed-timestep GPU simulation on ping-pong float
 * targets, drawn as shader points; reports flux back to the HUD frame state.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { frameState } from "./instrument/useInstrument";
import { POINTS_FRAG, POINTS_VERT, QUAD_VERT, SIM_POSITION, SIM_VELOCITY } from "./shaders";

const BEAM_EMBER = new THREE.Color("#b45309");
const BEAM_AMBER = new THREE.Color("#ffa64d");
const BEAM_GOLD = new THREE.Color("#f5c15a");

function makeTarget(size: number) {
  return new THREE.WebGLRenderTarget(size, size, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    format: THREE.RGBAFormat,
    type: THREE.FloatType,
    depthBuffer: false,
    stencilBuffer: false,
    generateMipmaps: false,
  });
}

export function ParticleField({ texSize }: { texSize: number }) {
  const gl = useThree((s) => s.gl);
  const count = texSize * texSize;

  const sim = useMemo(() => {
    const posData = new Float32Array(count * 4);
    const velData = new Float32Array(count * 4);
    let seed = 1337;
    const rnd = () => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    for (let i = 0; i < count; i++) {
      const i4 = i * 4;
      posData[i4] = -9.0 - rnd() * 9.0;
      posData[i4 + 1] = (rnd() - 0.5) * 5.4;
      posData[i4 + 2] = (rnd() - 0.5) * 4.2;
      posData[i4 + 3] = 0.2 + rnd() * 0.8;
      velData[i4] = 1.4;
      velData[i4 + 1] = 0;
      velData[i4 + 2] = 0;
      velData[i4 + 3] = Math.floor(rnd() * 3);
    }

    const posTex = new THREE.DataTexture(
      posData,
      texSize,
      texSize,
      THREE.RGBAFormat,
      THREE.FloatType,
    );
    posTex.needsUpdate = true;
    const velTex = new THREE.DataTexture(
      velData,
      texSize,
      texSize,
      THREE.RGBAFormat,
      THREE.FloatType,
    );
    velTex.needsUpdate = true;

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1));
    quad.frustumCulled = false;
    scene.add(quad);

    const velMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: SIM_VELOCITY,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uPos: { value: posTex as THREE.Texture },
        uVel: { value: velTex as THREE.Texture },
        uTime: { value: 0 },
        uDt: { value: 1 / 60 },
        uLiquid: { value: 0 },
        uBeams: { value: 3 },
        uContain: { value: 0 },
        uCompress: { value: 1 },
        uPointer: { value: new THREE.Vector2() },
      },
    });

    const posMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT,
      fragmentShader: SIM_POSITION,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uPos: { value: posTex as THREE.Texture },
        uVel: { value: velTex as THREE.Texture },
        uTime: { value: 0 },
        uDt: { value: 1 / 60 },
        uLiquid: { value: 0 },
      },
    });

    return {
      posTex,
      velTex,
      scene,
      camera,
      quad,
      velMat,
      posMat,
      posTargets: [makeTarget(texSize), makeTarget(texSize)] as const,
      velTargets: [makeTarget(texSize), makeTarget(texSize)] as const,
      swap: 0,
      primed: false,
    };
  }, [count, texSize]);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const refs = new Float32Array(count * 2);
    const seeds = new Float32Array(count);
    let s = 99991;
    const rnd = () => {
      s = (s * 1103515245 + 12345) & 0x7fffffff;
      return s / 0x7fffffff;
    };
    for (let i = 0; i < count; i++) {
      refs[i * 2] = ((i % texSize) + 0.5) / texSize;
      refs[i * 2 + 1] = (Math.floor(i / texSize) + 0.5) / texSize;
      seeds[i] = rnd();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRef", new THREE.BufferAttribute(refs, 2));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);
    return g;
  }, [count, texSize]);

  const pointsMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: POINTS_VERT,
        fragmentShader: POINTS_FRAG,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        // molten, never additive: overlapping droplets raise luminance but the
        // gold palette clamps below white instead of blowing out to white
        blending: THREE.NormalBlending,
        uniforms: {
          uPos: { value: null as THREE.Texture | null },
          uVel: { value: null as THREE.Texture | null },
          uSize: { value: 1.0 },
          uBeams: { value: 3 },
          uLiquid: { value: 0 },
          uEmission: { value: 1 },
          uTime: { value: 0 },
          uOpacity: { value: 1 },
          uViolet: { value: BEAM_EMBER.clone() },
          uCyan: { value: BEAM_AMBER.clone() },
          uGold: { value: BEAM_GOLD.clone() },
        },
      }),
    [],
  );

  useEffect(() => {
    return () => {
      sim.posTargets.forEach((t) => t.dispose());
      sim.velTargets.forEach((t) => t.dispose());
      sim.posTex.dispose();
      sim.velTex.dispose();
      sim.velMat.dispose();
      sim.posMat.dispose();
      sim.quad.geometry.dispose();
      geometry.dispose();
      pointsMat.dispose();
    };
  }, [sim, geometry, pointsMat]);

  const timeRef = useRef(0);

  useFrame((_, delta) => {
    const fixed = 1 / 60;
    const dt = Math.min(delta, 1 / 20);
    timeRef.current += dt;

    const read = sim.swap;
    const write = 1 - sim.swap;

    const srcPos = sim.primed ? sim.posTargets[read]!.texture : sim.posTex;
    const srcVel = sim.primed ? sim.velTargets[read]!.texture : sim.velTex;

    // Velocity pass
    sim.velMat.uniforms["uPos"]!.value = srcPos;
    sim.velMat.uniforms["uVel"]!.value = srcVel;
    sim.velMat.uniforms["uTime"]!.value = timeRef.current;
    sim.velMat.uniforms["uDt"]!.value = fixed;
    sim.velMat.uniforms["uLiquid"]!.value = frameState.liquid;
    sim.velMat.uniforms["uBeams"]!.value = frameState.beams;
    sim.velMat.uniforms["uContain"]!.value = frameState.contain;
    sim.velMat.uniforms["uCompress"]!.value = frameState.compress;
    sim.velMat.uniforms["uPointer"]!.value.set(frameState.pointerX, frameState.pointerY);
    sim.quad.material = sim.velMat;
    gl.setRenderTarget(sim.velTargets[write]!);
    gl.render(sim.scene, sim.camera);

    // Position pass
    sim.posMat.uniforms["uPos"]!.value = srcPos;
    sim.posMat.uniforms["uVel"]!.value = sim.velTargets[write]!.texture;
    sim.posMat.uniforms["uTime"]!.value = timeRef.current;
    sim.posMat.uniforms["uDt"]!.value = fixed;
    sim.posMat.uniforms["uLiquid"]!.value = frameState.liquid;
    sim.quad.material = sim.posMat;
    gl.setRenderTarget(sim.posTargets[write]!);
    gl.render(sim.scene, sim.camera);

    gl.setRenderTarget(null);
    sim.swap = write;
    sim.primed = true;

    const u = pointsMat.uniforms;
    u["uPos"]!.value = sim.posTargets[write]!.texture;
    u["uVel"]!.value = sim.velTargets[write]!.texture;
    u["uTime"]!.value = timeRef.current;
    u["uBeams"]!.value = frameState.beams;
    u["uLiquid"]!.value = frameState.liquid;
    u["uEmission"]!.value = frameState.emission;
    u["uOpacity"]!.value = 0.55 + 0.45 * Math.min(1, frameState.progress * 6 + 0.35);

    // report flux back to the HUD
    const target = 0.35 + 0.55 * Math.min(1, frameState.progress * 2.2) - frameState.liquid * 0.2;
    frameState.flux += (Math.max(0, target) - frameState.flux) * Math.min(1, dt * 2);
  });

  return <points geometry={geometry} material={pointsMat} frustumCulled={false} />;
}
