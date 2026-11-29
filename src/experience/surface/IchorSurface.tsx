// The Ichor body renderer. One proxy cylinder, one raymarched SDF, one
// material. See surface.ts for the architecture and the form fields.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE } from "../gl/glsl";
import { uni } from "../gl/uni";
import { rite } from "../rite";
import { BODY, GOLD_F0, GOLD_RAMP } from "../core/tokens";
import { surface } from "./surface";

/** bounding radius of the proxy: the column plus the incoming droplets */
const BOUND_R = 1.7;
const DROPLETS = 12;

const v3 = (c: readonly [number, number, number]) => new THREE.Vector3(c[0], c[1], c[2]);

const VERT = /* glsl */ `
  varying vec3 vWorld;
  void main(){
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vWorld;

  uniform float uTime, uBirth, uPolish, uTemp, uFlow, uGlow, uRadius, uFade, uTintAmt;
  uniform float uFlowSpeed, uBottom, uTop, uBoundR;
  uniform vec4 uW;            // column, sphere, ring, panel
  uniform vec3 uAnchor, uTint;
  uniform vec3 uSwell[3];     // y, amount, width
  uniform vec3 uF0, uPlat, uAmber, uHot;
  uniform vec4 uDrop[${DROPLETS}];  // xyz, radius (0 = absent)
  uniform mat4 uViewProj;

  ${NOISE}

  vec3 gold(float t){
    t = clamp(t, 0.0, 1.0);
    return t < 0.5 ? mix(uPlat, uAmber, t / 0.5) : mix(uAmber, uHot, (t - 0.5) / 0.5);
  }

  float smin(float a, float b, float k){
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  // ---- shape fields ---------------------------------------------------------

  // the column: a vertical liquid filament that condenses out of dust, then
  // settles into a polished cylinder whose skin flows upward
  float fColumn(vec3 p){
    float y = p.y;
    float u = y - uTime * uFlowSpeed * uFlow;
    float r = 0.45 * uRadius;
    for (int i = 0; i < 3; i++){
      vec3 s = uSwell[i];
      if (s.y > 0.0001) r *= 1.0 + s.y * exp(-pow((y - s.x) / s.z, 2.0));
    }
    // birth: thickness arrives unevenly along the axis, so droplets bead up
    // first and the beads fuse into one continuous body as the merge ends
    float b = uBirth;
    if (b < 0.999){
      float h = clamp(0.5 + 0.9 * vnoise(vec3(0.0, u * 1.35, 3.7)), 0.0, 1.0);
      float fill = smoothstep(0.0, 1.0, b * 1.55 - h * 0.55);
      // below a hair's width there is no body yet, only the gathering dust
      r = r * fill - 0.006 * (1.0 - b);
    }
    // the flowing skin: travelling ripples ride upward around the body
    vec2 q = p.xz / max(length(p.xz), 1e-4);
    float raw = 1.0 - uPolish;
    // long slow swells carry most of the motion so the mirror undulates
    // instead of crinkling; finer ripples only catch the highlights
    float rip = 0.012 * sin(u * 2.6 + q.x * 1.2 + sin(u * 0.9) * 1.2)
              + 0.008 * sin(u * 7.5 - q.y * 1.6 + q.x * 1.3 + sin(u * 2.3))
              + 0.0035 * vnoise(vec3(q * 4.0, u * 0.9))
              + (0.004 + raw * 0.05) * vnoise(vec3(q * 1.6, u * 2.1));
    r += rip * smoothstep(0.0, 0.2, r);
    float d = length(p.xz) - r;
    // the column ends at the shaft's floor and roof
    d = max(d, max(uBottom - y, y - uTop));
    return d;
  }

  float fSphere(vec3 p){
    vec3 q = p - uAnchor;
    float u = q.y - uTime * uFlowSpeed * uFlow;
    return length(q) - 1.0 + 0.02 * vnoise(vec3(q.xz * 2.0, u * 2.0));
  }

  float fRing(vec3 p){
    vec3 q = p - uAnchor;
    vec2 t = vec2(length(q.xy) - 0.85, q.z);
    return length(t) - 0.2;
  }

  float fPanel(vec3 p){
    vec3 q = abs(p - uAnchor) - vec3(1.1, 0.7, 0.05);
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.04;
  }

  float map(vec3 p){
    float wsum = max(uW.x + uW.y + uW.z + uW.w, 1e-4);
    float d = 0.0;
    if (uW.x > 0.001) d += uW.x * fColumn(p);
    if (uW.y > 0.001) d += uW.y * fSphere(p);
    if (uW.z > 0.001) d += uW.z * fRing(p);
    if (uW.w > 0.001) d += uW.w * fPanel(p);
    d /= wsum;
    // the last droplets spiral in and fuse with the body
    if (uBirth < 0.999){
      for (int i = 0; i < ${DROPLETS}; i++){
        vec4 dr = uDrop[i];
        if (dr.w > 0.0005) d = smin(d, length(p - dr.xyz) - dr.w, 0.16);
      }
    }
    return d;
  }

  vec3 normalAt(vec3 p, float e){
    vec2 k = vec2(1.0, -1.0);
    return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e)
                   + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
  }

  // ---- the studio the mirror reflects ---------------------------------------
  // tall softboxes around the body make the long vertical streaks a polished
  // cylinder needs; the rest is the void, so the gold stays a mirror
  float box(float az, float c, float w){
    float d = abs(atan(sin(az - c), cos(az - c)));
    return smoothstep(w, w * 0.55, d);
  }
  vec3 env(vec3 d){
    float az = atan(d.z, d.x);
    float up = d.y;
    // a dark amber studio: the mirror shows mostly warm darkness, so the gold
    // reads through saturated midtones and crisp highlights, never a flat fill
    vec3 c = vec3(0.02, 0.008, 0.002) + vec3(0.16, 0.06, 0.012) * smoothstep(0.15, -0.8, up);
    float tall = smoothstep(-0.85, -0.3, up) * smoothstep(0.95, 0.5, up);
    // the key: a broad soft box on camera left with a hot core
    c += vec3(0.9, 0.42, 0.1) * box(az, 1.571 + 0.6, 0.5) * tall;
    c += vec3(2.6, 1.7, 0.85) * box(az, 1.571 + 0.6, 0.06) * tall;
    // fill on camera right, softer and warmer
    c += vec3(0.42, 0.17, 0.035) * box(az, 1.571 - 0.9, 0.6) * tall;
    c += vec3(1.3, 0.8, 0.35) * box(az, 1.571 - 0.9, 0.035) * tall;
    // rims behind the body, caught only at grazing angles
    c += vec3(1.8, 1.1, 0.5) * box(az, -1.571 + 1.05, 0.16) * tall;
    c += vec3(1.4, 0.85, 0.38) * box(az, -1.571 - 1.05, 0.16) * tall;
    // a faint top light so the upper column keeps its gold
    c += vec3(0.5, 0.3, 0.12) * pow(max(up, 0.0), 4.0);
    return c;
  }

  // analytic entry into the bounding cylinder
  float enterBound(vec3 ro, vec3 rd){
    float a = dot(rd.xz, rd.xz);
    float b = dot(ro.xz, rd.xz);
    float c = dot(ro.xz, ro.xz) - uBoundR * uBoundR;
    float h = b * b - a * c;
    if (h < 0.0) return -1.0;
    return (-b - sqrt(h)) / max(a, 1e-6);
  }

  void main(){
    if (uFade < 0.002) discard;
    vec3 ro = cameraPosition;
    vec3 seg = vWorld - ro;
    float tEnd = length(seg);
    vec3 rd = seg / tEnd;
    float t = max(enterBound(ro, rd), 0.0);
    bool hit = false;
    vec3 p = ro;
    for (int i = 0; i < 110; i++){
      p = ro + rd * t;
      float d = map(p);
      if (d < 0.0008 * t){ hit = true; break; }
      t += d * 0.7;
      if (t > tEnd) break;
    }
    if (!hit) discard;

    vec3 n = normalAt(p, 0.0015 + 0.0004 * t);
    vec3 v = -rd;
    float ndv = clamp(dot(n, v), 0.0, 1.0);

    float temp = uTemp;
    vec3 body = gold(temp);
    body = mix(body, uTint, uTintAmt);
    vec3 f0 = mix(uF0, body, 0.45);
    vec3 F = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);

    vec3 col = env(reflect(rd, n)) * F;

    // liquid depth: the gold is not chrome. A slow internal current glows
    // through the skin, brightest where the flow bunches up
    float u = p.y - uTime * uFlowSpeed * uFlow;
    float current = 0.5 + 0.5 * vnoise(vec3(p.xz * 2.4, u * 1.6));
    col += body * (0.012 + 0.03 * current) * pow(ndv, 1.5);
    // birth heat, and any section's self-glow
    float heat = uGlow + (1.0 - uBirth) * 0.9 + (1.0 - uPolish) * 0.25;
    col += mix(body, uHot, 0.35) * heat * (0.25 + 0.75 * pow(ndv, 2.0)) * 0.6;

    col *= uFade;
    gl_FragColor = vec4(col, 1.0);
    vec4 clip = uViewProj * vec4(p, 1.0);
    gl_FragDepth = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
  }
`;

