// The central vein: the ichor substance as a living column of solid liquid
// gold. The flow runs counter to travel so the ichor reads as rising on its
// own, the engine gates swell the column, and each pierce morphs the whole
// body before the engine interior takes over. At the in-shaft revelation
// heights the column bulges where the product mass and the UI panels bloom.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { IchorSubstance } from "../ichor/IchorSubstance";
import { SHAFT_HEIGHT, THRESHOLDS, clamp, rite } from "../rite";
import { INTERFACE_REVEAL, PRODUCT_REVEAL } from "../engines";

export function Vein() {
  const geometry = useMemo(
    () => new THREE.CylinderGeometry(0.34, 0.34, SHAFT_HEIGHT + 2, 96, 256, true),
    [],
  );

  const seals = useMemo(() => THRESHOLDS.map((t) => t.at), []);
  const veinGroup = useRef<THREE.Group>(null);

  // rite is mutable module state, not React state, so visibility must be driven
  // per frame: the mount-time visible prop would stay false forever
  useFrame(() => {
    const g = veinGroup.current;
    if (g) g.visible = rite.bootDone > 0.05;
  });

  return (
    <group ref={veinGroup} visible={false}>
      <IchorSubstance
        domain="cylinder"
        geometry={geometry}
        radius={0.34}
        height={SHAFT_HEIGHT + 2}
        seals={seals}
        position={[0, (SHAFT_HEIGHT - 2) / 2, 0]}
        drive={(t, u) => {
          // the column lifts its analytic probe floor to amber so it reads as
          // liquid gold, not a dark thread with a single glint
          u.uVein.value = 1;
          // reveal presence: a soft bell around each revelation altitude
          const pProduct = 1 - Math.min(1, Math.abs(rite.altitude - PRODUCT_REVEAL) / 0.06);
          const pInterface = 1 - Math.min(1, Math.abs(rite.altitude - INTERFACE_REVEAL) / 0.06);
          const p = Math.max(0, Math.max(pProduct, pInterface));
          t.bulge = p * 0.85;
          t.bulgeY = pInterface > pProduct ? INTERFACE_REVEAL : PRODUCT_REVEAL;
          t.wave = clamp(t.wave + p * 0.12);
          t.accent = clamp(t.accent + p * 0.1);
        }}
      />
    </group>
  );
}
