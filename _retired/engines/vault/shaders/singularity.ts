/**
 * Singularity GLSL. Geodesic raymarcher with accretion torus, photon
 * beams and portfolio stars; bright pass and blur shaders for bloom.
 */
export const quadVertexShader = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const singularityFragmentShader = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform vec2  uRes;
uniform float uTime;
uniform float uMass;
uniform float uDiskEnergy;
uniform float uSpectral;
uniform float uLens;
uniform float uShock;
uniform float uBoot;
uniform float uTurbulence;
uniform float uGridOn;
uniform float uStarsOn;
uniform float uGold;
uniform vec3  uCamPos;
uniform mat4  uInvVP;
uniform vec4  uBeams[6];
uniform vec4  uStars[8];
uniform vec4  uStarsB[8];

const vec3 CYAN   = vec3(0.0, 0.941, 1.0);
const vec3 GOLD   = vec3(1.0, 0.773, 0.2);
const vec3 EMBER  = vec3(1.0, 0.34, 0.06);

float hash13(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i + vec3(0.0,0.0,0.0)), hash13(i + vec3(1.0,0.0,0.0)), f.x),
        mix(hash13(i + vec3(0.0,1.0,0.0)), hash13(i + vec3(1.0,1.0,0.0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0.0,0.0,1.0)), hash13(i + vec3(1.0,0.0,1.0)), f.x),
        mix(hash13(i + vec3(0.0,1.0,1.0)), hash13(i + vec3(1.0,1.0,1.0)), f.x), f.y),
    f.z);
}

float fbm(vec3 p) {
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++) {
    s += a * noise3(p);
    p = p * 2.03 + vec3(11.3, 7.1, 3.7);
    a *= 0.5;
  }
  return s;
}

vec3 diskPalette(float t, float heat) {
  // t: 0 outer, 1 inner. heat: spectral shift toward ember faction.
  vec3 cool = mix(CYAN * 0.9, GOLD, smoothstep(0.15, 0.95, t));
  vec3 hot  = mix(EMBER, vec3(1.0, 0.72, 0.42), smoothstep(0.35, 1.0, t));
  vec3 c = mix(cool, hot, clamp(heat, 0.0, 1.0));
  c += vec3(0.55, 0.72, 0.9) * pow(t, 6.0) * 0.9;
  // the offering: uGold ramps the sealed cold spectrum into a molten golden
  // disk. Default 0 preserves the sealed Harbinger look.
  vec3 goldBase = mix(vec3(0.722, 0.322, 0.055), vec3(1.0, 0.773, 0.2), smoothstep(0.0, 0.85, t));
  c = mix(c, goldBase + vec3(1.0, 0.86, 0.5) * pow(t, 5.0) * 0.5, uGold);
  return c;
}

vec3 deepField(vec3 dir) {
  vec3 col = vec3(0.0);
  // layered stars
  for (int L = 0; L < 3; L++) {
    float scale = 90.0 + float(L) * 130.0;
    vec3 p = dir * scale;
    vec3 id = floor(p);
    float h = hash13(id + float(L) * 31.7);
    if (h > 0.982) {
      vec3 c = fract(p) - 0.5;
      float d = length(c);
      float tw = 0.65 + 0.35 * sin(uTime * (1.5 + h * 5.0) + h * 40.0);
      float b = smoothstep(0.36, 0.0, d) * tw;
      vec3 tint = mix(vec3(1.0, 0.8, 0.5), vec3(1.0, 0.85, 0.75), hash13(id * 1.7));
      col += tint * b * (0.55 - float(L) * 0.13);
    }
  }
  // dust nebula
  float n = fbm(dir * 2.6 + vec3(0.0, 0.0, uTime * 0.01));
  float n2 = fbm(dir * 5.1 - vec3(uTime * 0.008, 0.0, 0.0));
  vec3 neb = mix(vec3(0.05, 0.03, 0.012), vec3(0.06, 0.035, 0.014), n2);
  col += neb * pow(n, 2.2) * 1.5;
  col += vec3(0.0078, 0.0078, 0.0157);
  return col;
}

