import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ICHOR } from "./glsl";
import { uni } from "./uni";
import { clamp, rite, selectPath, FORGE_Y, SHAFT_HEIGHT, THRESHOLDS, smooth } from "../rite";
import { IchorSubstance } from "../ichor/IchorSubstance";
import type { IchorUniforms, MorphTargets } from "../ichor/substance";

// A seal: the vein pools into a reservoir of the same liquid gold at each
// engine gate. Approaching heats and churns it; piercing stretches the pool
// toward the viewer into a membrane before the engine interior resolves.
function Seal({ index, at }: { index: number; at: number }) {
  const y = at * SHAFT_HEIGHT;
  const group = useRef<THREE.Group>(null);

  const poolGeo = useMemo(() => new THREE.RingGeometry(0.3, 1.5, 96, 4), []);
  const ringGeo = useMemo(() => new THREE.TorusGeometry(1.15, 0.035, 12, 128), []);
  const membraneGeo = useMemo(() => new THREE.CircleGeometry(1.2, 96), []);

  const drive = useCallback(
    (t: MorphTargets) => {
      const near = rite.nearIndex === index ? rite.nearSeal : 0;
      t.near = near;
      t.membrane = rite.nearIndex === index ? rite.membrane : 0;
      t.wave = 0.2 + near * 0.3;
      t.spike = 0.1 + near * 0.3;
      t.accent = 0.2 + near * 0.55 + rite.temp * 0.3;
      t.swell = 0;
      t.vortex = 0;
      t.offering = 0;
    },
    [index],
  );

  useFrame(({ camera }) => {
    if (!group.current) return;
    const dist = Math.abs(camera.position.y - y);
    const near = clamp(1 - dist / 4.5);
    group.current.visible = near > 0.001 && rite.bootDone > 0.2;
  });

  return (
    <group ref={group} position={[0, y, 0]}>
      <IchorSubstance
        domain="disc"
        geometry={poolGeo}
        radius={1.5}
        rotation={[-Math.PI / 2, 0, 0]}
        drive={drive}
      />
      <IchorSubstance
        domain="torus"
        geometry={ringGeo}
        radius={1.15}
        tube={0.035}
        rotation={[-Math.PI / 2, 0, 0]}
        drive={drive}
      />
      <IchorSubstance
        domain="disc"
        geometry={membraneGeo}
        radius={1.2}
        position={[0, 0, 0.02]}
        drive={drive}
      />
    </group>
  );
}

export function Seals() {
  return (
    <>
      {THRESHOLDS.map((t, i) => (
        <Seal key={t.label} index={i} at={t.at} />
      ))}
    </>
  );
}

// The choice: two discs beside the vein at the base, each a lens. Hover blooms
// one while the other dims; a chosen disc flares and a gold ring wraps through
// the vein as the other desaturates to platinum. The discs are their own gold
// shader: a bright heart fading to a warm rim, so they always read as lit gold
// medallions no matter which way they face.
const CHOICE_DISCS = [
  { id: "founder", x: -1.6 },
  { id: "engineer", x: 1.6 },
] as const;

// module scratch for the per-frame disc projections, never React state
const _discWorld = new THREE.Vector3();

const DISC_VERT = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISC_FRAG = /* glsl */ `
  precision highp float;
  uniform float uReveal, uHover, uChosen, uPlatinum, uBloom, uOtherBloom;
  varying vec2 vUv;
  void main(){
    vec2 p = vUv - 0.5;
    float r = length(p) * 2.0;
    // bright gold heart falling to a warm carved rim; the heart sits below
    // peak red so the hover bloom can lift it toward hot amber without ever
    // clipping to white
    vec3 gold = mix(vec3(0.82, 0.5, 0.15), vec3(0.32, 0.19, 0.055), smoothstep(0.15, 1.0, r));
    // the rim catches ember
    float rim = smoothstep(0.82, 1.0, r);
    gold += vec3(0.55, 0.27, 0.055) * rim * 0.5;
    // hover lifts the whole invitation
    gold += vec3(0.18, 0.14, 0.05) * uHover;
    // the portal blooms where the probe rests, and dims while its twin blooms
    gold += vec3(0.18, 0.16, 0.09) * uBloom;
    gold *= 1.0 - uOtherBloom * 0.5;
    // chosen burns temple gold and flares
    gold = mix(gold, vec3(0.95, 0.66, 0.24), uChosen * 0.5);
    // the other lens falls to platinum
    gold = mix(gold, vec3(0.62, 0.53, 0.4), uPlatinum * 0.75);
    gl_FragColor = vec4(gold * (0.35 + 0.65 * uReveal), 1.0);
  }
`;

