// The ichor substance: one physical golden liquid, extracted from the external
// Logic Solver's mercury material and generalized to any closed surface. The
// surface is a pure function of a surface parameter, which lets the same
// mirror-gold reflection, ember etch and morph targets run on a cylinder (the
// vein), a disc (the pools and the summit offering), a torus (the seal rings)
// or a sphere (droplets and the raw engine body).

import * as THREE from "three";

export type IchorDomain = "sphere" | "cylinder" | "disc" | "torus" | "plane" | "solid";

export type MorphTargets = {
  wave: number;
  spike: number;
  flow: number;
  fission: number;
  terrain: number;
  turbulence: number;
  freeze: number;
  magnet: number;
  load: number;
  accent: number;
  vortex: number;
  voxel: number;
  near: number;
  membrane: number;
  swell: number;
  offering: number;
  magnetCenter: number;
  product: number;
  uiElement: number;
  bulge: number;
  bulgeY: number;
};

export const NEUTRAL_MORPHS: MorphTargets = {
  wave: 0.14,
  spike: 0.15,
  flow: 0.45,
  fission: 0,
  terrain: 0,
  turbulence: 0,
  freeze: 0,
  magnet: 0,
  load: 0.5,
  accent: 0.35,
  vortex: 0,
  voxel: 0,
  near: 0,
  membrane: 0,
  swell: 0.5,
  offering: 0,
  magnetCenter: 0.62,
  product: 0,
  uiElement: 0,
  bulge: 0,
  bulgeY: 0.5,
};

export const MORPH_KEYS = Object.keys(NEUTRAL_MORPHS) as (keyof MorphTargets)[];

export const UNIFORM_OF: Record<keyof MorphTargets, string> = {
  wave: "uWave",
  spike: "uSpike",
  flow: "uFlow",
  fission: "uFission",
  terrain: "uTerrain",
  turbulence: "uTurbulence",
  freeze: "uFreeze",
  magnet: "uMagnet",
  load: "uLoad",
  accent: "uAccent",
  vortex: "uVortex",
  voxel: "uVoxel",
  near: "uNear",
  membrane: "uMembrane",
  swell: "uSwell",
  offering: "uOffering",
  magnetCenter: "uMagnetCenter",
  product: "uProduct",
  uiElement: "uUIElement",
  bulge: "uBulge",
  bulgeY: "uBulgeY",
};

export interface IchorUniforms extends Record<string, THREE.IUniform> {
  uTime: THREE.IUniform<number>;
  uWave: THREE.IUniform<number>;
  uSpike: THREE.IUniform<number>;
  uFlow: THREE.IUniform<number>;
  uFission: THREE.IUniform<number>;
  uTerrain: THREE.IUniform<number>;
  uTurbulence: THREE.IUniform<number>;
  uFreeze: THREE.IUniform<number>;
  uMagnet: THREE.IUniform<number>;
  uLoad: THREE.IUniform<number>;
  uAccent: THREE.IUniform<number>;
  uVortex: THREE.IUniform<number>;
  uVoxel: THREE.IUniform<number>;
  uNear: THREE.IUniform<number>;
  uMembrane: THREE.IUniform<number>;
  uSwell: THREE.IUniform<number>;
  uOffering: THREE.IUniform<number>;
  uMagnetCenter: THREE.IUniform<number>;
  uProduct: THREE.IUniform<number>;
  uUIElement: THREE.IUniform<number>;
  uBulge: THREE.IUniform<number>;
  uBulgeY: THREE.IUniform<number>;
  uStrike: THREE.IUniform<THREE.Vector3>;
  uPointer: THREE.IUniform<THREE.Vector2>;
  uPressure: THREE.IUniform<number>;
  uAccentColor: THREE.IUniform<THREE.Color>;
  uSeals: THREE.IUniform<THREE.Vector4>;
  uRadius: THREE.IUniform<number>;
  uHeight: THREE.IUniform<number>;
  uTube: THREE.IUniform<number>;
  uBirth: THREE.IUniform<number>;
  uGlow: THREE.IUniform<number>;
  uVein: THREE.IUniform<number>;
  uGrain: THREE.IUniform<number>;
  uWordmark: THREE.IUniform<number>;
  uWordmarkTex: THREE.IUniform<THREE.Texture>;
}

export function createIchorUniforms(): IchorUniforms {
  const base: Record<string, THREE.IUniform> = {
    uTime: { value: 0 },
    uStrike: { value: new THREE.Vector3(1.0, 0.66, 0.24) },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPressure: { value: 0 },
    uAccentColor: { value: new THREE.Color("#FFC533") },
    uSeals: { value: new THREE.Vector4(0.22, 0.42, 0.62, 0.82) },
    uRadius: { value: 0.34 },
    uHeight: { value: 48 },
    uTube: { value: 0.035 },
    uBirth: { value: 1 },
    uGlow: { value: 0 },
    uVein: { value: 0 },
    uGrain: { value: 0 },
    uWordmark: { value: 0 },
    uWordmarkTex: { value: new THREE.Texture() },
  };
  for (const key of MORPH_KEYS) {
    base[UNIFORM_OF[key]] = { value: NEUTRAL_MORPHS[key] };
  }
  return base as IchorUniforms;
}

