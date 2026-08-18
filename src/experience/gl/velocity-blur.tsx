import { useFrame } from "@react-three/fiber";
import { Effect } from "postprocessing";
import { useMemo, useRef } from "react";
import { Uniform } from "three";
import { shaft } from "../engine";

/**
 * Warp-speed zoom blur for the post pipeline. Samples the frame radially from
 * screen center so the center stays pinned while the edges streak, the way a
 * camera plunging along Z reads. The amount uniform is driven per frame from
 * the shaft's velocity and the pass is disabled while idle, so a still frame
 * pays nothing.
 */
const FRAGMENT = /* glsl */ `
  uniform float uVelocity;
  void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec2 dir = uv - vec2(0.5);
    float amount = uVelocity;
    if (amount < 0.0008) {
      outputColor = inputColor;
      return;
    }
    const int TAPS = 12;
    vec4 acc = vec4(0.0);
    float w = 0.0;
    for (int i = 0; i < TAPS; i++) {
      // quadratic spacing concentrates samples at the rim where the streak is
      // longest, keeping the near-center sharp like a fast lens
      float f = (float(i) + 0.5) / float(TAPS);
      float t = f * f * amount;
      float wi = 1.0 - f * 0.75;
      acc += texture2D(inputBuffer, uv - dir * t) * wi;
      w += wi;
    }
    outputColor = acc / w;
  }
`;

class VelocityBlurEffect extends Effect {
  declare enabled: boolean;
  constructor() {
    super("VelocityBlurEffect", FRAGMENT, {
      uniforms: new Map<string, Uniform>([["uVelocity", new Uniform(0)]]),
    });
  }
}

/**
 * Mounts the velocity blur into an engine's EffectComposer and drives its
 * amount from the shaft. Axis velocity streaks the frame while ascending, and
 * plunge velocity streaks hardest the instant you dive into an engine. The pass
 * is disabled while idle so it costs nothing.
 */
export function VelocityBlur() {
  const effect = useMemo(() => new VelocityBlurEffect(), []);
  const v = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const target = shaft.reduced
      ? 0
      : Math.min(1, Math.abs(shaft.velocity) * 0.45 + Math.abs(shaft.plungeVel) * 2.0);
    v.current += (target - v.current) * Math.min(1, dt * (target > v.current ? 8 : 2.4));
    effect.uniforms.get("uVelocity")!.value = v.current;
    effect.enabled = v.current > 0.004;
  });

  return <primitive object={effect} />;
}