function ChoiceDisc({ id, x }: { id: "founder" | "engineer"; x: number }) {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.CircleGeometry(0.55, 96), []);
  const hoverIndex = id === "founder" ? 1 : 2;
  const platinum = useRef(0);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uReveal: { value: 0 },
          uHover: { value: 0 },
          uChosen: { value: 0 },
          uPlatinum: { value: 0 },
          uBloom: { value: 0 },
          uOtherBloom: { value: 0 },
        },
        vertexShader: DISC_VERT,
        fragmentShader: DISC_FRAG,
      }),
    [],
  );

  useEffect(
    () => () => {
      mat.dispose();
      geo.dispose();
    },
    [mat, geo],
  );

  useFrame((state, rawDt) => {
    const g = group.current;
    if (!g) return;
    const rev = smooth(0, 0.6, rite.choiceReveal);
    const chosen = rite.path === id;
    const otherChosen = rite.path !== null && rite.path !== id;
    const hovered = rite.hovered === hoverIndex && !chosen;
    g.visible = rite.phase === "choice" && rev > 0.001;
    const s = 0.2 + 0.8 * rev;
    g.scale.setScalar(s * (chosen ? 1 + rite.choiceFlare * 0.12 : 1));
    g.position.z = 0.2 + rev * 0.15;
    const dt = Math.min(rawDt, 1 / 30);

    // portal bloom: how close the probe rests, projected through the camera,
    // eased so the twin dims and this one blooms as one continuous pour
    const cam = state.camera as THREE.PerspectiveCamera;
    _discWorld.set(x, 0.9, g.position.z).project(cam);
    const dx = _discWorld.x - rite.px;
    const dy = _discWorld.y - rite.py;
    const prox = clamp(smooth(0.45, 0.06, Math.sqrt(dx * dx + dy * dy)) + (hovered ? 0.45 : 0));
    const idx = id === "founder" ? 0 : 1;
    rite.discBloom[idx] += (prox - rite.discBloom[idx]) * (1 - Math.exp(-8 * dt));

    // the DOM label rides this disc, in CSS pixels
    rite.discLabel[idx * 2] = (_discWorld.x + 1) * 0.5 * window.innerWidth;
    rite.discLabel[idx * 2 + 1] = (1 - _discWorld.y) * 0.5 * window.innerHeight;
    rite.discLabelOn = rev > 0.01 ? 1 : 0;

    const u = uni(mat);
    u.uReveal.value = rev;
    u.uHover.value = rite.discBloom[idx];
    u.uChosen.value = chosen ? rite.choiceFlare : 0;
    platinum.current += ((otherChosen ? 1 : 0) - platinum.current) * (1 - Math.exp(-2.5 * dt));
    u.uPlatinum.value = platinum.current;
    u.uBloom.value = rite.discBloom[idx];
    u.uOtherBloom.value = rite.discBloom[1 - idx];
  });

  return (
    <group
      ref={group}
      position={[x, 0.9, 0.2]}
      onPointerOver={() => {
        rite.hovered = hoverIndex;
      }}
      onPointerOut={() => {
        if (rite.hovered === hoverIndex) rite.hovered = 0;
      }}
      onClick={(e) => {
        e.stopPropagation();
        selectPath(id);
      }}
    >
      <mesh geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}