export function spring(
  current: number,
  velocity: number,
  target: number,
  dt: number,
  stiffness = 95,
  damping = 15,
): { value: number; velocity: number } {
  const accel = (target - current) * stiffness - velocity * damping;
  const v = velocity + accel * dt;
  return { value: current + v * dt, velocity: v };
}

// ---------------------------------------------------------------------------
// GLSL
// ---------------------------------------------------------------------------

// Simplex noise (Stefan Gustavson), fbm and ridged, from the mercury engine.
const NOISE = /* glsl */ `
vec3 ichorMod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 ichorMod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 ichorPermute(vec4 x) { return ichorMod289(((x * 34.0) + 1.0) * x); }
vec4 ichorTaylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = ichorMod289(i);
  vec4 p = ichorPermute(ichorPermute(ichorPermute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = ichorTaylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float ichorFbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += snoise(p) * amp;
    p *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

float ichorRidged(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    sum += (1.0 - abs(snoise(p))) * amp;
    p *= 2.13;
    amp *= 0.5;
  }
  return sum - 0.75;
}
`;

const POOL_FIELD = /* glsl */ `
const vec3 ICHOR_NODE_A = vec3( 0.86, 0.16,  0.86);
const vec3 ICHOR_NODE_B = vec3(-0.86, 0.16,  0.86);
const vec3 ICHOR_NODE_C = vec3( 0.86, 0.16, -0.86);
const vec3 ICHOR_NODE_D = vec3(-0.86, 0.16, -0.86);

float poolField(vec3 dir) {
  vec3 nodes[4];
  nodes[0] = normalize(ICHOR_NODE_A);
  nodes[1] = normalize(ICHOR_NODE_B);
  nodes[2] = normalize(ICHOR_NODE_C);
  nodes[3] = normalize(ICHOR_NODE_D);
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    float bias = (i < 2) ? uLoad : (1.0 - uLoad);
    float mass = 0.55 + bias * 0.85;
    float d = 1.0 - dot(dir, nodes[i]);
    sum += mass * exp(-d * d * 7.5);
  }
  return sum;
}
`;

// The shared file-scope declarations, injected into <common> of the vertex
// shader before any shape function.
const VERT_SCOPE = /* glsl */ `
uniform float uTime, uWave, uSpike, uFlow, uFission, uTerrain, uTurbulence,
             uFreeze, uMagnet, uLoad, uVortex, uVoxel, uSwell, uNear,
             uMembrane, uOffering, uMagnetCenter, uRadius, uHeight, uTube, uBirth,
             uProduct, uUIElement, uBulge, uBulgeY;
uniform vec3 uStrike;
uniform vec2 uPointer;
uniform float uPressure;
uniform vec4 uSeals;
uniform float uWordmark;
uniform sampler2D uWordmarkTex;
varying float vHeight;
varying float vStress;
varying vec3 vDir;
varying vec3 vLocalPos;
vec3 mShapePos;
float gDisp;
`;

