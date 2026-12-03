// Act 1 dust: faint gold motes that drift in as the visitor scrolls, stick to
// the beating thread, then spiral in onto the skin of the gathering sphere
// and vanish exactly where they meet it, so the dust, the thread and the body
// read as one substance. GPU only: every position is a
// function of the merge clock, so the coalescence is deterministic.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { uni } from "../gl/uni";
import { rite } from "../rite";
import { GOLD_RAMP, SLAB } from "../core/tokens";
import { surface } from "./surface";

const COUNT = 2600;

export function IchorDust() {
  const pts = useRef<THREE.Points>(null);
  const { size } = useThree();

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT * 4);
    let s = 1234567;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    for (let i = 0; i < COUNT; i++) {
      // a cylindrical cloud around the axis, denser toward it, kept clear of
      // the lens so no mote looms in front of the camera
      const r0 = 0.6 + Math.pow(rnd(), 1.35) * 3.4;
      const a0 = rnd() * Math.PI * 2;
      const y0 = -2.6 + rnd() * 7.6;
      pos[i * 3] = r0;
      pos[i * 3 + 1] = y0;
      pos[i * 3 + 2] = a0;
      seed[i * 4] = rnd(); // merge delay
      seed[i * 4 + 1] = rnd(); // size / brightness
      seed[i * 4 + 2] = rnd() > 0.5 ? 1 : -1; // spin direction
      seed[i * 4 + 3] = rnd(); // twinkle phase
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 12);
    return g;
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uMerge: { value: 0 },
          uAlpha: { value: 0 },
          uBeat: { value: 0 },
          uBeatY: { value: 0 },
          uCenter: { value: new THREE.Vector3(0, SLAB.y, 0) },
          uSphereR: { value: SLAB.sphereRadius },
          uPx: { value: 1 },
          uColA: { value: new THREE.Vector3(...GOLD_RAMP.platinum) },
          uColB: { value: new THREE.Vector3(...GOLD_RAMP.amber) },
          uColC: { value: new THREE.Vector3(...GOLD_RAMP.whiteHot) },
        },
        vertexShader: /* glsl */ `
          attribute vec4 aSeed;
          uniform float uTime, uMerge, uAlpha, uSphereR, uPx, uBeat, uBeatY;
          uniform vec3 uCenter;
          varying float vA;
          varying float vK;
          void main(){
            float r0 = position.x;
            float y0 = position.y;
            float a0 = position.z;
            // per-mote merge progress: outer motes leave a little later
            float k = clamp((uMerge * 1.45 - aSeed.x * 0.3 - (r0 - 0.6) * 0.04) / 0.9, 0.0, 1.0);
            float e = k * k * (3.0 - 2.0 * k);
            // the drift: a slow lazy wander before the call
            float wob = sin(uTime * (0.15 + aSeed.w * 0.2) + aSeed.w * 30.0);
            float r = r0 + wob * 0.12;
            float spin = aSeed.z * (e * (1.6 + 2.0 / r0)) + uTime * 0.03 * aSeed.z;
            float a = a0 + spin;
            float y = y0 + sin(uTime * 0.21 + aSeed.w * 17.0) * 0.18 + uTime * 0.04;
            y = mod(y + 2.6, 7.6) - 2.6;
            vec3 p = vec3(cos(a) * r, y, sin(a) * r);
            // gathered: the first motes stick to the beating thread on the
            // axis (which draws in toward the middle as it gathers); the later
            // ones land on the skin of the mass growing around it
            float R = uSphereR * (0.06 + 0.94 * uMerge);
            float ty = uCenter.y + clamp(y - uCenter.y, -1.5, 1.8) * (1.0 - 0.8 * uMerge);
            // the thread bends as it lives (the same bend as IchorSurface's
            // threadSway), so a speck lands on the strand, not the bare axis
            vec2 sw = vec2(0.045 * sin(ty * 1.25 - uTime * 0.85) + 0.02 * sin(ty * 2.9 + uTime * 1.4 + 1.3),
                           0.03 * cos(ty * 0.95 + uTime * 0.7) + 0.012 * sin(ty * 2.3 - uTime * 1.1));
            sw *= 1.0 - uMerge * exp(-pow((ty - uCenter.y) / 1.1, 2.0));
            vec3 onThread = vec3(sw.x, ty, sw.y);
            vec3 onSkin = uCenter + normalize(p - uCenter + vec3(1e-4)) * R * 0.98;
            vec3 target = mix(onThread, onSkin, smoothstep(0.35, 0.9, uMerge));
            p = mix(p, target, pow(e, 0.85));
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float sz = (0.9 + aSeed.y * 1.9) * (1.0 + e * 1.2);
            gl_PointSize = clamp(sz * uPx * 6.0 / -mv.z, 1.0, 7.0);
            // faint while drifting, brighter while called, gone at the skin
            float tw = 0.65 + 0.35 * sin(uTime * (0.8 + aSeed.w) + aSeed.w * 40.0);
            vA = uAlpha * tw * (0.22 + 0.5 * aSeed.y + 1.6 * e) * (1.0 - smoothstep(0.82, 1.0, k));
            // the specks stuck on the strand flare as the beat's pulse runs
            // past them, so they read as held by the living thread
            float stuck = e * (1.0 - smoothstep(0.35, 0.9, uMerge));
            vA *= 1.0 + 1.6 * uBeat * stuck * exp(-pow((ty - uBeatY) / 0.35, 2.0));
            vK = e;
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          uniform vec3 uColA, uColB, uColC;
          varying float vA;
          varying float vK;
          void main(){
            vec2 c = gl_PointCoord - 0.5;
            float d = length(c);
            float m = smoothstep(0.5, 0.0, d);
            m *= m;
            vec3 col = mix(mix(uColA, uColB, 0.6), mix(uColB, uColC, 0.35), vK);
            gl_FragColor = vec4(col * 1.6 * m * vA, 1.0);
          }
        `,
      }),
    [],
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(() => {
    const u = uni(material);
    u.uTime.value = rite.t;
    u.uMerge.value = rite.gather;
    u.uAlpha.value = rite.dust;
    // the travelling pulse on the thread (same placement as fThread's bead)
    u.uBeat.value = surface.beat;
    u.uBeatY.value = -0.85 + surface.beatPhase * 4.4;
    u.uPx.value = size.height / 800;
    if (pts.current) pts.current.visible = rite.dust > 0.001 && rite.gather < 0.999;
  });

  return (
    <points
      ref={pts}
      geometry={geometry}
      material={material}
      frustumCulled={false}
      visible={false}
    />
  );
}
