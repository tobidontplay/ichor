/** Shared GLSL for the ingestion prism. GLSL ES 1.00 (three default). */

export const NOISE_CHUNK = /* glsl */ `
vec3 mod289(vec3 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 mod289(vec4 x){ return x - floor(x * (1.0/289.0)) * 289.0; }
vec4 permute289(vec4 x){ return mod289(((x*34.0)+1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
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
  vec4 p = permute289(permute289(permute289(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy;
  vec4 y = y_ *ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4( x.xy, y.xy );
  vec4 b1 = vec4( x.zw, y.zw );
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

vec3 snoiseVec3(vec3 p){
  return vec3(
    snoise(p),
    snoise(p + vec3(31.416, 7.077, 19.234)),
    snoise(p + vec3(-11.913, 47.201, -3.577))
  );
}

float hash12(vec2 p){
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
`;

const BEAM_CHUNK = /* glsl */ `
vec3 beamTarget(float slot, float beams){
  float n = max(1.0, floor(beams + 0.5));
  float b = mod(floor(slot + 0.5), n);
  float t = (n <= 1.0) ? 0.0 : (b / (n - 1.0) - 0.5);
  return vec3(0.0, t * 1.85, t * 0.34);
}
`;

export const QUAD_VERT = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
`;

/** Velocity integration: turbulent ingest river -> core funnel -> collimated beams. */
export const SIM_VELOCITY = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPos;
uniform sampler2D uVel;
uniform float uTime;
uniform float uDt;
uniform float uLiquid;
uniform float uBeams;
uniform float uContain;
uniform float uCompress;
uniform vec2 uPointer;
${NOISE_CHUNK}
${BEAM_CHUNK}

void main(){
  vec4 P = texture2D(uPos, vUv);
  vec4 V = texture2D(uVel, vUv);
  vec3 pos = P.xyz;
  vec3 vel = V.xyz;
  float slot = V.w;

  // --- INGEST RIVER -------------------------------------------------------
  vec3 force = vec3(0.0);
  float leftness = smoothstep(1.0, -6.0, pos.x);

  vec3 turb = snoiseVec3(pos * 0.42 + vec3(uTime * 0.22, uTime * 0.07, -uTime * 0.11));
  force += turb * (3.6 * leftness + 0.25);

  // vortex about the ingest axis
  force += vec3(0.0, -pos.z, pos.y) * (1.15 * leftness);

  // forward drive, accelerating into the aperture
  force.x += 2.4 + 2.2 * smoothstep(-7.0, -1.0, pos.x);

  // funnel: collapse the river onto the aperture
  float funnel = smoothstep(-4.2, -0.1, pos.x);
  force += vec3(0.0, -pos.y, -pos.z) * (7.0 * funnel * uCompress);

  // magnetic pointer influence on the incoming stream
  vec3 magnetPos = vec3(-3.4, -uPointer.y * 2.4, -uPointer.x * 2.0);
  vec3 toMagnet = magnetPos - pos;
  float md = length(toMagnet) + 0.001;
  force += (toMagnet / md) * (3.4 * leftness / (1.0 + md * md * 0.6));

  // --- CORE SORT + BEAM COLLIMATION --------------------------------------
  float sorted = smoothstep(0.05, 1.1, pos.x);
  vec3 target = beamTarget(slot, uBeams);
  force += vec3(0.0, target.y - pos.y, target.z - pos.z) * (22.0 * sorted);
  force.x += 9.0 * sorted;
  // fine spectral ripple along the beam
  force.y += sin(pos.x * 7.0 + uTime * 3.0 + slot * 2.1) * 0.35 * sorted;

  // --- CONTAINMENT MEMBRANE (LENS 01) ------------------------------------
  float r = length(pos);
  float outside = smoothstep(0.72, 1.15, r);
  vec3 inward = -pos / (r + 0.001);
  force += inward * (outside * 90.0 * uContain);
  force.x -= smoothstep(0.15, 0.8, pos.x) * 55.0 * uContain;
  vel = mix(vel, vel - inward * dot(vel, inward) * 1.9, outside * uContain);
  // internal agitation so the sealed core still breathes
  force += turb * (2.6 * uContain * (1.0 - outside));

  // --- LIQUEFACTION -------------------------------------------------------
  vec3 liquidForce = vec3(-pos.x * 9.0, -13.0, -pos.z * 9.0);
  float basin = smoothstep(-2.6, -3.3, pos.y);
  liquidForce.y += basin * 26.0;
  liquidForce.xz += normalize(vec2(pos.x, pos.z) + vec2(0.0001)) * basin * 16.0;
  liquidForce += turb * 0.6 * (1.0 - basin);
  force = mix(force, liquidForce, uLiquid);

  vel += force * uDt;
  float damp = mix(0.90, 0.965, smoothstep(0.0, 1.0, sorted));
  damp = mix(damp, 0.86, uLiquid);
  vel *= damp;
  vel = clamp(vel, vec3(-26.0), vec3(26.0));

  gl_FragColor = vec4(vel, slot);
}
`;