// The original mercury sphere, plus the new vortex and voxel morphs and the
// engraved filigree terrain collapse.
const M_SHAPE_SPHERE = /* glsl */ `
vec3 mShapeSphere(vec3 dir) {
  float t = uTime;
  vec3 flowP = dir * 1.7 + vec3(0.0, t * uFlow * 0.5, t * uFlow * 0.22);
  float wave = ichorFbm(flowP) * uWave;
  float spikes = ichorRidged(dir * 2.3 + vec3(t * uFlow * 0.3)) * uSpike;

  float strikeDist = distance(dir, normalize(uStrike + vec3(0.0001)));
  float strikeFall = exp(-strikeDist * strikeDist * 5.0);
  float turb = uTurbulence * strikeFall * (0.55 + 0.45 * sin(t * 6.0 - strikeDist * 9.0)) * 0.7;
  turb += uTurbulence * ichorFbm(dir * 3.4 + t * 1.1) * 0.16;

  vec3 pDir = normalize(vec3(uPointer.x, uPointer.y, 0.85));
  float pull = pow(max(dot(dir, pDir), 0.0), 6.0) * (0.1 + uPressure * 0.26);

  float h = wave + spikes + turb + pull;
  gDisp = h;

  vec3 sphere = dir * (1.15 + h);

  // Terrain lens: collapse into an engraved gold relief, filigree stepped so
  // the relief reads as hand cut rather than poured.
  vec3 disc = vec3(dir.x, 0.0, dir.z) * 1.6;
  float relief = ichorFbm(vec3(dir.x, 0.0, dir.z) * 2.1 + vec3(0.0, t * 0.07, 0.0));
  float bands = floor(relief * 9.0) / 9.0;
  relief = mix(relief, bands, 0.65);
  disc.y = relief * 0.3 + turb * 0.9 + h * 0.1 + dir.y * 0.06;
  vec3 pos = mix(sphere, disc, uTerrain);

  // Allocator lens: fission into four pool nodes.
  vec3 pool = dir * (0.42 + poolField(dir) * 0.72 + h * 0.35);
  pos = mix(pos, pool, uFission);

  // Matcher lens: crystallise into a rigid faceted diamond.
  vec3 oct = dir / max(abs(dir.x) + abs(dir.y) + abs(dir.z), 0.0001) * 1.5;
  oct.y *= 1.3;
  pos = mix(pos, oct, uFreeze);

  // Singularity: magnetic compression to an infinitely dense point.
  pos *= (1.0 - uMagnet * 0.985);
  pos += dir * sin(uMagnet * 3.14159) * 0.05;

  // Vortex: the offering churn, a shear around the vertical axis.
  float vtw = uVortex * 3.0 + t * uVortex * 1.5;
  mat2 rot = mat2(cos(vtw), -sin(vtw), sin(vtw), cos(vtw));
  pos.xz = rot * pos.xz;

  // Voxel: fracture the body into a golden lattice.
  vec3 grid = vec3(7.0);
  vec3 q = floor(pos * grid + 0.5) / grid;
  pos = mix(pos, q, uVoxel);

  // Wordmark: the sphere elongates and flattens into the engraved plate. The
  // mask uv is the sphere direction, so each vertex carries the letter value of
  // the plate position it settles on; the letters press in as the flatten runs,
  // so they never smear across the still-round body mid-morph.
  float wmS = smoothstep(0.0, 0.12, uWordmark);
  float aM = 0.0;
  if (wmS > 0.001) {
    vec2 muv = dir.xy * 0.5 + 0.5;
    aM = texture2D(uWordmarkTex, muv).a;
  }
  aM *= smoothstep(0.3, 0.85, uWordmark);
  vec3 slab = vec3(
    dir.x * 2.45 * (1.0 + h * 0.03),
    dir.y * 0.575 * (1.0 + h * 0.03),
    dir.z * 0.35 + h * 0.04
  );
  slab.z -= aM * 0.24 * wmS;
  slab.z += (0.03 - 0.03 * aM) * wmS;
  pos = mix(pos, slab, smoothstep(0.0, 0.7, uWordmark));

  // Product: the mass swells and stretches into an object silhouette.
  vec3 prodPos = vec3(
    dir.x * (1.0 + uProduct * 0.8),
    dir.y * (1.0 - uProduct * 0.3) - uProduct * 0.2,
    dir.z * (1.0 + uProduct * 1.45)
  ) * (1.0 + uProduct * 0.35);
  pos = mix(pos, prodPos, uProduct);

  // Interface: flatten into a golden plate the UI panel settles on.
  vec3 panel = vec3(dir.x * 1.4, dir.y * 0.13 + h * 0.32, dir.z * 1.4);
  pos = mix(pos, panel, clamp(uUIElement, 0.0, 1.0));

  return pos;
}
`;

