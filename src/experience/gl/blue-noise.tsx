import { Effect } from "postprocessing";
import { useMemo } from "react";
import {
  DataTexture,
  LinearFilter,
  NearestFilter,
  RepeatWrapping,
  RGBAFormat,
  Uniform,
  UnsignedByteType,
} from "three";

/** Interleaved gradient noise baked into a 64x64 tile. Postprocessing exports
 *  no dither texture, so we synthesize our own at module scope. */
function interleavedGradient(x: number, y: number) {
  const d = x * 0.06711056 + y * 0.00583715;
  const f = d - Math.floor(d);
  return 52.9829189 * f - Math.floor(52.9829189 * f);
}

const TILE = 64;

const BLUE_NOISE_TEX = (() => {
  const data = new Uint8Array(TILE * TILE * 4);
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const n = Math.round(interleavedGradient(x, y) * 255);
      const i = (y * TILE + x) * 4;
      data[i] = n;
      data[i + 1] = n;
      data[i + 2] = n;
      data[i + 3] = 255;
    }
  }
  const tex = new DataTexture(data, TILE, TILE, RGBAFormat, UnsignedByteType);
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  tex.magFilter = NearestFilter;
  tex.minFilter = LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

const FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uAmount;
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 p = floor(gl_FragCoord.xy);
    float n = texture2D(uTex, p / ${TILE}.0).r;
    float d = (n - 0.5) * 2.0 * uAmount;
    outputColor = inputColor + d;
  }
`;

/** Final blue-noise dither, ~1/255, after every other effect so the near-black
 *  bands stay noisy instead of crushing to pure black. */
class BlueNoiseDitherEffect extends Effect {
  constructor() {
    super("BlueNoiseDitherEffect", FRAGMENT, {
      uniforms: new Map<string, Uniform>([
        ["uTex", new Uniform(BLUE_NOISE_TEX)],
        ["uAmount", new Uniform(1 / 255)],
      ]),
    });
  }
}

/** Mount into an EffectComposer as the LAST child. */
export function BlueNoise() {
  const effect = useMemo(() => new BlueNoiseDitherEffect(), []);
  return <primitive object={effect} />;
}