// world-space coordinate lattice sampled where the ray crosses the equatorial plane
vec3 lattice(vec2 pl, float r) {
  float ang = atan(pl.y, pl.x);
  float rings = abs(fract(r / 4.0 - 0.5) - 0.5);
  float spokes = abs(fract(ang / 0.3926991 - 0.5) - 0.5);
  float w = clamp(0.006 + r * 0.0016, 0.006, 0.06);
  float g = smoothstep(w, 0.0, rings) + smoothstep(w * 1.4, 0.0, spokes * max(r, 1.0) * 0.09);
  float fade = smoothstep(180.0, 22.0, r) * smoothstep(9.5, 13.0, r);
  float pulse = 0.55 + 0.45 * sin(r * 0.35 - uTime * 1.1);
  vec3 c = mix(CYAN, GOLD, clamp(r / 90.0, 0.0, 1.0)) * (0.10 + 0.09 * pulse);
  // shock ring sweeping the lattice
  float sr = uShock * 170.0;
  float shockLine = exp(-pow((r - sr) / 6.0, 2.0)) * step(0.001, uShock) * (1.0 - uShock * 0.35);
  return g * c * 2.2 * fade * uGridOn + vec3(0.55, 0.9, 1.0) * shockLine * 0.85 * fade;
}

void main() {
  vec2 uv = vUv;
  vec2 ndc = uv * 2.0 - 1.0;

  vec4 far = uInvVP * vec4(ndc, 1.0, 1.0);
  vec3 target = far.xyz / far.w;
  vec3 pos = uCamPos;
  vec3 dir = normalize(target - pos);

  float rs = 1.0 * uMass;                       // horizon radius
  float rIn = rs * 2.35;
  float rOut = rs * 8.6 + uDiskEnergy * 1.6;
  float bend = 1.5 * uLens * uMass * uMass;

  vec3 h = cross(pos, dir);
  float h2 = dot(h, h);

  vec3 col = vec3(0.0);
  float transmit = 1.0;
  bool captured = false;
  bool escaped = false;
  float prevY = pos.y;
  vec3 prevPos = pos;

  for (int i = 0; i < 150; i++) {
    float r = length(pos);
    if (r < rs) { captured = true; break; }
    if (r > 260.0) { escaped = true; break; }

    float dt = clamp(0.28 + r * 0.055, 0.05, 3.2);
    // photon-plane bias: fine steps anywhere near the disk volume
    if (r < rOut + 5.0) dt = min(dt, 0.13);
    if (r > 40.0) dt = clamp(r * 0.16, 1.0, 9.0);

    prevPos = pos;
    prevY = pos.y;

    vec3 acc = -bend * h2 * pos / pow(dot(pos, pos), 2.5);
    dir = normalize(dir + acc * dt);
    pos += dir * dt;

    float nr = length(pos);

    // ---- volumetric accretion torus ----
    float band = exp(-pow(pos.y / (0.42 + 0.16 * uDiskEnergy), 2.0));
    if (band > 0.004 && nr > rIn && nr < rOut) {
      float t = clamp(1.0 - (nr - rIn) / max(rOut - rIn, 0.001), 0.0, 1.0);
      float ang = atan(pos.z, pos.x);
      float omega = 2.6 / pow(max(nr, 0.6), 1.5);   // differential rotation
      float swirl = ang + uTime * omega * 3.4;
      vec3 np = vec3(cos(swirl), pos.y * 2.2, sin(swirl)) * (2.0 + nr * 0.5);
      float turb = fbm(np + vec3(0.0, uTime * 0.35, 0.0));
      float turb2 = fbm(np * 2.7 - vec3(uTime * 0.5, 0.0, 0.0));
      float dens = band * smoothstep(0.0, 0.35, t) * smoothstep(1.02, 0.72, t);
      dens *= mix(turb, turb2, 0.45 + uTurbulence * 0.4);
      dens = pow(max(dens, 0.0), 1.05) * (4.0 + uDiskEnergy * 3.0);

      // relativistic beaming: approaching limb burns brighter
      vec3 vel = normalize(vec3(-pos.z, 0.0, pos.x));
      float beam = 1.0 / max(1.0 - 0.52 * dot(vel, -dir), 0.22);
      beam = pow(beam, 2.6);

      vec3 emis = diskPalette(t, uSpectral) * dens * beam;
      emis *= (0.62 + 0.9 * pow(t, 2.2));
      col += emis * transmit * dt * 8.5 * uBoot;
      transmit *= exp(-dens * dt * 0.42);
    }

    // ---- photon impulse beams ----
    if (abs(pos.y) < 1.3) {
      float nrp = nr;
      float pang = atan(pos.z, pos.x);
      for (int b = 0; b < 6; b++) {
        vec4 B = uBeams[b];
        if (B.z <= 0.001) continue;
        float headR = mix(30.0, rs * 1.05, clamp(B.y, 0.0, 1.0));
        float da = abs(atan(sin(pang - B.x), cos(pang - B.x)));
        float tail = smoothstep(0.0, 1.0, clamp((nrp - headR) / 9.0, 0.0, 1.0));
        float along = exp(-pow((nrp - headR) / 6.0, 2.0)) + (1.0 - tail) * 0.55;
        float lat = exp(-pow(da * max(nrp, 1.0) / 0.65, 2.0));
        float g = along * lat * exp(-pow(pos.y / 0.5, 2.0)) * B.z;
        vec3 bc = B.w > 0.5 ? GOLD : CYAN;
        bc = mix(bc, vec3(1.0), 0.35);
        col += bc * g * transmit * dt * 2.6;
      }
    }

    // ---- orbiting portfolio stars ----
    if (uStarsOn > 0.001 && abs(pos.y) < 2.2) {
      for (int s = 0; s < 8; s++) {
        vec4 S = uStars[s];
        vec4 S2 = uStarsB[s];
        vec3 sp = vec3(S.x, S2.z, S.y);
        float d = length(pos - sp);
        float glow = exp(-pow(d / (0.30 + S.z * 0.55), 2.0)) * S.w;
        vec3 sc = mix(CYAN, vec3(0.85, 0.95, 1.0), S2.x);
        sc = mix(sc, GOLD, S2.y);
        col += sc * glow * transmit * dt * (5.5 + S2.x * 9.0) * uStarsOn;
      }
    }

    // ---- equatorial lattice crossing ----
    if (prevY * pos.y < 0.0 && nr > rOut * 0.92) {
      float f = prevY / max(prevY - pos.y, 1e-5);
      vec3 xp = mix(prevPos, pos, clamp(f, 0.0, 1.0));
      float pr = length(xp.xz);
      col += lattice(xp.xz, pr) * transmit;
    }
  }

  if (escaped) {
    col += deepField(dir) * transmit * (0.35 + 0.65 * uBoot);
  }

  if (captured) {
    col *= 1.0;
  }

  // photon ring rim: sharp light around the horizon silhouette
  float rr = length(pos);
  float rim = captured ? 1.0 : 0.0;
  vec3 toC = normalize(-uCamPos);
  float axial = dot(normalize(target - uCamPos), toC);
  float ringGlow = pow(clamp(axial, 0.0, 1.0), 900.0 / max(uMass * uMass, 0.35));
  col += mix(CYAN, vec3(1.0, 0.95, 0.85), 0.45) * ringGlow * 0.9 * uBoot * (0.6 + uDiskEnergy * 0.4);

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

export const brightPassShader = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uScene;
uniform float uThreshold;
void main() {
  vec3 c = texture2D(uScene, vUv).rgb;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float k = smoothstep(uThreshold, uThreshold + 0.7, l);
  gl_FragColor = vec4(c * k, 1.0);
}
`;

export const blurShader = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
uniform float uAnamorphic;
void main() {
  vec2 d = uDir * (1.0 + uAnamorphic);
  vec3 s = texture2D(uTex, vUv).rgb * 0.2270270270;
  s += texture2D(uTex, vUv + d * 1.3846153846).rgb * 0.3162162162;
  s += texture2D(uTex, vUv - d * 1.3846153846).rgb * 0.3162162162;
  s += texture2D(uTex, vUv + d * 3.2307692308).rgb * 0.0702702703;
  s += texture2D(uTex, vUv - d * 3.2307692308).rgb * 0.0702702703;
  gl_FragColor = vec4(s, 1.0);
}
`;