/** Position integration + respawn. */
export const SIM_POSITION = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPos;
uniform sampler2D uVel;
uniform float uTime;
uniform float uDt;
uniform float uLiquid;
${NOISE_CHUNK}

void main(){
  vec4 P = texture2D(uPos, vUv);
  vec4 V = texture2D(uVel, vUv);
  vec3 pos = P.xyz + V.xyz * uDt;
  float life = P.w - uDt * 0.075;

  bool gone = pos.x > 7.6 || life <= 0.0 || pos.y < -5.4 || length(pos.yz) > 9.0;

  if (gone) {
    vec2 s = vUv + vec2(uTime * 0.311, uTime * 0.177);
    float a = hash12(s);
    float b = hash12(s + 17.13);
    float c = hash12(s + 41.77);
    if (uLiquid > 0.5) {
      float ang = a * 6.28318;
      float rad = sqrt(b) * 0.42;
      pos = vec3(cos(ang) * rad, 1.6 + c * 1.6, sin(ang) * rad);
    } else {
      pos = vec3(-8.4 - a * 2.6, (b - 0.5) * 5.4, (c - 0.5) * 4.2);
    }
    life = 1.0;
  }

  gl_FragColor = vec4(pos, life);
}
`;

export const POINTS_VERT = /* glsl */ `
precision highp float;
attribute vec2 aRef;
attribute float aSeed;
uniform sampler2D uPos;
uniform sampler2D uVel;
uniform float uSize;
uniform float uBeams;
uniform float uLiquid;
uniform float uEmission;
uniform float uTime;
uniform vec3 uViolet;
uniform vec3 uCyan;
uniform vec3 uGold;
varying vec3 vColor;
varying float vAlpha;
${BEAM_CHUNK}

vec3 channelColor(float slot, float beams){
  float n = max(1.0, floor(beams + 0.5));
  float b = mod(floor(slot + 0.5), n);
  if (n <= 1.0) return uCyan;
  if (n < 2.5) return b < 0.5 ? uCyan : uGold;
  if (b < 0.5) return uCyan;
  if (b < 1.5) return uGold;
  return uViolet;
}

void main(){
  vec4 P = texture2D(uPos, aRef);
  vec4 V = texture2D(uVel, aRef);
  vec3 pos = P.xyz;
  float life = P.w;
  float slot = V.w;
  float speed = length(V.xyz);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float sorted = smoothstep(-0.3, 1.2, pos.x);
  float core = exp(-pow(pos.x, 2.0) * 2.4);

  // molten gold droplets: a deep amber body with a warm emissive core, so
  // overlap brightens toward gold-hot but never reaches white
  vec3 col = mix(vec3(0.604, 0.302, 0.0), vec3(0.706, 0.302, 0.035), 0.5 + 0.5 * sin(slot * 2.1 + aSeed * 40.0));
  col = mix(col, vec3(1.0, 0.8, 0.5), core * 0.55 + sorted * 0.3);
  col *= mix(0.55, 1.0 + uEmission * 0.5, sorted * 0.85 + 0.15);
  vColor = col;

  float fadeIn = smoothstep(1.0, 0.94, life);
  float fadeOut = smoothstep(0.0, 0.12, life);
  float edge = 1.0 - smoothstep(6.2, 7.5, pos.x);
  float sparkle = 0.72 + 0.28 * sin(aSeed * 91.7 + uTime * 6.0);
  vAlpha = fadeIn * fadeOut * edge * sparkle * (0.35 + min(1.0, speed * 0.12));
  vAlpha *= mix(1.0, 0.55 + 0.45 * core, uLiquid);

  float sz = uSize * (1.0 + core * 1.5 + sorted * 0.25) * (0.6 + aSeed * 0.8);
  sz *= mix(1.0, 1.5, uLiquid);
  gl_PointSize = clamp(sz * (34.0 / max(0.4, -mv.z)), 0.6, 14.0);
}
`;

export const POINTS_FRAG = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
uniform float uOpacity;
void main(){
  vec2 d = gl_PointCoord - 0.5;
  float r2 = dot(d, d);
  if (r2 > 0.25) discard;
  float falloff = exp(-r2 * 11.0);
  float core = exp(-r2 * 44.0);
  vec3 col = vColor * (falloff * 0.85 + core * 1.5);
  gl_FragColor = vec4(col, (falloff * 0.7 + core * 0.5) * vAlpha * uOpacity);
}
`;

