/** Minimal WebGL helpers, no library, no abstraction tax. */

export function createGL(canvas: HTMLCanvasElement) {
  const gl =
    (canvas.getContext("webgl2", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    }) as WebGL2RenderingContext | null) ??
    (canvas.getContext("webgl", { antialias: false, alpha: true }) as WebGLRenderingContext | null);
  return gl;
}

export function compile(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  vert: string,
  frag: string,
) {
  const mk = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(sh), src);
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };
  const v = mk(gl.VERTEX_SHADER, vert);
  const f = mk(gl.FRAGMENT_SHADER, frag);
  if (!v || !f) return null;
  const p = gl.createProgram()!;
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(p));
    return null;
  }
  return p;
}

export function fullscreenQuad(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  program: WebGLProgram,
) {
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  return buf;
}

/** Resize with a DPR cap so heavy shaders stay at 60fps. */
export function sizeCanvas(canvas: HTMLCanvasElement, maxDpr = 1.5) {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    return true;
  }
  return false;
}

/** CRT glass pass: pixel aligned scanlines, an aperture grille and a dark
 *  refresh sweep. Multiplicative only, never brightens. Requires uRes, uTime
 *  and gl_FragCoord; uniforms uScan (master gate 0..1) and uRoll (0 freezes
 *  the sweep under reduced motion). Paste inside a shader main where col is
 *  the in-progress colour. */
export const GLSL_CRT_GLASS = /* glsl */ `
float sc = 0.5 + 0.5 * cos(gl_FragCoord.y * 3.141593);
float lum = dot(col, vec3(0.299, 0.587, 0.114));
float depth = (0.08 + 0.07 * clamp(lum * 2.5, 0.0, 1.0)) * uScan;
col *= 1.0 - depth * (1.0 - sc);
col *= 1.0 - 0.045 * (0.5 + 0.5 * sin(gl_FragCoord.x * 2.0944));
float roll = mod(uTime * 0.16 + (gl_FragCoord.y / uRes.y) * 0.9, 1.4);
col *= 1.0 - 0.05 * uRoll * exp(-pow(roll - 1.0, 2.0) * 14.0);
`;

/** Static screen-space blue noise via interleaved gradient hash. No texture,
 *  tile-free, cheap. Use as the dither source after grain, before output. */
export const GLSL_BLUE_NOISE = /* glsl */ `
float blueNoise(vec2 p){
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}
`;

/** Never emit a pure black pixel: lift the floor to #040404-ish so ACES and
 *  panel banding cannot crush the void to nothing. Apply AFTER tonemapping,
 *  as the last step before gl_FragColor. */
export const GLSL_NEAR_BLACK_GUARD = /* glsl */ `
col = max(col, vec3(0.004));
`;

export const GLSL_NOISE = /* glsl */ `
vec3 hash3(vec3 p){
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)),
           dot(p, vec3(269.5, 183.3, 246.1)),
           dot(p, vec3(113.5, 271.9, 124.6)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}
float snoise(vec3 p){
  vec3 i = floor(p); vec3 f = fract(p);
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
  float a = 0.5, s = 0.0;
  for(int i = 0; i < 5; i++){ s += a * snoise(p); p *= 2.02; a *= 0.5; }
  return s;
}
`;
