import { useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE, ICHOR } from "./glsl";
import { uni } from "./uni";
import { rite, smooth } from "../rite";

// The void field: near-black absence plus drifting ichor dust.
// Screen space, drawn behind everything, never lifted to gray.

export function Field() {
  const { size } = useThree();
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uRes: { value: new THREE.Vector2(1, 1) },
          uTime: { value: 0 },
          uFlow: { value: 0 },
          uTurb: { value: 0 },
          uGlow: { value: 0 },
          uTemp: { value: 0 },
          uRipple: { value: 0 },
          uRippleAge: { value: 99 },
          uDensity: { value: 0.4 },
          uVein: { value: 0 },
          uConverge: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main(){
            vUv = position.xy * 0.5 + 0.5;
            gl_Position = vec4(position.xy, 0.9999, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          varying vec2 vUv;
          uniform vec2 uRes;
          uniform float uTime, uFlow, uTurb, uGlow, uTemp, uRipple, uRippleAge, uDensity, uVein, uConverge;
          ${NOISE}
          ${ICHOR}

          float dustLayer(vec2 uv, float scale, float speed, float seed){
            vec2 p = uv * scale;
            p.y -= uTime * speed * (0.35 + uFlow * 1.6);
            p.x += sin(uTime * 0.13 + seed + uv.y * 3.0) * uTurb * 0.9;
            vec2 cell = floor(p);
            vec2 f = fract(p);
            float acc = 0.0;
            for (int y = -1; y <= 1; y++){
              for (int x = -1; x <= 1; x++){
                vec2 o = vec2(float(x), float(y));
                vec2 id = cell + o;
                float r = hash1(id + seed);
                if (r < 0.6) continue;
                vec2 pos = o + vec2(hash1(id + 3.1), hash1(id + 7.7));
                float d = length(f - pos);
                float life = 0.55 + 0.45 * sin(uTime * (0.4 + r) + r * 20.0);
                // motes large enough to read as grains of gold, not sub-pixel
                // dust; the birth swarm leans on them to build the sphere
                acc += smoothstep(0.055, 0.0, d) * life * r;
              }
            }
            return acc;
          }

          void main(){
            vec2 uv = vUv;
            vec2 asp = vec2(uRes.x / uRes.y, 1.0);
            vec2 suv = (uv - 0.5) * asp;
            float r = length(suv);

            // absolute void: the linear base is set so ACES + sRGB output lands
            // on #020204, never pure black or a gray lift
            vec3 col = vec3(0.0018, 0.0018, 0.004);

            // the Act 1 dust is its own GPU layer (surface/IchorDust); the
            // field only carries the sparse ascent dust and the core ambience
            // Act 3: after the birth a sparse field dust bends toward the vein
            // as the camera climbs, reading as the ascent drawing the sky past
            float vein = clamp(uVein, 0.0, 1.0);
            float bend = (1.0 - smoothstep(0.22, 1.5, abs(suv.x))) * vein;
            vec2 vuv = suv;
            vuv.x *= (1.0 - bend * 0.5);
            vuv.x += sin(vuv.y * 9.0 + uTime * 0.5) * 0.02 * bend;
            float ascentDust = dustLayer(vuv, 9.0, 0.05, 5.0) * vein * 0.34
                             + dustLayer(vuv, 18.0, 0.11, 33.0) * vein * 0.2;

            float d = ascentDust;
            d *= 0.35 + uDensity * 0.9;
            col += ichor(min(0.28 + uTemp * 0.5, 0.74), 0.05) * d * 0.55;

            // core ambience: gold bleeding into the void it occupies, kept low
            // enough that the gathering core reads amber, never white
            float halo = exp(-r * 2.6) * uGlow;
            col += ichor(min(0.35 + uTemp * 0.55, 0.62), 0.12) * halo * 0.5;
            // the accumulating core: the gathering sphere warms the void around
            // it (the previous build's birth glow); the corners stay #020204
            float cv = clamp(uConverge, 0.0, 1.0);
            col += ichor(0.42, 0.18) * exp(-r * 5.5) * (0.2 + cv * cv) * uGlow * 0.7;

            // impact ripple across the invisible plane, energy decaying outward
            if (uRipple > 0.001){
              float age = uRippleAge;
              float radius = 0.22 + age * 1.05;
              float band = exp(-pow((r - radius) * 9.0, 2.0));
              float decay = exp(-age * 1.25) * exp(-r * 1.1);
              col += ichor(0.5, 0.2) * band * decay * uRipple * 1.9;
              float second = exp(-pow((r - radius * 0.62) * 14.0, 2.0));
              col += ichor(0.42, 0.1) * second * decay * uRipple * 0.7;
            }

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [],
  );

  useFrame(() => {
    const u = uni(mat);
    u.uRes.value.set(size.width, size.height);
    u.uTime.value = rite.t;
    u.uFlow.value = rite.flow;
    u.uTurb.value = rite.turbulence;
    u.uTemp.value = rite.temp;
    u.uDensity.value = rite.density;
    // the ascent dust veil bends toward the vein as travel rises; during the
    // birth (altitude still zero) the field must stay the void, so the veil is
    // gated on altitude as well as the boot
    u.uVein.value = rite.bootDone * smooth(0.0, 0.06, rite.altitude) * (1 - rite.spiral);
    // the taking consumes the ambience too: the halo drains with the column
    // on the same curve as the vein, so the afterimage reads on the true void
    u.uGlow.value =
      (rite.gather * 0.35 * (1 - smooth(0.0, 0.6, rite.shatter)) +
        rite.bootDone * 0.05 +
        rite.spiral * 0.8 +
        rite.flash * 2.0) *
      (1 - smooth(0.15, 1, rite.offering));
    u.uConverge.value = rite.gather * (1 - rite.shatter * 0.85);
    u.uRippleAge.value = 99;
    u.uRipple.value = 0;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}