// The vein: a cylinder whose noise lattice advects against the scroll, with
// engine-gate swell, the summit spiral and all four engine morphs.
const M_SHAPE_CYLINDER = /* glsl */ `
vec3 mShapeCyl(vec2 mUv) {
  float ang = mUv.x * 6.28318;
  float u = mUv.y;
  float t = uTime;

  // birth: the column is poured upward out of the coalescence, starting high
  // enough that the forming gold is in frame from the first moment
  float born = smoothstep(0.0, 0.1, uBirth);
  float top = mix(0.42, 1.2, born);

  // counter-flow: the lattice slides downward in u as flow rises, so the
  // visible crests read as climbing against the travel direction
  vec3 flowP = vec3(cos(ang) * 1.6 + sin(u * 3.0) * 0.18, u * 3.4 - t * uFlow * 0.55, sin(ang) * 1.6);
  float wave = ichorFbm(flowP) * uWave;
  float spikes = ichorRidged(vec3(cos(ang * 2.3 + t * uFlow * 0.18) * 1.5, u * 7.0 - t * uFlow * 0.38, sin(ang * 2.3) * 1.5)) * uSpike;

  // engine gates swell the column into reservoirs
  float swell = 0.0;
  swell += exp(-pow((u - uSeals.x) * 16.0, 2.0)) * uSwell;
  swell += exp(-pow((u - uSeals.y) * 16.0, 2.0)) * uSwell;
  swell += exp(-pow((u - uSeals.z) * 16.0, 2.0)) * uSwell;
  swell += exp(-pow((u - uSeals.w) * 16.0, 2.0)) * uSwell;

  // strike turbulence, local detonation decaying across the surface
  vec3 sDir = normalize(vec3(cos(ang), (u - 0.5) * 2.0, sin(ang)));
  float strikeDist = distance(sDir, normalize(uStrike + vec3(0.0001)));
  float strikeFall = exp(-strikeDist * strikeDist * 5.0);
  float turb = uTurbulence * strikeFall * (0.55 + 0.45 * sin(t * 6.0 - strikeDist * 9.0)) * 0.7;
  turb += uTurbulence * ichorFbm(vec3(cos(ang) * 1.4, u * 4.0, sin(ang) * 1.4) + t * 1.1) * 0.16;

  // pointer magnetism
  vec3 pDir = normalize(vec3(uPointer.x, uPointer.y, 0.85));
  float pull = pow(max(dot(sDir, pDir), 0.0), 6.0) * (0.06 + uPressure * 0.2);

  float h = wave + spikes + swell + turb + pull;
  gDisp = h;

  vec3 pos = vec3(cos(ang) * uRadius * (1.0 + h * 0.9), (u - 0.5) * uHeight, sin(ang) * uRadius * (1.0 + h * 0.9));

  // REVEAL BULGE: the vein swells at the reveal height where the product mass
  // or the UI panels bloom out of the body
  float rbulge = exp(-pow((u - uBulgeY) * 9.0, 2.0)) * uBulge;
  pos.xz *= 1.0 + rbulge * 0.85;
  pos.y += rbulge * 0.05;

  // VORTEX: the summit spiral, twist plus inward collapse toward the apex
  float vr = uVortex * smoothstep(0.55, 1.0, u);
  float vtw = uVortex * (2.0 + u * 4.0) + t * uVortex * 1.4;
  mat2 vrot = mat2(cos(vtw), -sin(vtw), sin(vtw), cos(vtw));
  pos.xz = vrot * pos.xz;
  pos.xz *= mix(1.0, 0.14, vr);
  pos.y = mix(pos.y, uHeight * 0.5, vr * 0.3);

  // FISSION: split into four vertical lobes
  vec3 lobes[4];
  lobes[0] = vec3( 0.5, 0.0,  0.5);
  lobes[1] = vec3(-0.5, 0.0,  0.5);
  lobes[2] = vec3( 0.5, 0.0, -0.5);
  lobes[3] = vec3(-0.5, 0.0, -0.5);
  float fsum = 0.0;
  vec3 c = vec3(pos.x, 0.0, pos.z);
  for (int i = 0; i < 4; i++) {
    float bias = (i < 2) ? uLoad : (1.0 - uLoad);
    float mass = 0.5 + bias * 0.8;
    float d = length(c - lobes[i] * 1.1);
    fsum += mass * exp(-d * d * 3.0);
  }
  vec3 fissionP = vec3(cos(ang) * uRadius, (u - 0.5) * uHeight, sin(ang) * uRadius) * (0.4 + fsum * 1.1);
  pos = mix(pos, fissionP, uFission);

  // FREEZE: faceted column, angle and height snapped to a grid
  float facets = 8.0;
  float angQ = (floor(ang * facets / 6.28318) + 0.5) / facets * 6.28318;
  float uQ = (floor(u * 6.0) + 0.5) / 6.0;
  vec3 frozen = vec3(cos(angQ) * uRadius * (1.0 + h * 0.9) * 1.2, (uQ - 0.5) * uHeight, sin(angQ) * uRadius * (1.0 + h * 0.9) * 1.2);
  pos = mix(pos, frozen, uFreeze);

  // MAGNET: collapse toward a point at the chosen seal
  vec3 apex = vec3(0.0, (uMagnetCenter - 0.5) * uHeight, 0.0);
  pos = mix(pos, apex, uMagnet);
  pos *= 1.0 - uMagnet * 0.7;

  // VOXEL: fracture the column into a golden lattice
  vec3 grid = vec3(8.0, 12.0, 8.0);
  vec3 q = floor(pos * grid + 0.5) / grid;
  pos = mix(pos, q, uVoxel);

  // birth collapse: the column stands below the pour front and the unborn
  // mass above it sits collapsed in the base pile, so the pour reads as the
  // column growing upward out of the coalescence. The smoothstep edges are
  // ordered low to high: reversed edges are undefined per the GLSL spec and
  // evaluate to a full collapse on some drivers, which is why the vein once
  // read as a single blob at the base instead of a standing column.
  pos.y = mix(pos.y, -uHeight * 0.5, smoothstep(top - 0.02, top, u));

  return pos;
}
`;

// The pool / membrane / summit offering: a flat disc of liquid gold, heated by
// proximity, stretched into a membrane during pierce, and swirled by the
// offering vortex.
const M_SHAPE_DISC = /* glsl */ `
vec3 mShapeDisc(vec2 mUv) {
  vec2 p = mUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  float t = uTime;

  float heat = uNear * 0.5 + uOffering * 0.4;
  float wave = ichorFbm(vec3(p * 2.2, t * 0.32)) * uWave * (1.0 + heat);
  float spikes = ichorRidged(vec3(p * 3.0, t * 0.4)) * uSpike * 0.35 * (1.0 + heat);
  float h = wave + spikes;
  gDisp = h;

  // vortex swirl around the center
  float vang = a + uVortex * (2.0 + r * 6.0 + t * 1.3);
  vec2 q = vec2(cos(vang), sin(vang)) * r;

  vec3 pos = vec3(q.x * uRadius * (1.0 + h * 0.25), h * uRadius * 0.5, q.y * uRadius * (1.0 + h * 0.25));

  // membrane: the pool is dragged toward the viewer and widens before the
  // engine resolves, so the pierce is one physical stretch
  pos.z += uMembrane * (0.35 + (1.0 - r)) * uRadius * (0.35 + h);
  pos.xy *= 1.0 + uMembrane * 0.45;

  // offering: the pool contracts toward the core as intention is taken
  pos.xy *= 1.0 - uOffering * 0.35;
  pos.z += uOffering * uRadius * 0.3;

  // voxel fracture
  vec3 grid = vec3(10.0);
  vec3 qv = floor(pos * grid + 0.5) / grid;
  pos = mix(pos, qv, uVoxel);

  return pos;
}
`;

