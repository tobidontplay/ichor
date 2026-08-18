import { useFrame } from "@react-three/fiber";
import { Effect } from "postprocessing";
import { useMemo, useRef } from "react";
import { Uniform, Vector2 } from "three";
import { shaft } from "../engine";

/**
 * CRT glass for the engine interiors. The same scanline / aperture grille /
 * refresh sweep the landing void carries, as one post pass, plus optional
 * far field data streams. Everything is multiplicative or faintly additive
 * and in palette, so the locked look holds.
 */
const FRAGMENT = /* glsl */ `
  uniform float uScan;
  uniform float uRoll;
  uniform float uStreams;
  uniform float uTime;
  uniform vec2  uRes;

  vec2 crtHash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p * p.yx);
  }

  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec4 col = inputColor;

    // CRT glass: pixel aligned scanlines, aperture grille, dark refresh sweep
    float sc = 0.5 + 0.5 * cos(gl_FragCoord.y * 3.141593);
    float lum = dot(col.rgb, vec3(0.299, 0.587, 0.114));
    float depth = (0.08 + 0.07 * clamp(lum * 2.5, 0.0, 1.0)) * uScan;
    col.rgb *= 1.0 - depth * (1.0 - sc);
    col.rgb *= 1.0 - 0.045 * (0.5 + 0.5 * sin(gl_FragCoord.x * 2.0944));
    float roll = mod(uTime * 0.16 + uv.y * 0.9, 1.4);
    col.rgb *= 1.0 - 0.05 * uRoll * exp(-pow(roll - 1.0, 2.0) * 14.0);

    // far field telemetry: sparse hash gated ticks falling, instrument cyan
    if (uStreams > 0.0) {
      float aspect = uRes.x / uRes.y;
      vec2 suv = uv * vec2(3.4 * aspect, 11.0);
      vec2 cid = floor(suv);
      vec2 cf  = fract(suv);
      vec2 h   = crtHash(cid);
      float gate = step(0.92, h.x);
      float speed = 0.08 + 0.30 * h.y;
      float drift = fract(cf.y + uTime * (0.5 + uStreams) * speed);
      float tick = exp(-pow(drift * 7.0, 2.0));
      float sm = gate * tick * (0.35 + 0.65 * h.y);
      sm *= 1.0 - 0.5 * exp(-pow(length(uv - 0.5) * 3.0, 2.0));
      col.rgb += vec3(0.0, 0.72, 0.78) * sm * 0.05 * uStreams;
    }

    outputColor = col;
  }
`;

class CRTGlassEffect extends Effect {
  constructor() {
    super("CRTGlassEffect", FRAGMENT, {
      uniforms: new Map<string, Uniform>([
        ["uScan", new Uniform(1)],
        ["uRoll", new Uniform(1)],
        ["uStreams", new Uniform(0)],
        ["uTime", new Uniform(0)],
        ["uRes", new Uniform(new Vector2(1, 1))],
      ]),
    });
  }
}

/**
 * Mounts the CRT glass into an engine's EffectComposer. scan controls the
 * scanline depth, streams the faint far field ticks (0 to disable). The refresh
 * sweep and streams freeze under reduced motion.
 */
export function CRTGlass({
  scan = 1,
  roll = 1,
  streams = 0,
}: {
  scan?: number;
  roll?: number;
  streams?: number;
}) {
  const effect = useMemo(() => new CRTGlassEffect(), []);
  const t = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    t.current += dt;
    const u = effect.uniforms;
    u.get("uTime")!.value = t.current;
    u.get("uScan")!.value = scan;
    u.get("uRoll")!.value = shaft.reduced ? 0 : roll;
    u.get("uStreams")!.value = shaft.reduced ? 0 : streams;
    const el = state.gl.domElement;
    u.get("uRes")!.value.set(el.width, el.height);
  });

  return <primitive object={effect} />;
}
