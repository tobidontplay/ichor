// The Ichor body renderer. One proxy cylinder, one raymarched SDF, one
// material. See surface.ts for the architecture and the form fields.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE } from "../gl/glsl";
import { uni } from "../gl/uni";
import { rite } from "../rite";
import { BODY, GOLD_F0, GOLD_RAMP, MOLTEN_CORE, SLAB, VEIN } from "../core/tokens";
import { getWordmarkMask } from "./wordmarkMask";
import { surface } from "./surface";

const ease = (k: number) => k * k * (3 - 2 * k);
/** a stable 0..1 hash per droplet, uncorrelated with its place on the slab */
const hash = (x: number) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const _head = new THREE.Vector3();
const _tail = new THREE.Vector3();

type Drop = {
  /** where the bead tears out of the slab */
  sx: number;
  sy: number;
  /** where it hangs in the black, as cylinder coordinates around the axis */
  hr: number;
  ha: number;
  hy: number;
  dir: number;
  phase: number;
};
/**
 * A droplet's position: torn out of the slab as it melts (shatter 0..1),
 * hanging in the black, then spiralling onto the axis (merge k 0..1).
 */
function dropAt(d: Drop, sh: number, k: number, t: number, out: THREE.Vector3) {
  const bob = Math.sin(t * 0.8 + d.phase) * 0.04;
  if (k <= 0) {
    const e = 1 - (1 - sh) * (1 - sh);
    const hx = Math.cos(d.ha) * d.hr;
    const hz = Math.sin(d.ha) * d.hr;
    return out.set(
      d.sx + (hx - d.sx) * e,
      d.sy + (d.hy - d.sy) * e + Math.sin(Math.PI * e) * 0.12 + bob * e,
      0.05 + (hz - 0.05) * e,
    );
  }
  const e = ease(k);
  const r = d.hr * (1 - e) + 0.05 * e;
  const a = d.ha + d.dir * e * 1.8;
  return out.set(Math.cos(a) * r, d.hy + bob * (1 - e) + e * 0.25, Math.sin(a) * r);
}