// The seal ring: a thin torus of the same liquid gold.
const M_SHAPE_TORUS = /* glsl */ `
vec3 mShapeTorus(vec2 mUv) {
  float a = mUv.x * 6.28318;
  float b = mUv.y * 6.28318;
  float t = uTime;
  float heat = uNear * 0.6 + uOffering * 0.4;
  float wave = ichorFbm(vec3(mUv.x * 9.0, mUv.y * 3.0, t * 0.25)) * uWave;
  float spikes = ichorRidged(vec3(mUv.x * 11.0, mUv.y * 4.0, t * 0.3)) * uSpike * 0.4;
  float h = (wave + spikes) * (1.0 + heat);
  gDisp = h;
  vec3 center = vec3(cos(a) * uRadius, 0.0, sin(a) * uRadius);
  vec3 dir = vec3(cos(a) * cos(b), sin(b), sin(a) * cos(b));
  return center + dir * (uTube + h * 0.45);
}
`;

// The interface panel: a flat sheet of liquid gold whose SDF displacement
// carves a button, a card, an input field or a toggle switch. The panel
// ripples and glows where the cursor rests.
const M_SHAPE_PLANE = /* glsl */ `
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 mShapePlane(vec2 mUv) {
  vec2 p = mUv * 2.0 - 1.0;   // -1..1 in the panel's own aspect
  float t = uTime;

  float wave = ichorFbm(vec3(p * 2.6, t * 0.28)) * uWave * 0.045;
  float spikes = ichorRidged(vec3(p * 3.4, t * 0.4)) * uSpike * 0.03;

  // the SDF body of the chosen element (uUIElement 0..3)
  float sd = 1e3;
  if (uUIElement < 0.5) {
    // button: rounded pill with a pressed inner disc
    sd = sdRoundBox(p, vec2(0.52, 0.23), 0.23);
    sd = max(sd, -sdRoundBox(p, vec2(0.34, 0.11), 0.11) - 0.045);
  } else if (uUIElement < 1.5) {
    // card: rounded rect with two line slots
    sd = sdRoundBox(p, vec2(0.66, 0.44), 0.09);
    float line1 = sdRoundBox(p - vec2(0.0, 0.13), vec2(0.4, 0.05), 0.05);
    float line2 = sdRoundBox(p - vec2(-0.1, -0.17), vec2(0.54, 0.05), 0.05);
    sd = min(sd, max(line1, -0.06));
    sd = min(sd, max(line2, -0.06));
  } else if (uUIElement < 2.5) {
    // input: rounded rect with a baseline and a blinking caret
    sd = sdRoundBox(p, vec2(0.66, 0.17), 0.1);
    float base = abs(p.y + 0.02) - 0.011;
    float caret = sdRoundBox(p - vec2(-0.42 + sin(t * 3.2) * 0.08, 0.0), vec2(0.011, 0.11), 0.011);
    sd = max(sd, -base);
    sd = min(sd, caret);
  } else {
    // toggle: pill with a knob that slides across
    sd = sdRoundBox(p, vec2(0.54, 0.17), 0.17);
    float knob = sdRoundBox(p - vec2(0.26 + 0.15 * sin(t * 1.6), 0.0), vec2(0.13, 0.13), 0.13);
    sd = max(sd, -knob);
  }

  float body = max(0.0, -sd);
  float h = body * 0.22 + wave + spikes;

  // cursor proximity: the panel ripples where the pointer rests, glowing
  // through the stress channel on hover and more on press
  vec2 cp = p * 0.9 - uPointer * 0.55;
  float d = length(cp);
  float ripple = exp(-d * d * 7.0) * (0.35 + 0.65 * uPressure);
  h += ripple * 0.08 * (0.5 + 0.5 * sin(d * 24.0 - t * 6.5));

  gDisp = h;
  return vec3(p.x * 0.7, p.y * 0.4, h);
}
`;

// Any closed solid geometry: product silhouettes, seals, the raw body. The base
// keeps its own vertex positions (never normalized away), so the shape holds,
// and the same liquid lattice wobbles the surface along the vertex direction.
const M_SHAPE_SOLID = /* glsl */ `
vec3 mShapeSolid(vec3 p) {
  float t = uTime;
  vec3 flowP = p * 1.25 + vec3(0.0, t * uFlow * 0.5, t * uFlow * 0.22);
  float wave = ichorFbm(flowP) * uWave;
  float spikes = ichorRidged(p * 1.7 + vec3(t * uFlow * 0.3)) * uSpike;

  vec3 sDir = normalize(p + vec3(0.0001));
  float strikeDist = distance(sDir, normalize(uStrike + vec3(0.0001)));
  float strikeFall = exp(-strikeDist * strikeDist * 5.0);
  float turb = uTurbulence * strikeFall * (0.55 + 0.45 * sin(t * 6.0 - strikeDist * 9.0)) * 0.7;
  turb += uTurbulence * ichorFbm(p * 1.8 + t * 1.1) * 0.16;

  vec3 pDir = normalize(vec3(uPointer.x, uPointer.y, 0.85));
  float pull = pow(max(dot(sDir, pDir), 0.0), 6.0) * (0.06 + uPressure * 0.2);

  float h = wave + spikes + turb + pull;
  gDisp = h;
  // scale along the vertex direction: the silhouette holds, the surface ripples
  return p * (1.0 + h * 0.12);
}
`;

