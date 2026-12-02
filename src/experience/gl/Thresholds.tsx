import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ICHOR } from "./glsl";
import { uni } from "./uni";
import { clamp, rite, FORGE_Y, SHAFT_HEIGHT, THRESHOLDS, smooth } from "../rite";

// The offering: typed intention broken into ichor and drawn into the Forge
// sphere at the summit.
export function OfferingStream({ count = 1400 }: { count?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3.2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      pos[i * 3 + 2] = 1.6 + Math.random() * 0.4;
      seed[i * 3] = Math.random();
      seed[i * 3 + 1] = Math.random();
      seed[i * 3 + 2] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
    return g;
  }, [count]);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uOffering: { value: 0 }, uPx: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute vec3 aSeed;
          uniform float uTime, uOffering, uPx;
          varying float vA;
          void main(){
            float k = clamp(uOffering * (0.55 + aSeed.x * 0.9), 0.0, 1.0);
            float e = k * k * (3.0 - 2.0 * k);
            vec3 p = position;
            // the answers stream into an orbit ring around the singularity,
            // then the whole disk collapses and is drawn in on the taking
            float ang = aSeed.z * 6.2831 + e * 11.0 + uTime * 0.2;
            float ringR = 1.4 + aSeed.y * 0.6;
            float lift = sin(aSeed.x * 6.2831 + e * 6.0) * (1.0 - e) * 0.9;
            vec3 target = vec3(cos(ang) * ringR, lift, sin(ang) * ringR);
            float pull = smoothstep(0.55, 1.0, e);
            target *= (1.0 - pull * 0.92);
            p = mix(p, target, e);
            vA = smoothstep(0.0, 0.15, uOffering) * (1.0 - e * 0.6);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uPx * 8.0 / max(0.7, -mv.z) * (0.4 + aSeed.y);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          ${ICHOR}
          varying float vA;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(ichor(0.55, 0.4) * 1.8, smoothstep(0.5, 0.0, d) * vA);
          }
        `,
      }),
    [],
  );

  const pts = useRef<THREE.Points>(null);

  useFrame(({ gl }) => {
    const u = uni(mat);
    u.uTime.value = rite.t;
    u.uOffering.value = rite.offering;
    u.uPx.value = gl.getPixelRatio();
    // the taking consumes the stream: the flash covers the final collapse,
    // so the particles hide the moment the offering completes and the
    // afterimage reads on the true void
    if (pts.current) pts.current.visible = rite.offering > 0.001 && rite.offering < 0.995;
  });

  return (
    <points
      ref={pts}
      frustumCulled={false}
      geometry={geo}
      material={mat}
      position={[0, FORGE_Y, 0]}
      visible={false}
    />
  );
}

export const sealProximity = (camY: number) => {
  let best = -1;
  let strength = 0;
  THRESHOLDS.forEach((t, i) => {
    const s = smooth(2.6, 0.2, Math.abs(camY - t.at * SHAFT_HEIGHT));
    if (s > strength) {
      strength = s;
      best = i;
    }
  });
  return { index: best, strength };
};
