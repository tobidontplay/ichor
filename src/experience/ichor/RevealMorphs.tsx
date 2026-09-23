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
import { clamp, goldRamp, rite, smooth } from "../rite";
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
    // altitude-driven contiguous windows: the cycle runs 0.28-0.40
    // (sneaker 0.28-0.32, bottle 0.32-0.36, ring 0.36-0.40), so each form
    // gets a full dwell and the visitor always catches a silhouette
    const CYCLE_LO = 0.28;
    const CYCLE_HI = 0.4;
    const tt = clamp((rite.altitude - CYCLE_LO) / (CYCLE_HI - CYCLE_LO));
    // full presence across the whole cycle so each silhouette dwells at full
    // scale, with soft edges before the sneaker window and after the ring;
    // the mass keeps the tight bell so the vein swell stays pinned at 0.28
    const pp = Math.min(smooth(0.25, 0.28, rite.altitude), 1 - smooth(0.4, 0.45, rite.altitude));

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
      // emerge from the column: the form grows out of the vein and settles
      // at its display offset, then melts back along the same path
      grp.position.set(
        def.pos[0] * act,
        def.pos[1] * act + (1 - act) * 0.2,
        0.45 + (def.pos[2] - 0.45) * act,
      );
      const s = def.s * (0.32 + 0.68 * act) * (0.3 + 0.7 * pp);
      grp.scale.setScalar(Math.max(0.0001, s));
      grp.visible = pp > 0.01 && act > 0.01;
      grp.rotation.y += dt * 0.22 * pp;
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

// the plates fan around the column far enough apart that each element reads
// as its own interface piece: button, card, form field, toggle. They still
// lean into the vein, so the fan reads as one spread surface, never four
// loose shards
const PANELS = [
  { pos: [-0.95, 0.35, 0.55] as const, rot: [0, 0.18, -0.03] as const },
  { pos: [0.95, 0.5, 0.45] as const, rot: [0, -0.14, 0.02] as const },
  { pos: [-0.8, -0.45, 0.75] as const, rot: [0, 0.08, 0.01] as const },
  { pos: [0.85, -0.55, 0.65] as const, rot: [0, -0.22, -0.01] as const },
];

function InterfaceMorphs() {
  const root = useRef<THREE.Group>(null);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const planeGeo = useMemo(() => new THREE.PlaneGeometry(1.4, 0.8, 48, 32), []);

  useEffect(() => () => planeGeo.dispose(), [planeGeo]);

  useFrame((state) => {
    // ride the crane at the interface altitude so the panels stay framed
    if (root.current) root.current.position.y = state.camera.position.y;

    const p = Math.max(0, presence(INTERFACE_REVEAL));
    PANELS.forEach((def, i) => {
      const grp = groups.current[i];
      if (!grp) return;
      // emerge from the column: each plate grows out of the vein and settles
      // at its offset, then melts back along the same path
      grp.position.set(def.pos[0] * p, def.pos[1] * p, 0.45 + (def.pos[2] - 0.45) * p);
      grp.scale.setScalar(Math.max(0.0001, 0.2 + 0.72 * p));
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
            accent={() => goldRamp(0.08 + i * 0.17)}
            drive={(t, u) => {
              t.flow = 0.18;
              t.accent = 0.6;
              t.wave = 0.3;
              t.turbulence = rite.reduced ? 0 : 0.12;
              // the plates read as interface matter: lifted probe floor and
              // four wide-apart amber shades across the fan. The glow stays
              // low so it fills the dark side without washing the shades into
              // one indistinguishable gold wall
              u.uVein.value = 0.4;
              u.uGlow.value = 0.18;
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
