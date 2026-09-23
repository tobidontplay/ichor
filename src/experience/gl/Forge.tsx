// The Forge: the summit playground. The vein ends in a molten gold pool and the
// remaining ichor condenses into a sphere at eye level. One body, three
// presets. PRODUCT stretches the sphere into a silhouette and melts the
// product meshes out of it, a cycle button hands one silhouette to the next.
// INTERFACE flattens the sphere into a plate the UI panel settles on, a slider
// morphs it between button, card and input. TERRAIN collapses the sphere into
// an engraved relief the visitor can turn. Beside the body a miniature radar
// plane slices it at rite.forgeSlice, the same cyan-on-gold read as the
// Tomography Radar interior.
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE, ICHOR } from "./glsl";
import { uni } from "./uni";
import { expo, rite, smooth, FORGE_Y } from "../rite";
import { IchorSubstance } from "../ichor/IchorSubstance";
import { PRODUCTS } from "../ichor/products";
import type { MorphTargets } from "../ichor/substance";

/** eased preset blend, shared by the sphere, the scan plane and the pool */
const forgeBlend = { pP: 0, pI: 0, pT: 0 };
const forgeActs = [0, 0, 0];

/** uUIElement bands for the interface preset: button, card, input */
const UI_TARGETS = [0.25, 1.25, 2.25];

const FORGE_SPHERE_R = 1.15;

function easePresets(dt: number) {
  const b = forgeBlend;
  b.pP = expo(b.pP, rite.forge === 0 ? 1 : 0, 2.6, dt);
  b.pI = expo(b.pI, rite.forge === 1 ? 1 : 0, 2.6, dt);
  b.pT = expo(b.pT, rite.forge === 2 ? 1 : 0, 2.6, dt);
}

/* ------------------------------------------------------------------ */
/* The pool: the vein's terminus, molten gold beneath the sphere          */
/* ------------------------------------------------------------------ */

