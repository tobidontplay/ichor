/**
 * Fullscreen composite shader. Tonemapping, chromatic aberration, bloom
 * mix, CRT glass, grain and vignette over the raymarched scene.
 */
import { GLSL_BLUE_NOISE, GLSL_NEAR_BLACK_GUARD } from "@/experience/gl/gl";

export const compositeFragmentShader = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2  uRes;
uniform float uTime;
uniform float uExposure;
uniform float uShock;
uniform float uSpectral;
uniform float uAberration;
uniform float uBoot;
uniform float uVignette;
uniform vec2  uCore;
uniform float uScan;
uniform float uRoll;
uniform float uStreams;
uniform float uClock;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

${GLSL_BLUE_NOISE}

vec3 tonemap(vec3 x) {
  // filmic
  const float a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 uv = vUv;
  vec2 fromCore = uv - uCore;
  float dCore = length(fromCore * vec2(uRes.x / uRes.y, 1.0));

  // shockwave lens displacement
  float sr = uShock * 1.35;
  float band = exp(-pow((dCore - sr) / 0.055, 2.0)) * step(0.0001, uShock) * (1.0 - uShock * 0.25);
  uv += normalize(fromCore + 1e-6) * band * 0.045;

  // radial motion smear near the horizon
  vec3 scene = vec3(0.0);
  float smear = smoothstep(0.42, 0.0, dCore) * 0.012;
  float ab = (uAberration + band * 3.2) * 0.0022;
  vec2 dirC = normalize(fromCore + 1e-6);
  scene.r = texture2D(uScene, uv + dirC * (ab + smear)).r;
  scene.g = texture2D(uScene, uv).g;
  scene.b = texture2D(uScene, uv - dirC * (ab + smear)).b;

  vec3 bloom = texture2D(uBloom, uv).rgb;
  vec3 col = scene + bloom * (0.95 + uShock * 1.2);

  // exposure + shock blowout
  col *= uExposure * (1.0 + band * 2.6);

  // faction grade
  vec3 warm = vec3(1.06, 0.94, 0.95);
  vec3 cool = vec3(0.93, 1.0, 1.06);
  col *= mix(cool, warm, clamp(uSpectral, 0.0, 1.0));

  col = tonemap(col);

  // CRT glass: pixel aligned scanlines, aperture grille, dark refresh sweep
  float sc = 0.5 + 0.5 * cos(uv.y * uRes.y * 3.141593);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  float depth = (0.08 + 0.07 * clamp(lum * 2.5, 0.0, 1.0)) * uScan;
  col *= 1.0 - depth * (1.0 - sc);
  col *= 1.0 - 0.045 * (0.5 + 0.5 * sin(uv.x * uRes.x * 2.0944));
  float roll = mod(uTime * 0.16 + uv.y * 0.9, 1.4);
  col *= 1.0 - 0.05 * uRoll * exp(-pow(roll - 1.0, 2.0) * 14.0);

  // far field telemetry: sparse hash gated ticks falling
  if (uStreams > 0.0) {
    vec2 suv = uv * vec2(2.6, 9.0);
    vec2 cid = floor(suv);
    vec2 cf  = fract(suv);
    float hx = hash21(cid);
    float gate = step(0.92, hx);
    float speed = 0.08 + 0.30 * hash21(cid + 3.1);
    float drift = fract(cf.y + uTime * (0.5 + uStreams) * speed);
    float tick = exp(-pow(drift * 7.0, 2.0));
    float sm = gate * tick;
    sm *= 1.0 - 0.5 * exp(-pow(length(uv - 0.5) * 3.0, 2.0));
    col += vec3(0.0, 0.72, 0.78) * sm * 0.05 * uStreams;
  }

  // session clock: faint in-palette shift only, half weight
  if (uClock > 0.0) {
    float nightAmt = clamp((1.0 - smoothstep(6.0, 7.5, uClock)) + smoothstep(19.5, 21.0, uClock), 0.0, 1.0);
    col = mix(col, col * vec3(0.95, 1.03, 1.10), nightAmt * 0.2);
  }

  // grain
  float g = hash21(uv * uRes + fract(uTime) * 137.0);
  col += (g - 0.5) * 0.028;

  // vignette
  float v = smoothstep(1.15, 0.28, length((uv - 0.5) * vec2(1.35, 1.0)) * 1.6);
  col *= mix(1.0, v, uVignette);

  col *= clamp(uBoot, 0.0, 1.0);
  col += (blueNoise(gl_FragCoord.xy) - 0.5) / 255.0;
  ${GLSL_NEAR_BLACK_GUARD}
  gl_FragColor = vec4(col, 1.0);
}
`;
