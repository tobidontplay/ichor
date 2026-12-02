import { forwardRef, useMemo, useEffect, useRef } from "react";
import { EffectComposer, Bloom, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, Effect, ToneMappingMode } from "postprocessing";
import { useFrame, useThree } from "@react-three/fiber";
import type { EffectComposer as Composer } from "postprocessing";
import * as THREE from "three";
import { rite } from "../rite";

// One finishing pass: gold-only chromatic edges, halation lift, grain,
// vignette, and an ordered dither so the void never bands.
const FINISH = /* glsl */ `
uniform float uTime;
uniform float uFlash;
uniform float uAfter;
uniform float uMotion;

float lum(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float warmth(vec3 c){ return clamp(c.r - c.b, 0.0, 1.0); }

float bayer(vec2 p){
  vec2 f = floor(mod(p, 4.0));
  float i = f.y * 4.0 + f.x;
  float m[16];
  m[0]=0.0; m[1]=8.0; m[2]=2.0; m[3]=10.0;
  m[4]=12.0; m[5]=4.0; m[6]=14.0; m[7]=6.0;
  m[8]=3.0; m[9]=11.0; m[10]=1.0; m[11]=9.0;
  m[12]=15.0; m[13]=7.0; m[14]=13.0; m[15]=5.0;
  float v = 0.0;
  for (int k = 0; k < 16; k++){ if (float(k) == i) v = m[k]; }
  return v / 16.0 - 0.5;
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec2 c = uv - 0.5;
  float r = length(c);

  // chromatic aberration weighted by how golden and how bright the pixel is
  float amt = (0.0016 + uMotion * 0.0022) * (0.25 + r * 1.6);
  vec3 base = inputColor.rgb;
  float goldMask = smoothstep(0.05, 0.4, warmth(base)) * smoothstep(0.05, 0.6, lum(base));
  vec3 shifted;
  shifted.r = texture2D(inputBuffer, uv + c * amt).r;
  shifted.g = base.g;
  shifted.b = texture2D(inputBuffer, uv - c * amt).b;
  vec3 col = mix(base, shifted, goldMask);

  // halation: only the hottest gold bleeds
  float hot = smoothstep(0.72, 1.25, lum(col)) * goldMask;
  col += vec3(1.0, 0.55, 0.22) * hot * 0.1;
  col = min(col, vec3(4.0));

  // the final flash and its white-gold afterimage: the flash itself burns
  // white-hot (uAfter is still 0), then a white-gold ghost swells as the
  // flash hands off and fades so the screen returns to the true void and
  // the taken copy reads on the void ground
  col += vec3(1.0, 0.94, 0.8) * uFlash * 1.4;
  float ghost = uAfter * (1.0 - uAfter);
  col = mix(col, vec3(1.0, 0.95, 0.84), ghost * 1.6);
  col *= 1.0 - uAfter * 0.95;

  // vignette 0.35
  col *= 1.0 - smoothstep(0.35, 1.05, r) * 0.35;

  // film grain 0.05, scaled by luminance so the void stays at #020204 while
  // the gold keeps a visible grain
  float g = fract(sin(dot(uv * vec2(1024.0, 768.0) + uTime, vec2(12.9898, 78.233))) * 43758.5453);
  col += (g - 0.5) * 0.05 * (0.04 + lum(col) * 1.9);

  // dither before output: deep black with no banding. The amplitude is scaled
  // by luminance so the linear-space dither cannot lift the void off #020204
  // while the gold keeps a full anti-banding dither.
  col += (bayer(uv / texelSize) / 255.0) * (0.06 + 0.94 * smoothstep(0.0, 0.02, lum(col)));

  outputColor = vec4(max(col, vec3(0.0)), inputColor.a);
}
`;

class FinishEffect extends Effect {
  constructor() {
    super("FinishEffect", FINISH, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, THREE.Uniform>([
        ["uTime", new THREE.Uniform(0)],
        ["uFlash", new THREE.Uniform(0)],
        ["uAfter", new THREE.Uniform(0)],
        ["uMotion", new THREE.Uniform(0)],
      ]),
    });
  }
  override update() {
    const u = this.uniforms;
    const set = (k: string, v: number) => {
      const x = u.get(k);
      if (x) x.value = v;
    };
    set("uTime", rite.t);
    set("uFlash", rite.flash);
    set("uAfter", rite.afterimage);
    set("uMotion", rite.flow);
  }
}

const Finish = forwardRef<FinishEffect>(function Finish(_props, ref) {
  const effect = useMemo(() => new FinishEffect(), []);
  useEffect(() => {
    if (typeof ref === "function") ref(effect);
    else if (ref) ref.current = effect;
  }, [effect, ref]);
  return <primitive object={effect} dispose={null} />;
});

export function Post() {
  const bloomRef = useMemo(() => ({ current: null as { intensity: number } | null }), []);
  // the composer sizes its targets from the renderer's pixel ratio, but only
  // re-reads it when the CSS size changes; resize it on every DPR step too
  const composer = useRef<Composer>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const size = useThree((s) => s.size);
  useEffect(() => {
    composer.current?.setSize(size.width, size.height);
  }, [dpr, size]);

  useFrame(() => {
    if (bloomRef.current) {
      bloomRef.current.intensity = 0.6 + rite.flash * 2.5 + rite.spiral * 0.5 + rite.coalesce * 0.3;
    }
  });

  return (
    <EffectComposer ref={composer} multisampling={0} enableNormalPass={false}>
      <Bloom
        /* bloom only the hottest gold: the resting column sits just under the
           threshold in linear space, so only hot cores, the spiral and the
           flash bloom instead of the whole vein reading white */
        ref={bloomRef as never}
        intensity={0.6}
        luminanceThreshold={0.95}
        luminanceSmoothing={0.5}
        mipmapBlur
        radius={0.82}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Finish />
    </EffectComposer>
  );
}
