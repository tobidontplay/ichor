// The tendrils: thin gold filaments rising along the vein, counter to travel,
// like the ichor breathing off its own ascent. Turbulence tears and evaporates
// them, so the passage reads as the material shedding under pressure.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { uni } from "./uni";
import { rite, SHAFT_HEIGHT } from "../rite";

const TENDRILS = 64;
const SEGS = 6;

export function Tendrils() {
  const group = useRef<THREE.Group>(null);
  const nearEase = useRef(-1);

  const geometry = useMemo(() => {
    const pos = new Float32Array(TENDRILS * (SEGS + 1) * 3);
    const seed = new Float32Array(TENDRILS);
    for (let t = 0; t < TENDRILS; t++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 0.3 + Math.random() * 0.3;
      const y0 = Math.random() * SHAFT_HEIGHT;
      seed[t] = Math.random();
      for (let s = 0; s <= SEGS; s++) {
        const i = (t * (SEGS + 1) + s) * 3;
        pos[i] = Math.cos(ang) * r;
        pos[i + 1] = y0 + (s / SEGS) * 1.4;
        pos[i + 2] = Math.sin(ang) * r;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    const idx: number[] = [];
    for (let t = 0; t < TENDRILS; t++) {
      for (let s = 0; s < SEGS; s++) {
        const a = t * (SEGS + 1) + s;
        idx.push(a, a + 1);
      }
    }
    g.setIndex(idx);
    return g;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uTurb: { value: 0 },
          uAlpha: { value: 0 },
        },
        vertexShader: /* glsl */ `
          #define SHAFT_H 46.0
          attribute float aSeed;
          uniform float uTime, uTurb, uAlpha;
          varying float vA;
          float hash(float n){ return fract(sin(n) * 43758.5453); }
          void main(){
            vec3 p = position;
            // the filament rises with the flow, wrapping the full shaft
            float rise = fract(uTime * 0.085 + aSeed) * SHAFT_H;
            p.y = mod(p.y + rise, SHAFT_H);
            // it curls as it travels, then tears outward under turbulence
            float wob = sin(aSeed * 40.0 + p.y * 0.5 + uTime * 0.9) * 0.06;
            p.x += wob;
            p.z += cos(aSeed * 30.0 + p.y * 0.4 + uTime * 0.7) * 0.06;
            float tear = smoothstep(0.3, 0.75, uTurb);
            p.x += (hash(aSeed + p.y) - 0.5) * tear * 1.1;
            p.z += (hash(aSeed * 1.7 + p.y) - 0.5) * tear * 1.1;
            // evaporation: the material sheds as turbulence climbs
            vA = (1.0 - tear) * (0.45 + 0.55 * sin(uTime * 1.6 + aSeed * 9.0)) * uAlpha;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying float vA;
          void main(){
            gl_FragColor = vec4(vec3(1.0, 0.62, 0.19) * 1.7, vA * 0.6);
          }
        `,
      }),
    [],
  );

  useFrame(() => {
    const u = uni(material);
    u.uTime.value = rite.t;
    u.uTurb.value = rite.turbulence;
    const g = group.current;
    // tendrils rise through the ascent and thin out as the summit nears
    const summitFade = 1 - rite.spiral * 0.92;
    const born = rite.bootDone > 0.4 ? 1 : 0;
    const near = rite.phase === "ascent" || rite.phase === "summit" ? 1 : 0;
    // rise out of the column with the climb instead of switching on at the
    // hand-off from the choice (the first frame adopts the current state, so
    // a deep link or a debug jump is not delayed)
    if (nearEase.current < 0) nearEase.current = near;
    nearEase.current += (near - nearEase.current) * (1 - Math.exp(-1.4 * rite.dt));
    u.uAlpha.value = born * nearEase.current * summitFade;
    if (g) g.visible = u.uAlpha.value > 0.001;
  });

  return (
    <group ref={group} visible={false}>
      <lineSegments geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