export function IchorSurface() {
  const mesh = useRef<THREE.Mesh>(null);
  const height = BODY.columnTop - BODY.columnBottom + 4;

  const geometry = useMemo(
    () => new THREE.CylinderGeometry(BOUND_R, BOUND_R, height, 32, 1, false),
    [height],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthTest: true,
        depthWrite: true,
        uniforms: {
          uTime: { value: 0 },
          uBirth: { value: 0 },
          uPolish: { value: 0 },
          uTemp: { value: 0.42 },
          uFlow: { value: 1 },
          uGlow: { value: 0 },
          uRadius: { value: 1 },
          uFade: { value: 1 },
          uTint: { value: new THREE.Vector3(1, 1, 1) },
          uTintAmt: { value: 0 },
          uFlowSpeed: { value: BODY.flowSpeed },
          uBottom: { value: BODY.columnBottom },
          uTop: { value: BODY.columnTop },
          uBoundR: { value: BOUND_R },
          uW: { value: new THREE.Vector4(1, 0, 0, 0) },
          uAnchor: { value: new THREE.Vector3() },
          uSwell: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
          uF0: { value: v3(GOLD_F0) },
          uPlat: { value: v3(GOLD_RAMP.platinum) },
          uAmber: { value: v3(GOLD_RAMP.amber) },
          uHot: { value: v3(GOLD_RAMP.whiteHot) },
          uDrop: { value: Array.from({ length: DROPLETS }, () => new THREE.Vector4()) },
          uViewProj: { value: new THREE.Matrix4() },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
      }),
    [],
  );

  // the last droplets: each rides its own spiral onto the axis and fuses
  const drops = useMemo(
    () =>
      Array.from({ length: DROPLETS }, (_, i) => {
        const f = i / DROPLETS;
        return {
          a0: f * Math.PI * 2 + 0.4 * Math.sin(i * 7.1),
          r0: 0.95 + 0.5 * ((i * 0.618) % 1),
          y: -0.6 + ((i * 0.381) % 1) * 3.6,
          size: 0.07 + 0.05 * ((i * 0.7548) % 1),
          delay: ((i * 0.5698) % 1) * 0.35,
          dir: i % 2 ? 1 : -1,
        };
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

  useFrame(({ camera }) => {
    const u = uni(material);
    const s = surface;
    u.uTime.value = rite.t;
    u.uBirth.value = s.birth;
    u.uPolish.value = s.polish;
    u.uTemp.value = s.temp;
    u.uFlow.value = s.flow;
    u.uGlow.value = s.glow;
    u.uRadius.value = s.radius;
    u.uFade.value = s.fade;
    u.uTint.value.set(s.tint[0], s.tint[1], s.tint[2]);
    u.uTintAmt.value = s.tintAmount;
    u.uW.value.set(s.weights.column, s.weights.sphere, s.weights.ring, s.weights.panel);
    u.uAnchor.value.set(s.anchor[0], s.anchor[1], s.anchor[2]);
    for (let i = 0; i < 3; i++) {
      const sw = s.swells[i]!;
      u.uSwell.value[i].set(sw.y, sw.amount, Math.max(0.05, sw.width));
    }
    // droplets follow the same merge clock as the dust (birth runs slightly
    // behind it), each fusing into the axis at its own moment
    const m = rite.coalesce;
    for (let i = 0; i < DROPLETS; i++) {
      const d = drops[i]!;
      const k = Math.min(1, Math.max(0, (m * 1.35 - d.delay) / 0.85));
      const e = k * k * (3 - 2 * k);
      const r = d.r0 * (1 - e) + 0.05 * e;
      const a = d.a0 + d.dir * e * 3.4 + rite.t * 0.12 * d.dir;
      const present = s.birth < 0.999 && k > 0 && k < 1 ? d.size * (1 - 0.6 * e) : 0;
      u.uDrop.value[i].set(Math.cos(a) * r, d.y + e * 0.25, Math.sin(a) * r, present);
    }
    u.uViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (mesh.current) mesh.current.visible = s.fade > 0.002 && (s.birth > 0.001 || m > 0.001);
  });

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      material={material}
      position={[0, (BODY.columnTop + BODY.columnBottom) / 2, 0]}
      frustumCulled={false}
      renderOrder={0}
      visible={false}
    />
  );
}