function ForgePool() {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.CircleGeometry(3.0, 160), []);

  const drive = useCallback((t: MorphTargets) => {
    t.vortex = rite.spiral + rite.offering * 0.8;
    t.accent = 0.4 + rite.offering * 0.5 + rite.spiral * 0.3;
    t.wave = 0.3 + rite.offering * 0.25;
    t.offering = rite.offering;
    t.near = 0;
    t.membrane = 0;
    t.swell = 0;
  }, []);

  useEffect(() => () => geo.dispose(), [geo]);

  useFrame(() => {
    if (!group.current) return;
    // the taking drains the pool up into the singularity: the drive churns
    // the surface harder while the whole disc shrinks away, and the instant
    // the flash hits the last of it is gone
    const drain = smooth(0.05, 1, rite.offering);
    group.current.visible = rite.spiral > 0.002 && rite.offering < 0.995;
    group.current.scale.setScalar(Math.max(0.0001, 1 - drain * 0.96));
    group.current.rotation.z = rite.t * 0.06;
  });

  return (
    <group ref={group} position={[0, FORGE_Y - 2.4, 0]} visible={false}>
      <group rotation={[0.42, 0, 0]}>
        <IchorSubstance domain="disc" geometry={geo} radius={3.0} drive={drive} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The accretion disk: the Forge's singularity begins to turn behind the
   body. It heats with every typed glyph (discHeat) and its inner edge runs
   white-hot only at the taking (offering).                            */
/* ------------------------------------------------------------------ */

const DISK_OUTER = 2.7;
const DISK_INNER = 1.45;

function ForgeDisk() {
  const group = useRef<THREE.Group>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uHeat: { value: 0 },
          uOffering: { value: 0 },
          uOuterR: { value: DISK_OUTER },
        },
        vertexShader: /* glsl */ `
          varying vec3 vPos;
          void main(){
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          ${ICHOR}
          uniform float uTime, uHeat, uOffering, uOuterR;
          varying vec3 vPos;
          void main(){
            float r = clamp(length(vPos.xy) / uOuterR, 0.0, 1.0);
            float ri = ${DISK_INNER} / uOuterR;
            float spin = uTime * (0.3 + uHeat * 0.6 + uOffering * 2.4);
            float streaks = 0.6 + 0.4 * sin(spin * 2.0 + vPos.x * 18.0 + vPos.y * 14.0);
            float heat = 0.6 + uHeat * 0.5 + uOffering * 1.1;
            vec3 body = ichor(0.52, 0.28) * (0.4 + streaks * 0.6) * heat;
            // the inner edge burns white-hot only at the taking
            float inner = smoothstep(ri + 0.12, ri, r);
            body = mix(body, vec3(1.0, 0.95, 0.8), inner * uOffering * (0.6 + uHeat * 0.4));
            float outer = smoothstep(1.0, 0.7, r);
            body *= outer;
            gl_FragColor = vec4(body, 1.0);
          }
        `,
      }),
    [],
  );

  const diskAnchor = useRef(new THREE.Vector3());

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    const u = uni(mat);
    u.uTime.value = rite.t;
    u.uHeat.value = rite.discHeat;
    u.uOffering.value = rite.offering;
    if (group.current) {
      // the singularity is the last thing consumed: the shader burns its
      // inner edge white-hot as the offering climbs, then the whole ring
      // drains and vanishes into the flash
      const drain = smooth(0.2, 1, rite.offering);
      group.current.visible = rite.spiral > 0.002 && rite.offering < 0.995;
      group.current.scale.setScalar(Math.max(0.0001, 1 - drain * 0.96));
      group.current.rotation.z = rite.t * (0.05 + rite.discHeat * 0.1);
    }
    // the offering sparks need the disk's screen anchor: project its center
    // so typed glyphs drift to the singularity itself, not a guessed point.
    // Zero the anchor while the spiral is gone so the terminal falls back to
    // its own centered target
    if (rite.spiral > 0.002) {
      diskAnchor.current.set(0, FORGE_Y + 0.15, 0).project(state.camera);
      rite.diskScreen[0] = ((diskAnchor.current.x + 1) / 2) * state.size.width;
      rite.diskScreen[1] = ((1 - diskAnchor.current.y) / 2) * state.size.height;
    } else {
      rite.diskScreen[0] = 0;
      rite.diskScreen[1] = 0;
    }
  });

  return (
    <group
      ref={group}
      position={[0, FORGE_Y + 0.15, 0]}
      rotation={[Math.PI / 2 - 0.42, 0, 0]}
      visible={false}
    >
      <mesh material={mat} frustumCulled={false}>
        <ringGeometry args={[DISK_INNER, DISK_OUTER, 180, 4]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The sphere: one body, three presets                                  */
/* ------------------------------------------------------------------ */

function ForgeSphere() {
  const group = useRef<THREE.Group>(null);
  const products = useRef<(THREE.Group | null)[]>([]);
  const panel = useRef<THREE.Group>(null);
  const sphereGeo = useMemo(() => new THREE.IcosahedronGeometry(FORGE_SPHERE_R, 64), []);
  const productGeos = useMemo(() => PRODUCTS.map((p) => p.make()), []);
  const panelGeo = useMemo(() => new THREE.PlaneGeometry(1.4, 0.8, 48, 32), []);

  useEffect(
    () => () => {
      sphereGeo.dispose();
      productGeos.forEach((g) => g.dispose());
      panelGeo.dispose();
    },
    [sphereGeo, productGeos, panelGeo],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    easePresets(dt);
    const b = forgeBlend;
    if (!group.current) return;

    // the body spirals up, collapses to nothing as the offering is taken
    const collapse = 1 - smooth(0.05, 1, rite.offering);
    group.current.scale.setScalar(Math.max(0.0001, collapse));
    group.current.visible = rite.spiral > 0.002;
    // terrain preset: the relief turns slowly and answers the pointer
    rite.forgeSpin += dt * 0.08 * b.pT;
    group.current.rotation.y = rite.forgeSpin;
    group.current.rotation.x = b.pT * (0.16 - rite.py * 0.09);
    group.current.rotation.z = b.pT * rite.px * 0.11;

    PRODUCTS.forEach((def, i) => {
      const active = b.pP > 0.5 && rite.forgeCycle === i ? 1 : 0;
      forgeActs[i] = expo(forgeActs[i]!, active, 3.4, dt);
      const grp = products.current[i];
      if (!grp) return;
      const act = forgeActs[i]!;
      const s = def.s * (0.12 + 0.88 * act) * (0.2 + 0.8 * b.pP);
      grp.scale.setScalar(Math.max(0.0001, s));
      grp.position.z = def.pos[2] + act * 0.3;
      grp.visible = b.pP > 0.02 && act > 0.02;
      grp.rotation.y += dt * 0.25 * act;
    });

    if (panel.current) {
      const s = (0.12 + 0.88 * b.pI) * 0.85;
      panel.current.scale.setScalar(Math.max(0.0001, s));
      panel.current.visible = b.pI > 0.02;
    }
  });

  const ui = UI_TARGETS[rite.forgeUi] ?? 0.25;

  return (
    <group ref={group} position={[0, FORGE_Y + 0.25, 0]} visible={false}>
      <IchorSubstance
        domain="sphere"
        geometry={sphereGeo}
        radius={FORGE_SPHERE_R}
        drive={(t) => {
          const b = forgeBlend;
          t.product = b.pP;
          t.uiElement = b.pI * ui;
          t.terrain = b.pT;
          t.vortex = rite.spiral * 0.7 + rite.offering * 1.1;
          t.offering = rite.offering;
          t.flow = 0.35 + rite.flow * 0.3;
          t.accent = 0.45 + rite.offering * 0.5;
          t.wave = 0.22 + rite.offering * 0.2;
          t.turbulence = rite.reduced ? 0 : 0.08 + rite.offering * 0.35;
        }}
      />
      {PRODUCTS.map((def, i) => (
        <group
          key={i}
          ref={(el) => {
            products.current[i] = el;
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
              t.flow = 0.2 + rite.flow * 0.2;
              t.accent = 0.5 + rite.offering * 0.4;
              t.swell = 0.28;
              t.turbulence = rite.reduced ? 0 : 0.05;
            }}
          />
        </group>
      ))}
      <group ref={panel} position={[0, 0.18, 0.55]} rotation={[0.04, 0.14, 0.02]} visible={false}>
        <IchorSubstance
          domain="plane"
          geometry={panelGeo}
          radius={1}
          drive={(t) => {
            t.uiElement = ui;
            t.flow = 0.18;
            t.accent = 0.6;
            t.wave = 0.3;
            t.turbulence = rite.reduced ? 0 : 0.1;
          }}
        />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* The miniature radar plane: slices the body at rite.forgeSlice         */
/* ------------------------------------------------------------------ */

const MINI_SCAN = /* glsl */ `
  precision highp float;
  ${NOISE}
  ${ICHOR}
  uniform float uTime, uSlice, uMode, uFade;
  varying vec2 vUv;
  void main(){
    vec2 p = vUv - 0.5;
    float strata;
    if (uMode < 0.5) {
      // product cross-section: concentric shells with seams
      float r = length(p * vec2(1.0, 1.3));
      strata = floor(fbm(vec3(r * 26.0, 0.0, 0.0)) * 5.0 + r * 16.0) / 5.0;
    } else if (uMode < 1.5) {
      // interface: fine flat stacks, rippling slow
      strata = floor(p.y * 26.0 + fbm(vec3(p.x * 7.0, uTime * 0.4, 0.0)) * 1.5) / 26.0;
    } else {
      // terrain: strata beds cut by fault lines
      float lay = floor(p.y * 14.0 + fbm(vec3(p.x * 2.5, uTime * 0.06, 0.0)) * 2.2);
      float fault = 1.0 - smoothstep(0.02, 0.07, abs(sin(p.x * 7.0 + p.y * 0.8) * 0.5));
      strata = lay / 14.0 + fault * 0.18;
    }
    vec3 body = ichor(min(0.45 + strata * 0.35, 0.6), 0.22 + strata * 0.3);
    float edge = smoothstep(0.5, 0.42, length(p / vec2(0.9, 0.94)));
    vec3 col = body * edge;
    // the scan band: cyan instrumentation moving with the slider
    float sy = p.y - (uSlice - 0.5);
    float band = (1.0 - min(1.0, abs(sy) * 8.0)) * 0.22;
    float line = (1.0 - min(1.0, abs(sy) * 120.0)) * 0.95;
    col += vec3(0.35, 0.95, 1.0) * (band + line);
    // frame ticks
    float tick = step(0.85, mod(p.x * 14.0 + 0.5, 1.0));
    col += vec3(0.3, 0.85, 0.95) * tick * edge * 0.12;
    gl_FragColor = vec4(col * uFade, 1.0);
  }
`;

function MiniScan() {
  const group = useRef<THREE.Group>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uSlice: { value: 0.5 },
          uMode: { value: 0 },
          uFade: { value: 0.7 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: MINI_SCAN,
      }),
    [],
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30);
    easePresets(dt);
    const u = uni(mat);
    u.uTime.value = rite.t;
    u.uSlice.value = rite.forgeSlice;
    u.uMode.value = forgeBlend.pP * 0.25 + forgeBlend.pI + forgeBlend.pT * 2;
    if (group.current) {
      group.current.visible = rite.spiral > 0.002 && rite.offering < 0.995;
      group.current.position.y = FORGE_Y + 0.1 - rite.offering * 0.4;
    }
  });

  return (
    <group
      ref={group}
      position={[2.8, FORGE_Y - 1.5, -0.3]}
      rotation={[0.06, -0.5, 0]}
      visible={false}
    >
      <mesh material={mat} frustumCulled={false}>
        <planeGeometry args={[1.7, 1.35, 1, 1]} />
      </mesh>
    </group>
  );
}

export function Forge() {
  return (
    <>
      <ForgePool />
      <ForgeDisk />
      <ForgeSphere />
      <MiniScan />
    </>
  );
}
