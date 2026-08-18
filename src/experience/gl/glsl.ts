// Shared GLSL: noise, flow, and the single golden material law.

export const NOISE = /* glsl */ `
vec3 hash3(vec3 p){
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
           dot(p, vec3(269.5, 183.3, 246.1)),
           dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453123) * 2.0 - 1.0;
}
float hash1(vec2 p){
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 24634.6345);
}
float vnoise(vec3 p){
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dot(hash3(i + vec3(0,0,0)), f - vec3(0,0,0)),
                     dot(hash3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
                 mix(dot(hash3(i + vec3(0,1,0)), f - vec3(0,1,0)),
                     dot(hash3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
             mix(mix(dot(hash3(i + vec3(0,0,1)), f - vec3(0,0,1)),
                     dot(hash3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
                 mix(dot(hash3(i + vec3(0,1,1)), f - vec3(0,1,1)),
                     dot(hash3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
}
float fbm(vec3 p){
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 5; i++){
    s += a * vnoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return s;
}
float ridged(vec3 p){
  float a = 0.5;
  float s = 0.0;
  for (int i = 0; i < 4; i++){
    s += a * (1.0 - abs(vnoise(p)));
    p *= 2.11;
    a *= 0.5;
  }
  return s;
}
`;

// Gold is a material with temperature, not a color value.
export const ICHOR = /* glsl */ `
const vec3 ICHOR_COOL = vec3(0.62, 0.50, 0.36);
const vec3 ICHOR_BODY = vec3(1.00, 0.60, 0.17);
const vec3 ICHOR_CORE = vec3(1.00, 0.34, 0.06);
const vec3 ICHOR_WHITE = vec3(1.00, 0.94, 0.79);

vec3 ichor(float temp, float heat){
  temp = clamp(temp, 0.0, 1.0);
  // pure white-gold is reserved for the afterimage flash: the ramp only reaches
  // ICHOR_WHITE as temp approaches 1.0, so birth and ascent stay warm amber
  vec3 base = temp < 0.5
    ? mix(ICHOR_COOL, ICHOR_BODY, temp / 0.5)
    : mix(ICHOR_BODY, ICHOR_WHITE, (temp - 0.5) / 0.45);
  // internal heat: the core burns through the surface, never an external light
  vec3 core = mix(ICHOR_CORE, ICHOR_WHITE, pow(temp, 3.0));
  return mix(base, core, clamp(heat, 0.0, 1.0));
}
`;
