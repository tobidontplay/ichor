import * as THREE from "three";

/**
 * Mercury shading + displacement, adapted to the Ichor morph: the liquid pool
 * cools and hardens into a solid engraved gold artifact. The whole surface is
 * a pure function of a unit direction, `mShape(dir)`, which lets us derive
 * analytic-ish normals by sampling two tangent neighbours so the reflections
 * stay crisp enough to read as polished metal.
 */
const SHAPE_GLSL = /* glsl */ `
uniform float uTime;
uniform float uWave;
uniform float uSpike;
uniform float uFlow;
uniform float uFission;
uniform float uTerrain;
uniform float uTurbulence;
uniform float uFreeze;
uniform float uMagnet;
uniform float uLoad;
uniform vec3  uStrike;
uniform vec2  uPointer;
uniform float uPressure;

varying float vHeight;
varying float vStress;
varying vec3  vDir;

vec3 mShapePos;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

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
  i = mod289(i);
  vec4 p = permute(permute(permute(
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
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += snoise(p) * amp;
    p *= 2.02;
    amp *= 0.5;
  }
  return sum;
}

float ridged(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    sum += (1.0 - abs(snoise(p))) * amp;
    p *= 2.13;
    amp *= 0.5;
  }
  return sum - 0.75;
}

const vec3 NODE_A = vec3( 0.86, 0.16,  0.86);
const vec3 NODE_B = vec3(-0.86, 0.16,  0.86);
const vec3 NODE_C = vec3( 0.86, 0.16, -0.86);
const vec3 NODE_D = vec3(-0.86, 0.16, -0.86);

/**
 * Metaball radius field for the four pool nodes. Smooth lobes joined by thin
 * necks, so mass visibly travels between pools instead of tearing the mesh.
 */
float poolField(vec3 dir) {
  vec3 nodes[4];
  nodes[0] = normalize(NODE_A);
  nodes[1] = normalize(NODE_B);
  nodes[2] = normalize(NODE_C);
  nodes[3] = normalize(NODE_D);
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    // Traffic slider surges volume between the two opposing pool pairs.
    float bias = (i < 2) ? uLoad : (1.0 - uLoad);
    float mass = 0.55 + bias * 0.85;
    float d = 1.0 - dot(dir, nodes[i]);
    sum += mass * exp(-d * d * 7.5);
  }
  return sum;
}

/** Final object-space position for a unit direction on the base sphere. */
vec3 mShape(vec3 dir) {
  float t = uTime;
  vec3 flowP = dir * 1.7 + vec3(0.0, t * uFlow * 0.5, t * uFlow * 0.22);
  float wave = fbm(flowP) * uWave;
  float spikes = ridged(dir * 2.3 + vec3(t * uFlow * 0.3)) * uSpike;

  // Strike turbulence: a local detonation that decays across the surface.
  float strikeDist = distance(dir, normalize(uStrike + vec3(0.0001)));
  float strikeFall = exp(-strikeDist * strikeDist * 5.0);
  float turb = uTurbulence * strikeFall * (0.55 + 0.45 * sin(t * 6.0 - strikeDist * 9.0)) * 0.7;
  turb += uTurbulence * fbm(dir * 3.4 + t * 1.1) * 0.16;

  // Pointer magnetism: the surface tents toward the cursor under pressure.
  vec3 pDir = normalize(vec3(uPointer.x, uPointer.y, 0.85));
  float pull = pow(max(dot(dir, pDir), 0.0), 6.0) * (0.1 + uPressure * 0.26);

  float h = wave + spikes + turb + pull;

  vec3 sphere = dir * (1.15 + h);

  // Terrain lens: collapse into a chrome relief map.
  vec3 disc = vec3(dir.x, 0.0, dir.z) * 1.6;
  float relief = fbm(vec3(dir.x, 0.0, dir.z) * 2.1 + vec3(0.0, t * 0.07, 0.0));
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

  return pos;
}

`;

const NORMAL_GLSL = /* glsl */ `
  vec3 mDir = normalize(position);
  mShapePos = mShape(mDir);
  vec3 mT1 = normalize(abs(mDir.y) < 0.98 ? cross(mDir, vec3(0.0, 1.0, 0.0)) : vec3(1.0, 0.0, 0.0));
  vec3 mT2 = normalize(cross(mDir, mT1));
  float mE = 0.014;
  vec3 mA = mShape(normalize(mDir + mT1 * mE));
  vec3 mB = mShape(normalize(mDir + mT2 * mE));
  vec3 objectNormal = normalize(cross(mA - mShapePos, mB - mShapePos));
  if (dot(objectNormal, mDir) < 0.0) objectNormal = -objectNormal;
  vHeight = length(mShapePos) - 1.0;
  vStress = clamp(abs(vHeight) * 2.4 + uTurbulence * 0.5, 0.0, 1.0);
  vDir = mDir;
  #ifdef USE_TANGENT
    vec3 objectTangent = vec3( tangent.xyz );
  #endif
`;

