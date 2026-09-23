// Reusable ichor body. Any closed surface can be rendered as the living gold
// substance: pass a geometry and a domain, and the component springs every
// morph toward values read from the rite. Callers may override morphs or run a
// per-frame drive callback (used by the pools, the seals and the summit pool).

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { goldRamp, rite } from "../rite";
import { shaft } from "../engine";
import { pointer } from "../pointer";
import {
  createIchorMaterial,
  createIchorUniforms,
  ICHOR_ENV,
  MORPH_KEYS,
  NEUTRAL_MORPHS,
  spring,
  UNIFORM_OF,
  type IchorDomain,
  type IchorUniforms,
  type MorphTargets,
} from "./substance";

export interface IchorSubstanceProps {
  domain: IchorDomain;
  geometry: THREE.BufferGeometry;
  radius?: number;
  height?: number;
  tube?: number;
  seals?: number[];
  /** explicit morph overrides, merged over the rite-derived targets */
  morphs?: Partial<MorphTargets>;
  /** per-frame callback that may override targets before the springs run */
  drive?: (t: MorphTargets, u: IchorUniforms, dt: number) => void;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  /** hide the body until it is born; set once, not per-frame */
  visible?: boolean;
  /** per-frame multiplier on the physical gold studio (1 = ICHOR_ENV) */
  envScale?: () => number;
  /** per-frame opacity driver; sets transparent = true at mount */
  fade?: () => number;
  /** per-frame accent override, replaces the global goldRamp of the rite */
  accent?: () => [number, number, number];
}

/** The morph an engine pierce imposes on the shared body, with a soft
 *  pre-hint while the pool stretches during approach. */
function engineMorph(i: number): number {
  if (rite.engine === i && rite.lock === i) return rite.plunge;
  if (rite.nearIndex === i) return rite.membrane * 0.5;
  return 0;
}

export function IchorSubstance({
  domain,
  geometry,
  radius = 0.34,
  height = 48,
  tube = 0.035,
  seals,
  morphs,
  drive,
  position,
  rotation,
  scale,
  visible,
  envScale,
  fade,
  accent,
}: IchorSubstanceProps) {
  const uniforms = useMemo(() => createIchorUniforms(), []);
  const material = useMemo(() => createIchorMaterial(domain, uniforms), [domain, uniforms]);
  const velocity = useRef<Record<string, number>>({});

  useEffect(() => {
    uniforms.uRadius.value = radius;
    uniforms.uHeight.value = height;
    uniforms.uTube.value = tube;
    if (fade) material.transparent = true;
    if (seals) {
      const v = uniforms.uSeals.value as THREE.Vector4;
      v.set(seals[0] ?? 0.22, seals[1] ?? 0.42, seals[2] ?? 0.62, seals[3] ?? 0.82);
    }
    return () => material.dispose();
  }, [material, uniforms, radius, height, tube, seals, fade]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30);
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uPointer.value.set(rite.px, rite.py);
    uniforms.uPressure.value += (pointer.down ? 1 : 0 - uniforms.uPressure.value) * dt * 6;
    uniforms.uBirth.value = rite.bootDone;
    material.envMapIntensity = ICHOR_ENV * (envScale ? envScale() : 1);

    // rite-derived targets: the substance is one organism, so its body answers
    // to travel, temperature and the engine it is being pulled into
    const t: MorphTargets = { ...NEUTRAL_MORPHS };
    t.flow = 0.45 + rite.flow * 0.4;
    t.turbulence = rite.turbulence;
    t.accent = 0.3 + rite.temp * 0.4 + rite.spiral * 0.35;
    t.swell = 0.2 + rite.nearSeal * 0.8;
    // ICHOR gate: the body pools softly; RADAR gate: the body lattices
    t.fission = engineMorph(0);
    t.voxel = engineMorph(1);
    t.freeze = 0;
    t.magnet = 0;
    t.vortex = rite.spiral;
    t.offering = rite.offering;
    t.near = rite.nearSeal;
    t.membrane = rite.membrane;
    t.magnetCenter = 0.62;
    if (rite.reduced) {
      t.spike *= 0.5;
      t.turbulence *= 0.3;
    }
    if (morphs) Object.assign(t, morphs);
    if (drive) drive(t, uniforms, dt);

    for (const key of MORPH_KEYS) {
      const u = uniforms[UNIFORM_OF[key]] as THREE.IUniform<number>;
      const target = t[key];
      const stiff =
        key === "magnet" ? 60 : key === "turbulence" ? 130 : key === "membrane" ? 70 : 95;
      const damp = key === "magnet" ? 13 : key === "membrane" ? 11 : 15;
      const v = velocity.current[key] ?? 0;
      const next = spring(u.value, v, target, dt, stiff, damp);
      u.value = next.value;
      velocity.current[key] = next.velocity;
    }

    if (fade) material.opacity = fade();
    if (accent) {
      const a = accent();
      uniforms.uAccentColor.value.setRGB(a[0], a[1], a[2]);
    } else {
      // the accent ramp must never reach near-white outside the afterimage
      // flash: white-hot belongs to the taking alone
      const g = goldRamp(Math.min(0.72, 0.25 + rite.temp * 0.6 + rite.offering * 0.4));
      uniforms.uAccentColor.value.setRGB(g[0], g[1], g[2]);
    }
  });

  return (
    <mesh
      geometry={geometry}
      material={material}
      frustumCulled={false}
      {...(visible !== undefined ? { visible } : {})}
      {...(position !== undefined ? { position } : {})}
      {...(rotation !== undefined ? { rotation } : {})}
      {...(scale !== undefined ? { scale } : {})}
    />
  );
}
