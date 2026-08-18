// The in-shaft revelations. At the PRODUCT altitude the vein swells into a
// golden mass and the substance demonstrates its first mode, morphing through
// three product silhouettes (a sneaker, a perfume bottle, a ring). At the
// INTERFACE altitude the body breaks into four UI panels, a button, a card,
// an input and a toggle, rippling where the cursor rests. Presence follows the
// visitor's altitude, so the same objects bloom, hold and collapse as they
// pass, up or down, never cutting. Each reveal rides the crane at its own
// altitude so the forms sit at the camera's level while they bloom, instead of
// hanging below the frame the camera has already climbed past.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { IchorSubstance } from "./IchorSubstance";
import { PRODUCTS } from "./products";
import { clamp, rite, smooth } from "../rite";
import { INTERFACE_REVEAL, PRODUCT_REVEAL } from "../engines";

/** a soft bell of presence around a revelation altitude */
function presence(at: number, band = 0.06) {
  return 1 - Math.min(1, Math.abs(rite.altitude - at) / band);
}

/* ------------------------------------------------------------------ */
/* ProductMorphs : the swelling mass, cycling through three silhouettes */
/* ------------------------------------------------------------------ */

function ProductMorphs() {
  const root = useRef<THREE.Group>(null);
  const mass = useRef<THREE.Group>(null);
  const productGroups = useRef<(THREE.Group | null)[]>([]);
  const massGeo = useMemo(() => new THREE.IcosahedronGeometry(0.52, 32), []);
  const productGeos = useMemo(() => PRODUCTS.map((p) => p.make()), []);

  useEffect(
    () => () => {
      massGeo.dispose();
      productGeos.forEach((g) => g.dispose());
    },
    [massGeo, productGeos],
  );

  useFrame((state, dt) => {
    // ride the crane: the silhouettes bloom at the camera's own level, so the
    // visitor always sees the active form instead of the one already passed
    if (root.current) root.current.position.y = state.camera.position.y;

    const p = Math.max(0, presence(PRODUCT_REVEAL));
    // altitude-driven contiguous windows: the cycle runs only 0.28-0.34
    // (sneaker 0.28-0.30, bottle 0.30-0.32, ring 0.32-0.34), so the visitor
    // always catches a silhouette and the cycle never idles
    const CYCLE_LO = 0.28;
    const CYCLE_HI = 0.34;
    const tt = clamp((rite.altitude - CYCLE_LO) / (CYCLE_HI - CYCLE_LO));

    const g = mass.current;
    if (g) {
      g.scale.setScalar(Math.max(0.0001, 0.4 + p * 0.6));
      g.visible = p > 0.01;
      g.rotation.y += dt * 0.12 * p;
    }

    PRODUCTS.forEach((def, i) => {
      const grp = productGroups.current[i];
      if (!grp) return;
      // each silhouette owns a contiguous third, crossfading at the seams
      const ws = i / 3;
      const we = (i + 1) / 3;
      const act = smooth(ws, ws + 0.08, tt) * (1 - smooth(we - 0.08, we, tt));
      const s = def.s * (0.15 + 0.85 * act) * (0.2 + 0.8 * p);
      grp.scale.setScalar(Math.max(0.0001, s));
      grp.visible = p > 0.01 && act > 0.01;
      grp.rotation.y += dt * 0.22 * p;
    });
  });

  return (
    <group ref={root}>
      <group ref={mass} position={[0, 0, 0.15]} visible={false}>
        <IchorSubstance
          domain="sphere"
          geometry={massGeo}
          radius={0.52}
          drive={(t) => {
            const p = Math.max(0, presence(PRODUCT_REVEAL));
            t.swell = 0.35 + p * 0.5;
            t.flow = 0.3 + rite.flow * 0.25;
            t.product = p;
            t.accent = 0.5;
            t.turbulence = rite.reduced ? 0 : 0.25 * p;
          }}
        />
      </group>
      {PRODUCTS.map((def, i) => (
        <group
          key={i}
          ref={(el) => {
            productGroups.current[i] = el;
          }}
          position={[def.pos[0], def.pos[1], def.pos[2]]}
          rotation={def.rot}
          visible={false}
        >
          <IchorSubstance
            domain="solid"
            geometry={productGeos[i]!}
            radius={1}
            drive={(t) => {
              t.flow = 0.22;
              t.accent = 0.55;
              t.swell = 0.3;
              t.turbulence = rite.reduced ? 0 : 0.06;
            }}
          />
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* InterfaceMorphs : the body breaks into four rippling UI panels        */
/* ------------------------------------------------------------------ */

const PANELS = [
  { pos: [-1.0, 0.35, 0.6] as const, rot: [0, 0.18, -0.03] as const },
  { pos: [1.05, 0.55, 0.5] as const, rot: [0, -0.14, 0.02] as const },
  { pos: [-0.72, -0.45, 0.85] as const, rot: [0, 0.08, 0.01] as const },
  { pos: [0.85, -0.6, 0.8] as const, rot: [0, -0.22, -0.01] as const },
];

function InterfaceMorphs() {
  const root = useRef<THREE.Group>(null);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(1.4, 0.8, 48, 32), []);

  useEffect(() => () => planeGeo.dispose(), [planeGeo]);

  useFrame((state, dt) => {
    // ride the crane at the interface altitude so the panels stay framed
    if (root.current) root.current.position.y = state.camera.position.y;

    const p = Math.max(0, presence(INTERFACE_REVEAL));
    PANELS.forEach((_, i) => {
      const grp = groups.current[i];
      if (!grp) return;
      grp.scale.setScalar(Math.max(0.0001, 0.2 + 0.8 * p));
      grp.visible = p > 0.01;
    });
  });

  return (
    <group ref={root}>
      {PANELS.map((def, i) => (
        <group
          key={i}
          ref={(el) => {
            groups.current[i] = el;
          }}
          position={[def.pos[0], def.pos[1], def.pos[2]]}
          rotation={def.rot}
          visible={false}
        >
          <IchorSubstance
            domain="plane"
            geometry={planeGeo}
            radius={1}
            morphs={{ uiElement: i }}
            drive={(t) => {
              t.flow = 0.18;
              t.accent = 0.6;
              t.wave = 0.3;
              t.turbulence = rite.reduced ? 0 : 0.12;
            }}
          />
        </group>
      ))}
    </group>
  );
}

export function RevealMorphs() {
  return (
    <>
      <ProductMorphs />
      <InterfaceMorphs />
    </>
  );
}