/** bounding radius of the proxy: the column plus the incoming droplets */
const BOUND_R = 2.75;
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
  uniform vec3 uF0, uPlat, uAmber, uHot, uMolten, uVeinCream, uVeinDeep;
  uniform vec4 uDrop[${DROPLETS}];  // xyz, radius (0 = absent)
  uniform vec3 uDropTail[${DROPLETS}]; // the point each bead trails back to
  // Act 1 birth body: the gathered sphere, the APOTHEOSIS slab, the melt
  uniform float uGather, uChurn, uSlab, uShatter, uSlabY, uSphereR, uCarve;
  uniform vec4 uSlabDim;      // half width, half height, half depth, rounding
  uniform sampler2D uMask;    // the carved letters, alpha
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
    // The living skin. The body is a poured liquid, never a clean capsule:
    // slow bulges and necks travel up it (it is thicker in places and
    // pinches in others), the whole column meanders a little off its axis,
    // and the surface is pitted and ridged at three scales. Everything
    // rides u, so the shape flows upward with the gold inside it.
    vec2 q = p.xz / max(length(p.xz), 1e-4);
    float raw = 1.0 - uPolish;
    float settled = smoothstep(0.35, 1.0, uBirth);
    float bulge = 0.13 * sin(u * 0.85 + 1.4 * sin(u * 0.29 + uTime * 0.21))
                + 0.07 * sin(u * 1.9 + 2.0 + 1.6 * sin(u * 0.61))
                + 0.04 * sin(u * 4.3 - uTime * 0.5);
    r *= 1.0 + bulge * settled;
    // the lump of each bulge is not round: it leans toward one side
    float lean = vnoise(vec3(q * 1.1, u * 0.45 + 7.0));
    float rip = 0.075 * lean
              + 0.022 * vnoise(vec3(q * 2.6, u * 0.9 - uTime * 0.12))
              + 0.014 * vnoise(vec3(q * 7.0, u * 2.0))
              + 0.007 * vnoise(vec3(q * 19.0, u * 4.5))
              + raw * 0.05 * vnoise(vec3(q * 1.6, u * 2.1));
    r += rip * smoothstep(0.0, 0.2, r);
    vec2 off = settled * vec2(0.03 * sin(u * 0.52 + 1.0), 0.03 * cos(u * 0.41 + 2.3));
    float d = length(p.xz - off) - r;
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

  // a molten bead stretched into a teardrop along its own path: full radius
  // at the head, tapering to a thin tail behind it, so it pours into the
  // column as liquid instead of landing as a sphere
  float fDrop(vec3 p, vec4 dr, vec3 tail){
    vec3 ba = tail - dr.xyz;
    float h = clamp(dot(p - dr.xyz, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
    return length(p - dr.xyz - ba * h) - dr.w * mix(1.0, 0.38, sqrt(h));
  }

  // the carved letters, sampled across the slab's face
  float letterMask(vec3 p){
    vec2 uv = vec2(p.x / uSlabDim.x, (p.y - uSlabY) / uSlabDim.y) * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
    return texture2D(uMask, uv).a;
  }

  // The birth body of Act 1: the dust gathers into a churning sphere, which
  // flattens and stretches sideways into the slab; the letters are carved into
  // its face, then the slab melts apart into the droplets.
  float fBirth(vec3 p){
    vec3 q = p - vec3(0.0, uSlabY, 0.0);
    float R = uSphereR * (0.06 + 0.94 * uGather);
    float ds = length(q) - R
             + uChurn * 0.07 * vnoise(q * 2.3 + vec3(0.0, uTime * 0.9, uTime * 0.4))
             + uGather * 0.015 * vnoise(q * 5.0 + uTime * 0.5);
    // the slab is the old build's long lens: an ellipsoid stretched sideways.
    // As it melts it thins and draws in, so the field stays a true distance
    // and the droplets read as the slab's own gold running out of it
    float melt = smoothstep(0.0, 0.75, uShatter);
    vec3 rad = uSlabDim.xyz * vec3(1.0 - 0.75 * melt, 1.0 - 0.9 * melt, 1.0 - 0.85 * melt);
    float k0 = length(q / rad);
    float k1 = length(q / (rad * rad));
    float db = k0 * (k0 - 1.0) / max(k1, 1e-4);
    db += 0.008 * vnoise(q * 3.0 + uTime * 0.3);
    float d = mix(ds, db, smoothstep(0.0, 1.0, uSlab));
    // the letters are cut into the slab's front face
    float cw = smoothstep(0.6, 1.0, uSlab);
    if (cw > 0.001 && q.z > 0.0){
      d += uCarve * letterMask(p) * cw * smoothstep(0.02, 0.12, q.z);
    }
    // the melt also breaks the thinning lens into uneven blobs
    if (melt > 0.0){
      float n = vnoise(q * 3.1 + vec3(0.0, uTime * 0.6, 0.0));
      d += melt * 0.06 * (0.5 + 0.5 * n);
    }
    return d;
  }

  float map(vec3 p){
    float wsum = max(uW.x + uW.y + uW.z + uW.w, 1e-4);
    float d = 0.0;
    if (uW.x > 0.001) d += uW.x * fColumn(p);
    if (uW.y > 0.001) d += uW.y * fSphere(p);
    if (uW.z > 0.001) d += uW.z * fRing(p);
    if (uW.w > 0.001) d += uW.w * fPanel(p);
    d /= wsum;
    // a plain union: the column is still a hair-thin seed on the axis, and a
    // smooth union would pull spikes out of the sphere toward it
    if (uGather > 0.001 && uShatter < 0.999) d = min(d, fBirth(p));
    // the last droplets spiral in and fuse with the body
    if (uBirth < 0.999){
      for (int i = 0; i < ${DROPLETS}; i++){
        vec4 dr = uDrop[i];
        if (dr.w > 0.0005) d = smin(d, fDrop(p, dr, uDropTail[i]), 0.16);
      }
    }
    return d;
  }

  vec3 normalAt(vec3 p, float e){
    vec2 k = vec2(1.0, -1.0);
    return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e)
                   + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
  }

  // ---- the studio the droplets reflect --------------------------------------
  // Only the incoming beads still use this (dimmed and roughened); the vein
  // itself is shaded as liquid gold lit from inside, further down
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

    // droplet mask: 1 on an incoming bead, fading out where it joins the
    // column, so only the beads take the molten treatment below
    float drop = 0.0;
    if (uBirth < 0.999){
      for (int i = 0; i < ${DROPLETS}; i++){
        vec4 dr = uDrop[i];
        if (dr.w > 0.0005) drop = max(drop, smoothstep(0.06, 0.0, fDrop(p, dr, uDropTail[i])));
      }
    }
    // the beads are still molten: a broken, rough skin instead of a mirror
    if (drop > 0.0){
      vec3 q = p * 38.0 + vec3(0.0, uTime * 1.3, 0.0);
      vec3 bump = vec3(vnoise(q), vnoise(q + 17.1), vnoise(q + 41.7));
      n = normalize(n + bump * 0.45 * drop);
    }
    float ndv = clamp(dot(n, v), 0.0, 1.0);

    float temp = uTemp;
    vec3 body = gold(temp);
    body = mix(body, uTint, uTintAmt);
    vec3 f0 = mix(uF0, body, 0.45);
    vec3 F = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);

    vec3 col = env(reflect(rd, n)) * F;
    // rough beads: the sharp reflection gives way to a broad, dim scatter
    col = mix(col, env(normalize(n + v)) * F * 0.35, 0.7 * drop);

    // liquid depth: the gold is not chrome. A slow internal current glows
    // through the skin, brightest where the flow bunches up
    float u = p.y - uTime * uFlowSpeed * uFlow;
    float current = 0.5 + 0.5 * vnoise(vec3(p.xz * 2.4, u * 1.6));
    col += body * (0.012 + 0.03 * current) * pow(ndv, 1.5);
    // birth heat, and any section's self-glow
    // (the beads take none of the birth heat: it painted them pale)
    float heat = uGlow + ((1.0 - uBirth) * 0.9 + (1.0 - uPolish) * 0.25) * (1.0 - drop);
    col += mix(body, uHot, 0.35) * heat * (0.25 + 0.75 * pow(ndv, 2.0)) * 0.6;
    // the beads' own warmth: a deep molten amber core, darker at the rims
    col += uMolten * drop * (0.06 + 0.5 * pow(ndv, 2.0));

    // ---- the vein: thick liquid gold lit from inside -------------------------
    // No studio strips and no bright Fresnel outline: the body is a full,
    // creamy gold that is brightest through its thick middle, carries a warm
    // molten core, and darkens softly toward its flanks.
    float ang = atan(p.z, p.x);
    // the sphere and slab of Act 1 take the same gold, with its fibres
    // streaming sideways along the slab instead of up the axis
    float isB = 0.0;
    if (uGather > 0.001 && uShatter < 0.999) isB = smoothstep(0.04, 0.0, fBirth(p));
    ang = mix(ang, (p.y - uSlabY) * 0.7, isB);
    u = mix(u, p.x - uTime * 0.25, isB);
    // a slow current of light travelling up inside the gold
    float surge = 0.5 + 0.5 * sin(u * 1.1 + 0.9 * vnoise(vec3(ang * 0.5, u * 0.3, 1.0)));
    // fine streaming fibres along the flow, like the previous build's vein
    float fib = 0.5 + 0.5 * vnoise(vec3(ang * 13.0, u * 0.35, 2.0));
    float fib2 = 0.5 + 0.5 * vnoise(vec3(ang * 34.0, u * 0.9, 5.0));
    float tex = mix(0.55, 1.2, smoothstep(0.2, 0.8, fib * 0.6 + fib2 * 0.4));
    // the birth body is a smooth melt, not a grained plank
    tex = mix(tex, 1.0, 0.55 * isB);
    float thick = smoothstep(0.0, 0.8, ndv);
    vec3 cream = mix(uVeinCream, uHot, smoothstep(0.55, 1.0, uTemp) * 0.6);
    vec3 vein = mix(uVeinDeep, cream, thick) * (0.55 + 0.45 * thick) * tex;
    vein *= 0.82 + 0.3 * surge;
    // broad darker amber pools drift up through the cream, as in a poured melt
    float pool = smoothstep(0.15, 0.75, 0.5 + 0.5 * vnoise(vec3(ang * 4.5, u * 0.55, 8.0)));
    vein = mix(vein, vein * vec3(0.78, 0.6, 0.42), pool * 0.6 * thick);
    // the molten core fills the middle, so the column reads thick, not hollow
    vein += uMolten * (0.08 + 0.12 * surge) * pow(ndv, 1.4);
    // one broad soft sheen in place of the narrow mirror strips
    vec3 rr = reflect(rd, n);
    float sheen = pow(clamp(0.5 + 0.5 * dot(rr, normalize(vec3(-0.55, 0.25, 0.8))), 0.0, 1.0), 5.0);
    vein += cream * sheen * 0.16 * tex;
    // The living surface of the column: broad blotches, long streaks and fine
    // flecks of darker amber and brighter gold slide up the body at their own
    // speeds, so the skin churns and never repeats, like the previous build's
    // vein. (The Act 1 sphere and slab keep their own smooth shading.)
    float liveW = 1.0 - isB;
    if (liveW > 0.001){
      vec2 qc = p.xz / max(length(p.xz), 1e-4);
      vec2 wq = qc + 0.3 * vec2(vnoise(vec3(qc * 2.6, u * 0.35)), vnoise(vec3(qc * 2.6 + 9.0, u * 0.35)));
      float b1 = vnoise(vec3(wq * 2.2, u * 0.3 + 3.0));
      float b2 = vnoise(vec3(wq * 5.5, (u + uTime * 0.13) * 0.55));
      float b3 = vnoise(vec3(wq * 15.0, (u - uTime * 0.06) * 1.1 + 5.0));
      float sv = clamp(0.5 + b1 * 1.5 + b2 * 1.1 + b3 * 0.7, 0.0, 1.0);
      sv = smoothstep(0.12, 0.88, sv);
      // darker, richer amber in the troughs, brighter gold on the crests
      vec3 live = mix(vec3(0.42, 0.24, 0.1), vec3(1.12, 0.98, 0.8), sv);
      // the flanks fall away into deep amber, so the body has weight
      float flank = mix(1.0, 0.55 + 0.45 * smoothstep(0.1, 0.7, ndv), liveW);
      vein *= mix(vec3(1.0), live, liveW) * flank;
      // sparse pale flecks catch along the streaks
      float fleck = smoothstep(0.5, 0.78, 0.5 + b2 * 1.3 + b3 * 1.1);
      vein += vec3(0.5, 0.36, 0.16) * fleck * thick * liveW * 0.55;
      // the current: a slow band of light runs up through the body
      float run = 0.5 + 0.5 * sin(u * 0.62 - uTime * 0.55 + b1 * 2.0);
      vein *= mix(1.0, 0.8 + 0.4 * run, liveW);
    }
    // birth heat: deep molten orange, never pale, gone once the body settles
    float bh = (1.0 - uBirth) * 0.5 * (1.0 - 0.85 * uPolish) * (1.0 - isB);
    vein += uMolten * bh * pow(ndv, 1.2) * 0.6;
    // any section's self-glow (reveals, gates, choice)
    vein += mix(cream, uHot, 0.25) * uGlow * (0.25 + 0.75 * pow(ndv, 2.0)) * 0.6;
    vein *= mix(vec3(1.0), uTint * 1.15, uTintAmt);
    // the carved letters: dark cuts that burn a low molten ember from within
    if (isB > 0.0 && uSlab > 0.6){
      float m = letterMask(p) * smoothstep(0.6, 1.0, uSlab) * isB * (1.0 - uShatter);
      m *= smoothstep(0.2, 0.6, n.z + 0.4);
      vein = mix(vein, uVeinDeep * 0.3, m * 0.7);
      vein += uMolten * m * (0.4 + 0.08 * sin(uTime * 1.4));
    }
    // the beads keep their own molten shading; elsewhere the vein takes over
    col = mix(vein, col, drop);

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
          uDropTail: { value: Array.from({ length: DROPLETS }, () => new THREE.Vector3()) },
          uMolten: { value: v3(MOLTEN_CORE) },
          uVeinCream: { value: v3(VEIN.cream) },
          uVeinDeep: { value: v3(VEIN.deep) },
          uViewProj: { value: new THREE.Matrix4() },
          uGather: { value: 0 },
          uChurn: { value: 0 },
          uSlab: { value: 0 },
          uShatter: { value: 0 },
          uSlabY: { value: SLAB.y },
          uSphereR: { value: SLAB.sphereRadius },
          uCarve: { value: SLAB.carveDepth },
          uSlabDim: {
            value: new THREE.Vector4(SLAB.halfWidth, SLAB.halfHeight, SLAB.halfDepth, SLAB.round),
          },
          uMask: { value: getWordmarkMask().tex },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
      }),
    [],
  );

  // the twelve droplets: torn out along the slab as it melts, they hang in
  // the black, then each rides its own spiral onto the axis and fuses
  const drops = useMemo(
    () =>
      Array.from({ length: DROPLETS }, (_, i) => {
        const along = ((i * 5) % DROPLETS) / (DROPLETS - 1);
        const sx = (along * 2 - 1) * SLAB.halfWidth * 0.86;
        const sy = SLAB.y + (((i * 0.618) % 1) - 0.5) * SLAB.halfHeight;
        // hang: pulled in toward the axis a little, spread up and down
        const hx = sx * (0.55 + 0.2 * ((i * 0.381) % 1));
        const hz = (hash(i + 7.3) - 0.5) * 1.1;
        return {
          sx,
          sy,
          hr: Math.max(0.6, Math.hypot(hx, hz)),
          ha: Math.atan2(hz, hx),
          hy: SLAB.y + (hash(i + 0.5) - 0.5) * 3.0,
          size: 0.07 + 0.05 * ((i * 0.7548) % 1),
          delay: ((i * 0.5698) % 1) * 0.35,
          dir: i % 2 ? 1 : -1,
          phase: i * 1.7,
        };
      }),
    [],
  );
  const mask = useMemo(() => getWordmarkMask(), []);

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
    // the birth body
    u.uGather.value = rite.gather;
    u.uChurn.value = rite.churn;
    u.uSlab.value = rite.slab;
    u.uShatter.value = rite.shatter;
    if (rite.slab > 0.5 && rite.shatter < 1) mask.draw(rite.letters);

    // droplets tear out of the melting slab, hang, then fuse into the axis
    // one by one on the merge clock
    const m = rite.coalesce;
    const sh = rite.shatter;
    for (let i = 0; i < DROPLETS; i++) {
      const d = drops[i]!;
      const k = Math.min(1, Math.max(0, (m * 1.35 - d.delay) / 0.85));
      const grow = ease(Math.min(1, sh / 0.55));
      const present =
        s.birth < 0.999 && sh > 0.02 && k < 1 ? d.size * grow * (1 - 0.6 * ease(k)) : 0;
      dropAt(d, sh, k, rite.t, _head);
      // the tail is where the bead was a moment earlier on its path, so the
      // teardrop always points along its own velocity
      if (k > 0) dropAt(d, sh, Math.max(0, k - 0.09), rite.t, _tail);
      else dropAt(d, Math.max(0, sh - 0.12), 0, rite.t, _tail);
      _tail.sub(_head);
      const len = _tail.length();
      if (len > 1e-4) _tail.multiplyScalar(Math.min(len, d.size * 1.8) / len);
      else _tail.set(0, -1e-3, 0);
      _tail.add(_head);
      u.uDrop.value[i].set(_head.x, _head.y, _head.z, present);
      u.uDropTail.value[i].copy(_tail);
    }
    u.uViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    if (mesh.current)
      mesh.current.visible =
        s.fade > 0.002 && (s.birth > 0.001 || m > 0.001 || rite.gather > 0.001);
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