const SHAPE: Record<IchorDomain, string> = {
  sphere: VERT_SCOPE + NOISE + POOL_FIELD + M_SHAPE_SPHERE,
  cylinder: VERT_SCOPE + NOISE + M_SHAPE_CYLINDER,
  disc: VERT_SCOPE + NOISE + M_SHAPE_DISC,
  torus: VERT_SCOPE + NOISE + M_SHAPE_TORUS,
  plane: VERT_SCOPE + NOISE + M_SHAPE_PLANE,
  solid: VERT_SCOPE + NOISE + M_SHAPE_SOLID,
};

// Normal blocks replace <beginnormal_vertex>. Each samples the shape at two
// tangent neighbours so the mirror reflections stay crisp enough to read as
// polished metal, and derives the stress from the displacement gradient.
const NORMAL: Record<IchorDomain, string> = {
  sphere: /* glsl */ `
    vec3 mDir = normalize(position);
    mShapePos = mShapeSphere(mDir);
    vec3 mT1 = normalize(abs(mDir.y) < 0.98 ? cross(mDir, vec3(0.0, 1.0, 0.0)) : vec3(1.0, 0.0, 0.0));
    vec3 mT2 = normalize(cross(mDir, mT1));
    float mE = 0.014;
    vec3 mA = mShapeSphere(normalize(mDir + mT1 * mE));
    vec3 mB = mShapeSphere(normalize(mDir + mT2 * mE));
    vec3 objectNormal = normalize(cross(mA - mShapePos, mB - mShapePos));
    if (dot(objectNormal, mDir) < 0.0) objectNormal = -objectNormal;
    vHeight = gDisp;
    vStress = clamp(abs(vHeight) * 2.4 + uTurbulence * 0.5 + length(mA - mB) * 6.0, 0.0, 1.0);
    vDir = mDir;
  `,
  cylinder: /* glsl */ `
    vec2 mUv = uv;
    mShapePos = mShapeCyl(mUv);
    vec2 mE = vec2(0.004, 0.0016);
    vec3 pA = mShapeCyl(mUv + vec2(mE.x, 0.0));
    vec3 pB = mShapeCyl(mUv + vec2(0.0, mE.y));
    vec3 objectNormal = normalize(cross(pA - mShapePos, pB - mShapePos));
    if (dot(objectNormal, position) < 0.0) objectNormal = -objectNormal;
    vHeight = gDisp;
    vStress = clamp(abs(vHeight) * 2.2 + uTurbulence * 0.5 + length(pA - pB) * 30.0, 0.0, 1.0);
    vDir = normalize(position);
  `,
  disc: /* glsl */ `
    vec2 mUv = uv;
    mShapePos = mShapeDisc(mUv);
    vec2 mE = vec2(0.006, 0.006);
    vec3 pA = mShapeDisc(mUv + vec2(mE.x, 0.0));
    vec3 pB = mShapeDisc(mUv + vec2(0.0, mE.y));
    vec3 objectNormal = normalize(cross(pA - mShapePos, pB - mShapePos));
    if (dot(objectNormal, vec3(0.0, 0.0, 1.0)) < 0.0) objectNormal = -objectNormal;
    vHeight = gDisp;
    vStress = clamp(abs(vHeight) * 2.0 + uTurbulence * 0.5 + length(pA - pB) * 40.0, 0.0, 1.0);
    vDir = vec3(0.0, 0.0, 1.0);
  `,
  torus: /* glsl */ `
    vec2 mUv = uv;
    mShapePos = mShapeTorus(mUv);
    vec2 mE = vec2(0.006, 0.004);
    vec3 pA = mShapeTorus(mUv + vec2(mE.x, 0.0));
    vec3 pB = mShapeTorus(mUv + vec2(0.0, mE.y));
    vec3 objectNormal = normalize(cross(pA - mShapePos, pB - mShapePos));
    if (dot(objectNormal, position) < 0.0) objectNormal = -objectNormal;
    vHeight = gDisp;
    vStress = clamp(abs(vHeight) * 2.2 + uTurbulence * 0.5 + length(pA - pB) * 50.0, 0.0, 1.0);
    vDir = normalize(position);
  `,
  plane: /* glsl */ `
    vec2 mUv = uv;
    mShapePos = mShapePlane(mUv);
    vec2 mE = vec2(0.004, 0.004);
    vec3 pA = mShapePlane(mUv + vec2(mE.x, 0.0));
    vec3 pB = mShapePlane(mUv + vec2(0.0, mE.y));
    vec3 objectNormal = normalize(cross(pA - mShapePos, pB - mShapePos));
    if (dot(objectNormal, vec3(0.0, 0.0, 1.0)) < 0.0) objectNormal = -objectNormal;
    vHeight = gDisp;
    vStress = clamp(abs(vHeight) * 2.0 + uTurbulence * 0.5 + length(pA - pB) * 40.0, 0.0, 1.0);
    vDir = vec3(0.0, 0.0, 1.0);
  `,
  solid: /* glsl */ `
    vec3 p = position;
    mShapePos = mShapeSolid(p);
    // tangents lie in the surface plane, built from the geometry normal so a
    // vertex on the y axis or at the origin never degenerates
    vec3 nAttr = normalize(normal);
    vec3 mT1 = normalize(abs(nAttr.y) < 0.98 ? cross(nAttr, vec3(0.0, 1.0, 0.0)) : vec3(1.0, 0.0, 0.0));
    vec3 mT2 = normalize(cross(nAttr, mT1));
    float mE = 0.02;
    vec3 pA = mShapeSolid(p + mT1 * mE);
    vec3 pB = mShapeSolid(p + mT2 * mE);
    vec3 objectNormal = normalize(cross(pA - mShapePos, pB - mShapePos));
    // agree with the geometry's own outward normal so inner faces stay inward
    if (dot(objectNormal, nAttr) < 0.0) objectNormal = -objectNormal;
    vHeight = gDisp;
    vStress = clamp(abs(vHeight) * 2.2 + uTurbulence * 0.5 + length(pA - pB) * 6.0, 0.0, 1.0);
    vDir = normalize(p + vec3(0.0001));
  `,
};