export const STRUT_VERT = /* glsl */ `
attribute float aT;
attribute float aEdge;
uniform float uTime;
uniform float uFlux;
varying float vPulse;
varying float vT;
void main(){
  vT = aT;
  float travel = fract(aT - uTime * (0.18 + uFlux * 0.5) + aEdge * 0.137);
  vPulse = pow(1.0 - abs(travel * 2.0 - 1.0), 7.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const STRUT_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform vec3 uPulseColor;
uniform float uOpacity;
varying float vPulse;
void main(){
  vec3 col = mix(uColor, uPulseColor, vPulse);
  float a = (0.16 + vPulse * 0.9) * uOpacity;
  gl_FragColor = vec4(col * (0.5 + vPulse * 2.4), a);
}
`;

export const CORE_VERT = /* glsl */ `
varying vec3 vPos;
varying vec3 vNormal;
void main(){
  vPos = position;
  vNormal = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const CORE_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uIntensity;
uniform vec3 uColorA;
uniform vec3 uColorB;
varying vec3 vPos;
varying vec3 vNormal;
${NOISE_CHUNK}
void main(){
  float n = snoise(vPos * 3.4 + vec3(uTime * 0.5, uTime * 0.2, -uTime * 0.35));
  float fres = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 2.2);
  vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * n);
  float a = (0.10 + fres * 0.45 + n * 0.12) * uIntensity;
  gl_FragColor = vec4(col * (1.0 + fres * 1.6), max(0.0, a));
}
`;

export const MEMBRANE_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uOpacity;
uniform vec3 uColor;
varying vec3 vPos;
varying vec3 vNormal;
${NOISE_CHUNK}
void main(){
  float fres = pow(1.0 - abs(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0))), 1.6);
  float bands = 0.5 + 0.5 * sin(vPos.y * 46.0 + uTime * 1.6);
  float n = snoise(vPos * 6.0 + uTime * 0.4);
  float a = (fres * 0.55 + bands * 0.08 + n * 0.05) * uOpacity;
  gl_FragColor = vec4(uColor * (0.8 + fres * 2.0), max(0.0, a));
}
`;

/** Caustic floor: refracted interference pattern projected onto the price plane. */
export const CAUSTIC_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uIntensity;
uniform float uLiquid;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
varying vec2 vUv;
${NOISE_CHUNK}

float caustic(vec2 p, float t){
  float acc = 0.0;
  vec2 q = p;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    q += vec2(snoise(vec3(q * 1.7, t * 0.25 + fi)), snoise(vec3(q.yx * 1.9, t * 0.21 - fi))) * 0.55;
    acc += 1.0 - abs(snoise(vec3(q * (1.4 + fi * 0.8), t * 0.35 + fi * 2.0)));
  }
  return pow(acc * 0.25, 3.4);
}

void main(){
  vec2 p = (vUv - 0.5) * vec2(7.0, 5.0);
  float t = uTime;
  float c1 = caustic(p + vec2(0.0, 0.0), t);
  float c2 = caustic(p * 1.06 + vec2(0.35, -0.2), t + 3.1);
  float c3 = caustic(p * 0.94 + vec2(-0.3, 0.25), t + 7.7);

  // brightest along the exit axis, decaying outward
  float rail = exp(-pow((vUv.y - 0.5) * 5.2, 2.0)) * smoothstep(0.05, 0.6, vUv.x);
  float vign = smoothstep(1.05, 0.25, length((vUv - 0.5) * vec2(1.7, 1.3)));

  vec3 col = uColorA * c1 + uColorB * c2 + uColorC * c3;
  float a = (c1 + c2 + c3) * 0.33;
  a *= (0.05 + rail * 1.7) * vign * uIntensity * (1.0 - uLiquid * 0.55);
  gl_FragColor = vec4(col * 1.5, clamp(a, 0.0, 1.0));
}
`;

export const PLANE_VERT = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
