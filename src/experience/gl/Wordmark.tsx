// The birth of Ichor. A golden sphere gathers from the void, churns awake,
// then elongates into the engraved APOTHEOSIS wordmark plate: the sphere's own
// body flattens into the slab and the letters carve into the same substance,
// pouring in one by one. It holds, then collapses into the droplet swarm.
// One organism, one continuous gesture.

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { rite, smooth } from "../rite";
import { IchorSubstance } from "../ichor/IchorSubstance";
import { getWordmarkTexture } from "./wordmarkTexture";

function WordmarkBody() {
  const group = useRef<THREE.Group>(null);
  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1.12, 48), []);
  const wordmark = useMemo(() => getWordmarkTexture(), []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    // the sphere grows out of the gathering dust from a near-nothing seed, so
    // the birth reads as the dust building the body, then implodes fast on the
    // shatter so the droplet burst reads as its breakup, not a fade
    const base = 0.06 + 0.94 * rite.gather;
    const implode = 1 - smooth(0.0, 0.3, rite.shatter);
    g.scale.setScalar(base * implode);
    g.visible = rite.phase === "coalesce" && rite.coalesce > 0.01 && rite.shatter < 0.88;
    if (rite.wordmark > 0.001) wordmark.draw(rite.wordmarkReveal);
  });

  return (
    <group ref={group} position={[0, 0.85, 0]} visible={false}>
      <IchorSubstance
        domain="sphere"
        geometry={geometry}
        radius={1.12}
        envScale={() => 0.12 + 0.88 * smooth(0.4, 1.0, rite.bootDone)}
        drive={(t, u) => {
          const g = rite.gather;
          const wm = rite.wordmark;
          // calm while the dust builds the body: the churn only ramps once the
          // sphere has reached full size, then the wordmark stills it again
          const rest = smooth(0.8, 1.0, g) * (1 - smooth(0.0, 0.35, wm));
          t.wave = 0.16 + rest * 0.9;
          t.spike = 0.12 + rest * 0.55;
          t.accent = 0.3 + rest * 0.5;
          t.turbulence = g * 0.9;
          t.vortex = g * 0.4 * (1 - wm);
          t.swell = 0;
          t.flow = 0.45 * (1 - wm);
          // the body starts carrying the dust it is built from, bright motes on
          // the surface that persist until the gather has fully merged, then
          // resolve into smooth gold
          u.uGrain.value = 1 - smooth(0.55, 0.75, g);
          u.uWordmark.value = rite.wordmark;
          u.uWordmarkTex.value = wordmark.tex;
        }}
      />
    </group>
  );
}

export function Wordmark() {
  return <WordmarkBody />;
}