// The seal ring: a gold torus that flares from the chosen disc, travels
// through the vein and dissolves as the lock completes.
function SealRing() {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => new THREE.TorusGeometry(0.55, 0.035, 12, 96), []);

  const drive = useCallback((t: MorphTargets, u: IchorUniforms) => {
    t.flow = 0.25;
    t.wave = 0.1;
    t.spike = 0.15;
    t.turbulence = 0;
    t.swell = 0;
    t.accent = 0.5;
    t.offering = 0;
    t.near = 0;
    t.membrane = 0;
    t.vortex = 0;
    u.uAccentColor.value.setRGB(1.0, 0.62, 0.19);
    u.uGlow.value = 16;
  }, []);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const flare = smooth(0, 0.35, rite.sealLock);
    g.visible = rite.phase === "choice" && rite.path !== null && flare > 0.001;
    // travel from the chosen disc through the vein: the ring closes over the
    // column exactly as the seal locks
    g.position.x = (rite.path === "founder" ? -1.6 : 1.6) * (1 - flare);
    g.scale.setScalar(0.2 + 1.25 * flare);
  });

  return (
    // the ring stands facing the camera: a flat horizontal ring would read as
    // a sliver from the birth camera and the flare would be lost
    <group ref={group} position={[0, 0.9, 0.06]} visible={false}>
      <IchorSubstance
        domain="torus"
        geometry={geo}
        radius={0.55}
        tube={0.035}
        drive={drive}
        fade={() => 1 - smooth(0.45, 1.0, rite.sealLock) * 0.8}
      />
    </group>
  );
}

export function ChoiceDiscs() {
  return (
    <>
      {CHOICE_DISCS.map((c) => (
        <ChoiceDisc key={c.id} id={c.id} x={c.x} />
      ))}
      <SealRing />
    </>
  );
}

// The offering: typed intention broken into ichor and drawn into the Forge
// sphere at the summit.
export function OfferingStream({ count = 1400 }: { count?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3.2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      pos[i * 3 + 2] = 1.6 + Math.random() * 0.4;
      seed[i * 3] = Math.random();
      seed[i * 3 + 1] = Math.random();
      seed[i * 3 + 2] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
    return g;
  }, [count]);

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uOffering: { value: 0 }, uPx: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute vec3 aSeed;
          uniform float uTime, uOffering, uPx;
          varying float vA;
          void main(){
            float k = clamp(uOffering * (0.55 + aSeed.x * 0.9), 0.0, 1.0);
            float e = k * k * (3.0 - 2.0 * k);
            vec3 p = position;
            // the answers stream into an orbit ring around the singularity,
            // then the whole disk collapses and is drawn in on the taking
            float ang = aSeed.z * 6.2831 + e * 11.0 + uTime * 0.2;
            float ringR = 1.4 + aSeed.y * 0.6;
            float lift = sin(aSeed.x * 6.2831 + e * 6.0) * (1.0 - e) * 0.9;
            vec3 target = vec3(cos(ang) * ringR, lift, sin(ang) * ringR);
            float pull = smoothstep(0.55, 1.0, e);
            target *= (1.0 - pull * 0.92);
            p = mix(p, target, e);
            vA = smoothstep(0.0, 0.15, uOffering) * (1.0 - e * 0.6);
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uPx * 8.0 / max(0.7, -mv.z) * (0.4 + aSeed.y);
          }
        `,
        fragmentShader: /* glsl */ `
          precision highp float;
          ${ICHOR}
          varying float vA;
          void main(){
            float d = length(gl_PointCoord - 0.5);
            gl_FragColor = vec4(ichor(0.55, 0.4) * 1.8, smoothstep(0.5, 0.0, d) * vA);
          }
        `,
      }),
    [],
  );

  const pts = useRef<THREE.Points>(null);

  useFrame(({ gl }) => {
    const u = uni(mat);
    u.uTime.value = rite.t;
    u.uOffering.value = rite.offering;
    u.uPx.value = gl.getPixelRatio();
    // the taking consumes the stream: the flash covers the final collapse,
    // so the particles hide the moment the offering completes and the
    // afterimage reads on the true void
    if (pts.current) pts.current.visible = rite.offering > 0.001 && rite.offering < 0.995;
  });

  return (
    <points
      ref={pts}
      frustumCulled={false}
      geometry={geo}
      material={mat}
      position={[0, FORGE_Y, 0]}
      visible={false}
    />
  );
}

export const sealProximity = (camY: number) => {
  let best = -1;
  let strength = 0;
  THRESHOLDS.forEach((t, i) => {
    const s = smooth(2.6, 0.2, Math.abs(camY - t.at * SHAFT_HEIGHT));
    if (s > strength) {
      strength = s;
      best = i;
    }
  });
  return { index: best, strength };
};