// The fragment head: the analytic gold studio probe plus the shared varyings.
const FRAG_SCOPE = /* glsl */ `
uniform float uTime;
uniform float uAccent;
uniform float uBirth;
uniform float uGlow;
uniform float uVein;
uniform float uGrain;
uniform float uWordmark;
uniform sampler2D uWordmarkTex;
uniform vec3 uAccentColor;
uniform vec2 uPointer;
uniform float uPressure;
varying float vHeight;
varying float vStress;
varying vec3 vDir;
varying vec3 vLocalPos;

vec3 studioProbe(vec3 r) {
  float y = clamp(r.y, -1.0, 1.0);
  // The small bodies (the sphere, the pools, the forge) reflect the upper
  // hemisphere, so a broad bright base would flood them into flat gold. Their
  // floor stays near-void with brightness only in narrow bands, so a polished
  // body reads as a bright streak over dark mirror.
  vec3 col = mix(vec3(0.002, 0.0015, 0.0006), vec3(0.028, 0.018, 0.007), smoothstep(0.4, 1.0, y));
  // the vein alone lifts its floor to a luminous amber so the whole column
  // reads as liquid gold, not a dark thread with a single glint. The lift is
  // deliberately blue-rich so the gold albedo tint (0.95, 0.65, 0.28) lands it
  // as deep amber after the tint, and the gradient keeps the crest from
  // flattening to yellow. The small bodies keep the dark mirror.
  col = mix(
    col,
    vec3(0.44, 0.27, 0.1) + vec3(0.03, 0.017, 0.007) * smoothstep(0.1, 0.9, y),
    uVein
  );

  // the overhead softbox, a wide soft-edged source high up: the vein reflects
  // this as a smooth brightness gradient down its body, not a hard stripe
  // (dimmed for the vein so its lifted floor does not wash the crest to white)
  float box = exp(-pow((y - 0.92) / 0.14, 2.0)) * smoothstep(0.95, 0.25, abs(r.x));
  col += vec3(1.0, 0.92, 0.7) * box * 0.3 * (1.0 - uVein * 0.8);

  // vertical instrument-cyan strip speculars at the mirror edges
  float stripL = smoothstep(0.62, 0.99, -r.x) * smoothstep(-0.85, 0.55, y);
  float stripR = smoothstep(0.80, 0.995, r.x) * smoothstep(-0.9, 0.4, y);
  col += vec3(0.5, 0.85, 0.95) * stripL * 0.6;
  col += vec3(0.42, 0.75, 0.9) * stripR * 0.4;

  // ember kicker low right
  float kick = pow(max(dot(r, normalize(vec3(0.75, -0.42, 0.5))), 0.0), 14.0);
  col += vec3(1.0, 0.5, 0.15) * kick * 0.65;

  // horizon seam
  col += vec3(0.6, 0.4, 0.2) * exp(-y * y * 90.0) * 0.2;
  return col;
}
`;

