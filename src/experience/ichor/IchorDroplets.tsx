// Solid gold droplets. The wordmark slab shatters into them, they hover as a
// swarm around the choice, and on ascent they converge into the vein.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { goldRamp, rite, smooth } from "../rite";
import { createIchorMaterial, createIchorUniforms, ICHOR_ENV } from "./substance";

const VOID_DARK = new THREE.Color("#140b04");
// the swarm shares the vein's gold ramp so the droplets read as the same
// substance as the column they merge into, never a brighter foreign yellow
const _accent = new THREE.Color();

const SWARM_Y = 0.85;
const SWARM_HALF = 0.55;

export function IchorDroplets({ count = 96 }: { count?: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);

  const substance = useMemo(() => {
    const u = createIchorUniforms();
    // smooth mirror beads: no displacement, warm etch
    u.uWave.value = 0;
    u.uSpike.value = 0;
    u.uFlow.value = 0;
    u.uTurbulence.value = 0;
    u.uFission.value = 0;
    u.uFreeze.value = 0;
    u.uMagnet.value = 0;
    u.uVortex.value = 0;
    u.uVoxel.value = 0;
    u.uTerrain.value = 0;
    u.uAccent.value = 0.5;
    u.uSwell.value = 0;
    u.uMagnetCenter.value = 0.62;
    const m = createIchorMaterial("sphere", u);
    return { m, u };
  }, []);

  const drops = useRef(
    Array.from({ length: count }, (_, i) => ({
      seed: i / count,
      angle: Math.random() * Math.PI * 2,
      radius: 0.9 + Math.random() * 1.5,
      speed: 0.14 + Math.random() * 0.34,
      dir: Math.random() > 0.5 ? 1 : -1,
      y: (Math.random() - 0.5) * SWARM_HALF,
      burst: Math.random() * 0.45,
    })),
  );
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useEffect(
    () => () => {
      substance.m.dispose();
      geometry.dispose();
    },
    [substance, geometry],
  );

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30);
    substance.u.uTime.value = state.clock.elapsedTime;
    // the swarm forms amber, then the gold comes up as the vein settles; the
    // suspended hold glows so the paused droplets read as gold in the black
    substance.m.envMapIntensity =
      ICHOR_ENV *
      (0.45 + 0.3 * smooth(0.4, 1.0, rite.shatter) + 0.45 * smooth(0.3, 1.0, rite.bootDone));
    // the trunk keeps a warm glow while it holds, then cools into the vein as
    // the camera climbs and the droplets dissolve into the column
    const climb = smooth(0.02, 0.16, rite.altitude);
    substance.u.uGlow.value =
      (0.4 * smooth(0.4, 1.0, rite.shatter) + 0.6 * smooth(0.3, 1.0, rite.bootDone)) * (1 - climb);
    // the same ramp as the vein's accent, so the swarm and the column are one
    const ramp = goldRamp(0.25 + rite.temp * 0.6 + rite.offering * 0.4);
    _accent.setRGB(ramp[0], ramp[1], ramp[2]);
    substance.u.uAccentColor.value.copy(_accent);
    const mesh = meshRef.current;
    if (!mesh) return;

    const t = rite.t;
    const shatter = rite.shatter;
    const form = rite.veinForm;

    for (let i = 0; i < count; i++) {
      const d = drops.current[i]!;
      let px = 0;
      let py = -200;
      let pz = 0;
      let s = 0.0001;
      let k = 0;

      if (!rite.reduced && shatter > 0.01) {
        // the burst: shards fly outward from the slab, then the swarm holds,
        // suspended in the black, before the vein forms
        const sc = smooth(0.0, 0.62, shatter + d.burst * 0.3);
        const r = d.radius * (0.12 + 0.88 * sc);
        // the spin dies as the burst settles, so the droplets pause, suspended
        const ang = d.angle + d.seed * 0.32 * sc + t * d.speed * d.dir * (1 - sc) * 0.4;
        const bob = (1 - sc) * Math.sin(t * 0.8 + d.seed * 13.0) * 0.07;
        px = Math.cos(ang) * r;
        py = SWARM_Y + d.y + bob;
        pz = Math.sin(ang) * r;
        s = (0.034 + d.seed * 0.026) * (0.3 + 0.7 * sc);
        k = 1;

        // as the vein pours, the held swarm spirals inward onto a gold trunk at
        // the choice altitude, the same width as the column it merges into
        const ck = smooth(0.0, 0.55, form);
        if (ck > 0.001) {
          const swirl = form * form * 2.2 * d.dir;
          const tr = 0.42 + 0.05 * Math.sin(d.seed * 40.0 + form * 6.0);
          const ang2 = d.angle + d.seed * 0.32 + swirl;
          const ts = (0.034 + d.seed * 0.026) * (0.4 + 0.6 * smooth(0.0, 0.5, form));
          px += (Math.cos(ang2) * tr - px) * ck;
          py += (SWARM_Y + d.y * (1 - form) - py) * ck;
          pz += (Math.sin(ang2) * tr - pz) * ck;
          s += (ts - s) * ck;
        }
      }

      // the trunk dissolves into the vein as the camera climbs; the same rate
      // clears any burst beads still suspended so none linger in the void
      s *= 1 - climb;
      k *= 1 - climb;

      dummy.position.set(px, py, pz);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.lerpColors(VOID_DARK, _accent, k);
      mesh.setColorAt(i, color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, substance.m, count]} frustumCulled={false} />
  );
}
