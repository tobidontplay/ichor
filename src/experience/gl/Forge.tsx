// The Forge: the summit playground. The vein ends in a molten gold pool and the
// remaining ichor condenses into a sphere at eye level. One body, three
// presets. The sphere and its forms are the Ichor surface itself (seed,
// fSneaker / fBottle / fGemRing, the interface panel field and fTerrain,
// driven from surface/forge.ts); this file keeps the pool, the accretion
// disk and the miniature radar plane around it. PRODUCT stretches the sphere into a silhouette and melts the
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
import { rite, smooth, FORGE_Y } from "../rite";
import { IchorSubstance } from "../ichor/IchorSubstance";
import { easeForge, forgeBlend } from "../surface/forge";
import type { MorphTargets } from "../ichor/substance";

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

  // seen from below on the approach the pool's underside read as a dark disc
  // (a black wedge cut out of the gold halo); it fades in as the camera
  // rises to its rim instead
  const camY = useRef(-1e9);
  // (it now waits until the camera is level with the rim: a half-faded pool
  // seen from just below still drew a dark flat face across the seed bulb)
  const fade = useCallback(() => smooth(-0.1, 0.7, camY.current - (FORGE_Y - 2.4)), []);

  useFrame((state) => {
    camY.current = state.camera.position.y;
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
        <IchorSubstance domain="disc" geometry={geo} radius={3.0} drive={drive} fade={fade} />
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
            // the light swirls in curved arms around the singularity; the old
            // straight parallel bands read as wooden slats behind the shoe
            float ang = atan(vPos.y, vPos.x);
            float rr = length(vPos.xy);
            float arm = sin(ang * 5.0 - spin * 2.0 + rr * 4.5 + 1.6 * sin(ang * 2.0 + rr * 2.2 - spin * 0.7));
            float streaks = 0.72 + 0.28 * arm;
            float heat = 0.6 + uHeat * 0.5 + uOffering * 1.1;
            vec3 body = ichor(0.52, 0.28) * (0.4 + streaks * 0.6) * heat;
            // the inner edge burns white-hot only at the taking
            float inner = smoothstep(ri + 0.12, ri, r) * smoothstep(ri - 0.15, ri, r);
            body = mix(body, vec3(1.0, 0.95, 0.8), inner * uOffering * (0.6 + uHeat * 0.4));
            float outer = smoothstep(1.0, 0.7, r);
            body *= outer;
            // inside the ring the light falls off softly to a dim warm floor
            // instead of stopping at a hard edge, so the hole never reads as
            // a black disc (or a black wedge) cut out of the halo
            float hole = smoothstep(ri - 0.3, ri + 0.04, r);
            body *= mix(0.3, 1.0, hole);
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
        <ringGeometry args={[0.02, DISK_OUTER, 180, 8]} />
      </mesh>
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
    // outside the oval the plane is clear, not a dark card: the scan band
    // still reads faintly past the rim so the slice keeps its instrument
    float a = max(edge, (band + line) * 0.6 * smoothstep(0.62, 0.5, abs(p.x)));
    gl_FragColor = vec4(col * uFade, a * uFade);
  }
`;

function MiniScan() {
  const group = useRef<THREE.Group>(null);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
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
    easeForge(dt);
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
      <MiniScan />
    </>
  );
}