const FRAG_HEAD = /* glsl */ `
uniform float uAccent;
uniform vec3  uAccentColor;
varying float vHeight;
varying float vStress;
varying vec3  vDir;

/**
 * Analytic studio probe for the engraved gold body: gradient scrim, one
 * overhead softbox, two vertical instrument-cyan strip lights, an ember
 * kicker and a horizon seam. This is what makes the surface read as mirror
 * polished gold even where the environment probe is unavailable.
 */
vec3 studioProbe(vec3 r) {
  float y = clamp(r.y, -1.0, 1.0);
  vec3 col = mix(vec3(0.06, 0.035, 0.01), vec3(0.22, 0.13, 0.05), smoothstep(-0.75, 0.95, y));

  // Overhead softbox.
  float box = smoothstep(0.28, 0.92, y) * smoothstep(0.95, 0.25, abs(r.x));
  col += vec3(1.0, 0.88, 0.66) * box * 1.35;

  // Vertical strip lights: instrument cyan speculars, left and right.
  float stripL = smoothstep(0.62, 0.99, -r.x) * smoothstep(-0.85, 0.55, y);
  float stripR = smoothstep(0.80, 0.995, r.x) * smoothstep(-0.9, 0.4, y);
  col += vec3(0.5, 0.85, 0.95) * stripL * 0.85;
  col += vec3(0.42, 0.75, 0.9) * stripR * 0.55;

  // Ember kicker low right.
  float kick = pow(max(dot(r, normalize(vec3(0.75, -0.42, 0.5))), 0.0), 14.0);
  col += vec3(1.0, 0.5, 0.15) * kick * 0.9;

  // Horizon seam and floor bounce.
  col += vec3(0.6, 0.4, 0.2) * exp(-y * y * 90.0) * 0.35;
  col += vec3(0.12, 0.07, 0.03) * smoothstep(0.0, -0.9, y);
  return col;
}
`;

const FRAG_TAIL = /* glsl */ `
  vec3 mN = normalize(vNormal);
  vec3 mV = normalize(vViewPosition);
  vec3 mR = reflect(-mV, mN);
  float fres = pow(1.0 - clamp(dot(mN, mV), 0.0, 1.0), 3.0);

  // Mirror reflection of the analytic studio, tinted by the gold albedo.
  vec3 mirror = studioProbe(mR) * vec3(0.95, 0.65, 0.28);
  mirror *= 0.92 + 0.35 * fres;
  gl_FragColor.rgb += mirror;

  // Engraved etch: ember glow where the relief cuts deepest, plus a stress
  // tint on loaded surface.
  gl_FragColor.rgb += vec3(1.0, 0.48, 0.1) * exp(-pow(vHeight * 9.0, 2.0)) * 0.5 * (0.4 + uAccent);
  gl_FragColor.rgb += uAccentColor * fres * vStress * uAccent * 0.5;
`;

export interface MercuryUniforms {
  [key: string]: THREE.IUniform;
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
  uStrike: THREE.IUniform<THREE.Vector3>;
  uPointer: THREE.IUniform<THREE.Vector2>;
  uPressure: THREE.IUniform<number>;
  uAccent: THREE.IUniform<number>;
  uAccentColor: THREE.IUniform<THREE.Color>;
}

export function createMercuryUniforms(): MercuryUniforms {
  return {
    uTime: { value: 0 },
    uWave: { value: 0.24 },
    uSpike: { value: 0.18 },
    uFlow: { value: 0.32 },
    uFission: { value: 0 },
    uTerrain: { value: 0 },
    uTurbulence: { value: 0 },
    uFreeze: { value: 0 },
    uMagnet: { value: 0 },
    uLoad: { value: 0.5 },
    uStrike: { value: new THREE.Vector3(1.0, 0.66, 0.24) },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uPressure: { value: 0 },
    uAccent: { value: 0 },
    uAccentColor: { value: new THREE.Color("#FFC533") },
  };
}

export function createMercuryMaterial(uniforms: MercuryUniforms) {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#8a5a1c"),
    metalness: 1,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.5,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${SHAPE_GLSL}`)
      .replace("#include <beginnormal_vertex>", NORMAL_GLSL)
      .replace("#include <begin_vertex>", "vec3 transformed = mShapePos;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAG_HEAD}`)
      .replace("#include <dithering_fragment>", `#include <dithering_fragment>\n${FRAG_TAIL}`);
  };
  material.customProgramCacheKey = () => "mercury-engraved-gold";

  return material;
}