// Inlined at <dithering_fragment>, inside main, after three.js has declared the
// vNormal / vViewPosition varyings.
const FRAG_TAIL = /* glsl */ `
  vec3 mN = normalize(vNormal);
  vec3 mV = normalize(vViewPosition);
  vec3 mR = reflect(-mV, mN);
  float fres = pow(1.0 - clamp(dot(mN, mV), 0.0, 1.0), 3.0);

  // the birth runs amber, not white: every added term is dimmed until the
  // vein is formed (uBirth 0 -> 1), then the gold comes up to full strength
  // the floor stays high so the forming column never reads as a dark thread
  float brt = mix(0.85, 1.0, uBirth);

  // mirror reflection of the analytic studio, tinted by the gold albedo
  vec3 mirror = studioProbe(mR) * vec3(0.9, 0.55, 0.22);
  mirror *= 0.92 + 0.35 * fres;
  gl_FragColor.rgb += mirror * brt;

  // the birth grain: while the body is still assembling (uGrain > 0) the
  // surface carries the dust it gathered as bright motes, fixed to the surface
  // so they read as material being laid down, resolving into the smooth gold
  // as the body forms
  float gseed = dot(vDir.xz * 31.7 + vDir.y * 7.3, vec2(12.9898, 78.233)) + vHeight * 17.0;
  float gsp = fract(sin(gseed) * 43758.5453);
  gl_FragColor.rgb += (smoothstep(0.5, 0.95, gsp) * 0.85 - 0.05) * uGrain * brt;

  // self-glow: emissive gold invitations (the choice discs) read even where
  // the mirror looks into the dark side of the studio
  gl_FragColor.rgb += uAccentColor * uGlow * 1.1 * brt;

  // engraved filigree: ember fills carved relief, but a smooth resting body has
  // vHeight ~ 0 everywhere, so a full-strength term floods the whole surface
  // into flat bright gold. The mirror must be the hero; the ember is a whisper
  // that reads only where the surface is actually engraved.
  float etch = exp(-pow(vHeight * 9.0, 2.0)) * (0.4 + uAccent) * (0.7 + vStress * 0.8);
  gl_FragColor.rgb += vec3(1.0, 0.48, 0.1) * etch * 0.06 * brt;

  // stress heat: only the most loaded surface burns through the gold, faintly
  gl_FragColor.rgb += uAccentColor * fres * vStress * uAccent * 0.1 * brt;
  gl_FragColor.rgb += vec3(1.0, 0.7, 0.35) * pow(vStress, 3.0) * uAccent * 0.05 * brt;

  // cursor-proximity ripple heat: the interface plates answer the pointer with
  // a soft local glow where the liquid surface dimples under the cursor. The
  // vein keeps uVein at 1 and its tall local frame never enters the ripple
  // radius, so the gate is the plate's own uVein.
  float rC = length(vLocalPos.xy * 0.9 - uPointer * 0.55);
  float rGlow = exp(-rC * rC * 7.0) * (0.35 + 0.65 * uPressure);
  gl_FragColor.rgb += uAccentColor * rGlow * uVein * step(uVein, 0.8) * 2.4;

  // wordmark: the flattened plate's carved letters burn ember from within, the
  // carved rims catch, and the face-on plate reads solid gold, not a dark
  // mirror. Gated by uWordmark so no other body ever sees it.
  float wmF = uWordmark;
  if (wmF > 0.001) {
    vec2 muv = vDir.xy * 0.5 + 0.5;
    float aC = texture2D(uWordmarkTex, muv).a;
    float ember = smoothstep(0.08, 0.42, aC);
    // the carved letter bodies drop toward the void so the plate reads engraved
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.025, 0.016, 0.008), ember * 0.82 * wmF);
    // and burn ember from within the cuts
    gl_FragColor.rgb += vec3(1.0, 0.5, 0.12) * ember * 0.55 * wmF;
    gl_FragColor.rgb += vec3(1.0, 0.82, 0.45) * ember * 0.2 * (0.7 + 0.3 * sin(uTime * 1.4)) * wmF;
    // the carved rims catch a bright edge against the plate
    float rim = smoothstep(0.18, 0.55, aC) * (1.0 - smoothstep(0.85, 1.0, aC));
    gl_FragColor.rgb += vec3(1.0, 0.62, 0.2) * rim * 0.7 * wmF;
  }
`;

/** the physical gold studio strength the substance reflects; a body may scale
 *  this per frame (envScale) so the birth runs amber without touching the rest.
 *  The analytic probe is the hero; the physical studio is a whisper. At 1.0
 *  the studio doubled the probe on every lit surface and ACES pushed the
 *  whole column to near-white, so it stays well under unity. */
export const ICHOR_ENV = 0.18;

function shaderKey(source: string): string {
  let h = 2166136261;
  for (let i = 0; i < source.length; i++) {
    h ^= source.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

export function createIchorMaterial(domain: IchorDomain, uniforms: IchorUniforms) {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#8a5a1c"),
    metalness: 1,
    roughness: 0.16,
    clearcoat: 1,
    // 0.14 keeps the polished mirror streak but spreads the clearcoat specular
    // enough that no punctual light spike can clip a churning body to white
    clearcoatRoughness: 0.14,
    envMapIntensity: ICHOR_ENV,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${SHAPE[domain]}`)
      .replace("#include <beginnormal_vertex>", NORMAL[domain])
      .replace("#include <begin_vertex>", "vec3 transformed = mShapePos;\nvLocalPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_SCOPE}`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>\n${FRAG_TAIL}`);
  };
  const sourceKey = shaderKey(`${SHAPE[domain]}${NORMAL[domain]}${FRAG_SCOPE}${FRAG_TAIL}`);
  material.customProgramCacheKey = () => `ichor-${domain}-${sourceKey}`;

  return material;
}
