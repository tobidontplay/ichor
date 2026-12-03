// The Ichor body renderer. One proxy cylinder, one raymarched SDF, one
// material. See surface.ts for the architecture and the form fields.
import { MARCH_RELAX } from "../gl/march";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE } from "../gl/glsl";
import { uni } from "../gl/uni";
import { FORGE_Y, rite } from "../rite";
import { easeForge, forgeActs, forgeBlend } from "./forge";
import { BODY, GOLD_F0, GOLD_RAMP, GOLD_LOOK, MOLTEN_CORE, SKIN, SLAB, VEIN } from "../core/tokens";
import { getWordmarkMask } from "./wordmarkMask";
import { MAX_GATES, MAX_RUNGS, surface } from "./surface";
import { mid, midAt } from "./middle";

/** the middle's screen slab, in its own scale: half width and half height */
export const SCREEN = { halfW: 0.84, halfH: 0.53, x: 1.08, z: 0.55 } as const;
const _c = new THREE.Vector3();

const ease = (k: number) => k * k * (3 - 2 * k);
const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** a stable 0..1 hash per droplet, uncorrelated with its place on the slab */
const hash = (x: number) => {
  const v = Math.sin(x * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const _head = new THREE.Vector3();
const _tail = new THREE.Vector3();

type Drop = {
  /** where the bead tears out of the slab */
  sx: number;
  sy: number;
  /** where it hangs in the black, as cylinder coordinates around the axis */
  hr: number;
  ha: number;
  hy: number;
  dir: number;
  phase: number;
};
/**
 * A droplet's position: torn out of the slab as it melts (shatter 0..1),
 * hanging in the black, then spiralling onto the axis (merge k 0..1).
 */
function dropAt(d: Drop, sh: number, k: number, t: number, out: THREE.Vector3) {
  const bob = Math.sin(t * 0.8 + d.phase) * 0.04;
  if (k <= 0) {
    const e = 1 - (1 - sh) * (1 - sh);
    const hx = Math.cos(d.ha) * d.hr;
    const hz = Math.sin(d.ha) * d.hr;
    return out.set(
      d.sx + (hx - d.sx) * e,
      d.sy + (d.hy - d.sy) * e + Math.sin(Math.PI * e) * 0.12 + bob * e,
      0.05 + (hz - 0.05) * e,
    );
  }
  const e = ease(k);
  const r = d.hr * (1 - e) + 0.05 * e;
  const a = d.ha + d.dir * e * 1.8;
  return out.set(Math.cos(a) * r, d.hy + bob * (1 - e) + e * 0.25, Math.sin(a) * r);
}

/** bounding radius of the proxy: the column plus the incoming droplets */
// ---- Acts 4 and 5: placing the carved forms -------------------------------
// The forms ride the crane: they bloom just right of the column at the
// camera's own level, so each one holds the frame for its whole window, and
// grow out of the axis as their presence rises.
const _ndc = new THREE.Vector3();
const ui = { press: 0, toggle: 0, hover: 0 };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function driveForms(u: any, camera: THREE.Camera, dt: number) {
  const s = surface;
  const gp = ease(Math.min(1, Math.max(0, s.productGrow)));
  const gi = ease(Math.min(1, Math.max(0, s.panelGrow)));
  const on = gp > 0.002 ? 1 : 0;
  u.uForm.value.set(s.forms[0] * on, s.forms[1] * on, s.forms[2] * on, s.forms[3]);
  const y = camera.position.y + 0.3;
  // beat one: the form grows out of the column and stays joined (0.08).
  // beat two: further scrolling frees it into open space (join to a hard min,
  // and the center is pushed far enough that a gap reads, for any active
  // product field)
  const det = midAt(rite.altitude).detach;
  u.uFormC.value.set(
    (0.95 + 0.75 * det) * gp,
    y,
    (0.45 + 0.4 * det) * gp,
    1.1 * (0.22 + 0.78 * gp),
  );
  // a slow turn that shows each product in the round, never edge on
  u.uFormSpin.value.set(-0.3 + 0.5 * Math.sin(rite.t * 0.42) + rite.px * 0.35, 0.16);
  let S = 0.78 * (0.3 + 0.7 * gi);
  u.uPanelC.value.set(0.42 * gi, y, 0.9 * gi, S);
  if (s.screenMode > 0.5) {
    // the screen grows sideways out of the column's flank, its left edge
    // staying inside the body, so the screen is always joined to the material
    S = 0.25 + 0.75 * gi;
    u.uPanelC.value.set(0.2 + (SCREEN.x - 0.2) * gi, y, SCREEN.z * gi, S);
    u.uScreen.value.set(1, SCREEN.halfW, SCREEN.halfH, s.wall);
    // project the full grown face to CSS pixels for the DOM screen that
    // rides on it (and for the mess that waits where it will grow)
    const P = { x: SCREEN.x, y, z: SCREEN.z };
    // the DOM covers the whole face, including the wall's swell, with a hair
    // of margin so no bare slab rim shows past it
    // (measured against stills: the rounded slab reads taller than its box
    // half height, so the DOM grows more in height than in width)
    const grow = 1 + 0.05 * s.wall;
    const hw = SCREEN.halfW * grow * 1.03;
    const hh = SCREEN.halfH * grow * 1.14;
    const fz = P.z + 0.05;
    _c.set(P.x - hw, P.y + hh, fz).project(camera);
    const x0 = (_c.x + 1) * 0.5 * window.innerWidth;
    const y0 = (1 - _c.y) * 0.5 * window.innerHeight;
    _c.set(P.x + hw, P.y - hh, fz).project(camera);
    const x1 = (_c.x + 1) * 0.5 * window.innerWidth;
    const y1 = (1 - _c.y) * 0.5 * window.innerHeight;
    mid.rect.x = x0;
    mid.rect.y = y0;
    mid.rect.w = x1 - x0;
    mid.rect.h = y1 - y0;
  } else u.uScreen.value.x = 0;

  // the Forge: at the summit the presets carve the seed instead
  easeForge(dt);
  const forgeOn = rite.spiral > 0.002 && gp < 0.002 && gi < 0.002;
  if (forgeOn) {
    const b = forgeBlend;
    const collapse = 1 - smooth01(0.05, 1, rite.offering);
    const a = forgeActs;
    const act = Math.max(a[0], a[1], a[2]) * b.pP * collapse;
    const sum = Math.max(1e-4, a[0] + a[1] + a[2]);
    u.uForm.value.set(
      act > 0.002 ? a[0] / sum : 0,
      act > 0.002 ? a[1] / sum : 0,
      act > 0.002 ? a[2] / sum : 0,
      b.pI * collapse > 0.002 ? 1 : 0,
    );
    const fy = FORGE_Y + 0.25;
    u.uFormC.value.set(0, fy, 0.95 * act, 1.3 * (0.15 + 0.85 * act));
    u.uFormSpin.value.set(rite.t * 0.25, 0.12);
    const pi = b.pI * collapse;
    // the Forge keeps its carved interface plate
    u.uScreen.value.x = 0;
    S = 0.85 * (0.12 + 0.88 * pi);
    u.uPanelC.value.set(0, fy + 0.18, 0.55 + 0.4 * pi, S);
  }
  // the climb animates the join from the attached 0.08 down to a hard
  // min; the summit playground keeps the wider liquid join
  const join = forgeOn ? 0.22 : gp > 0.002 ? 0.08 * (1 - det) : 0.22;
  u.uFormJoin.value = join;
  u.uFormMask.value = forgeOn ? 0.05 : gp > 0.002 ? Math.max(join, 0.05) : 0.05;
  // which interface element the Forge's slider emphasises: button pressed,
  // card rippled, or field with its caret
  const forgePick = forgeOn ? rite.forgeUi : -1;

  // the cursor on the panel: cast it into the panel's plane
  const k = Math.min(1, dt * 10);
  let lx = 9;
  let ly = 9;
  if (gi > 0.002) {
    _ndc.set(rite.px, rite.py, 0.5).unproject(camera).sub(camera.position).normalize();
    const pz = u.uPanelC.value.z + 0.05 * S;
    if (Math.abs(_ndc.z) > 1e-4) {
      const t = (pz - camera.position.z) / _ndc.z;
      lx = (camera.position.x + _ndc.x * t - u.uPanelC.value.x) / S;
      ly = (camera.position.y + _ndc.y * t - u.uPanelC.value.y) / S;
    }
  }
  const onPanel = Math.abs(lx) < 1.15 && Math.abs(ly) < 0.77 ? 1 : 0;
  ui.hover += (onPanel - ui.hover) * k;
  const onButton = Math.abs(lx - 0.5) < 0.36 && Math.abs(ly - 0.38) < 0.11 ? 1 : 0;
  ui.press +=
    (Math.max(onButton, forgePick === 0 ? 0.5 + 0.5 * Math.sin(rite.t * 3) : 0) - ui.press) * k;
  // the toggle follows the cursor across its track, and flips by itself
  // when the cursor is elsewhere, so it always reads as a switch
  const onToggle = Math.abs(lx - 0.5) < 0.24 && Math.abs(ly + 0.3) < 0.12;
  const auto = Math.sin(rite.t * 1.2) > 0 ? 1 : 0;
  const want = onToggle ? (lx > 0.5 ? 1 : 0) : auto;
  ui.toggle += (want - ui.toggle) * Math.min(1, dt * 7);
  if (forgePick === 1 && ui.hover < 0.5) {
    lx = -0.5;
    ly = 0.1;
  }
  u.uPtr.value.set(lx, ly);
  const caret = forgePick === 0 ? 0 : Math.sin(rite.t * 5.2) > -0.2 ? 1 : 0;
  const ripple = forgeOn
    ? Math.max(ui.hover, forgePick === 1 ? 1 : 0) * forgeBlend.pI
    : ui.hover * gi;
  u.uUi.value.set(ui.toggle, ui.press, caret, ripple);
}

const smooth01 = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The seed at the summit and the Forge's terrain relief
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function driveForge(u: any, approach: number, reduced: boolean) {
  const b = forgeBlend;
  const forgeOn = rite.spiral > 0.002 ? 1 : 0;
  const collapse = 1 - smooth01(0.05, 1, rite.offering);
  // the seed gathers as the summit nears and holds through the Forge; the
  // presets melt it into their forms, the taking collapses it to nothing
  const gather = Math.max(approach, forgeOn * smooth01(0.0, 0.3, rite.spiral));
  const form = forgeOn * Math.max(b.pP * 0.55, b.pI * 0.7, b.pT * 0.92);
  const R = 1.15 * gather * (1 - form) * collapse;
  u.uApproach.value.set(approach * (reduced ? 0.5 : 1), FORGE_Y + 0.25, R, gather * collapse);
  const tAmt = forgeOn * b.pT * collapse;
  u.uTerrain.value.set(tAmt, rite.forgeSpin, 0.16 - rite.py * 0.09 + 0.35, rite.px * 0.11);
}

// The column's widest possible radius and the reach of every active form,
// measured around the axis. Both are conservative bounds of the shader's own
// fields, so skipping work outside them never changes a pixel.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function reach(u: any) {
  const s = surface;
  let swell = 0;
  // swells can overlap at one height, so they add
  for (const sw of s.swells) swell += Math.max(0, sw.amount);
  let rung = 0;
  for (const r of s.rungs) rung = Math.max(rung, r.amount);
  // base 0.45 * radius, swells, bulge (up to 0.24), skin ripples (0.13 plus
  // the raw term), meander (0.042), vertebrae, collars and the approach twist
  const colR =
    0.45 * s.radius * (1 + swell) * 1.24 + 0.19 + 0.045 + 0.03 * s.vertebrae + 0.085 * rung + 0.075;
  u.uColR.value = colR;
  let r = colR + 0.05;
  const birthOn = rite.gather > 0.001 && rite.shatter < 0.999;
  // the bare beating thread (Act 0) sits well inside the column's reach; the
  // dust, the sphere and the droplets need the full bound
  const bareThread =
    s.thread > 0.001 && rite.gather <= 0.001 && rite.shatter <= 0 && s.birth <= 0.001;
  if (!bareThread && (birthOn || s.birth < 0.999)) r = BOUND_R;
  for (let i = 0; i < 2; i++) {
    const l = u.uLobe.value[i];
    if (l.w > 0.001) r = Math.max(r, Math.abs(l.x) + Math.hypot(l.z, 0) + l.w * 1.2 + 0.25);
  }
  const se = u.uSeal.value;
  if (se.w > 0.001) r = Math.max(r, Math.abs(se.x) + se.z + 0.1);
  for (const g of s.gates) if (g.amount > 0.001) r = Math.max(r, 0.45 + g.amount + 0.15);
  const f = u.uForm.value;
  if (f.x + f.y + f.z > 0.001) {
    const c = u.uFormC.value;
    r = Math.max(r, Math.hypot(c.x, c.z) + c.w * 1.1);
  }
  if (f.w > 0.001) {
    const c = u.uPanelC.value;
    r = Math.max(r, Math.hypot(c.x, c.z) + c.w * 1.6);
  }
  const ap = u.uApproach.value;
  if (ap.z > 0.001) r = Math.max(r, ap.z * 1.15 + 0.25);
  const te = u.uTerrain.value;
  if (te.x > 0.001) r = Math.max(r, 1.35 * te.x + 0.5);
  u.uReach.value = Math.min(BOUND_R, r);
}

const BOUND_R = 2.75;
const DROPLETS = 12;

const v3 = (c: readonly [number, number, number]) => new THREE.Vector3(c[0], c[1], c[2]);

const VERT = /* glsl */ `
  varying vec3 vWorld;
  void main(){
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vWorld;

  uniform float uTime, uBirth, uPolish, uTemp, uFlow, uGlow, uRadius, uFade, uTintAmt;
  uniform float uFlowSpeed, uBottom, uTop, uBoundR;
  uniform float uReach;       // radius around the axis holding every active form
  uniform float uRelax;       // 1: near-full steps far from every surface (opt-in)
  uniform float uColR;        // the column's widest possible radius this frame
  uniform vec4 uW;            // column, sphere, ring, panel
  uniform vec3 uAnchor, uTint;
  uniform vec3 uSwell[3];     // y, amount, width
  uniform vec4 uGoldLook;     // saturation, metal sheen, shoulder knee, shoulder strength
  uniform vec3 uF0, uPlat, uAmber, uHot, uMolten, uVeinCream, uVeinDeep;
  uniform vec4 uDrop[${DROPLETS}];  // xyz, radius (0 = absent)
  uniform vec3 uDropTail[${DROPLETS}]; // the point each bead trails back to
  // Act 1 birth body: the gathered sphere, the APOTHEOSIS slab, the melt
  uniform float uGather, uChurn, uSlab, uShatter, uSlabY, uSphereR, uCarve, uGrain;
  uniform vec2 uSkin;         // the birth skin: fbm swell, ridged crumple
  uniform vec4 uForm;         // Act 4 and 5 forms: sneaker, bottle, ring, interface panel
  uniform vec4 uFormC;        // product center xyz, product scale
  uniform float uFormJoin;    // smin radius of the product into the column; 0 is a hard min
  uniform float uFormMask;    // how far the form's own color covers the join
  uniform vec4 uPanelC;       // panel center xyz, panel scale
  uniform vec2 uFormSpin;     // product yaw, product pitch
  uniform vec2 uPtr;          // the cursor on the panel, panel-local
  uniform vec4 uUi;           // toggle 0..1, button press, caret on, pointer presence
  uniform vec4 uLobe[2];      // Act 2 lenses: xyz, radius (0 = absent)
  uniform vec2 uLobeHeat, uLobeGlow;
  uniform float uTether, uVert;
  uniform vec4 uSeal;         // seal ring: x, y, radius, amount
  uniform float uSealTube;    // seal ring tube scale: 0 at birth and dissolve, else 1
  uniform vec2 uRung[${MAX_RUNGS}];  // Act 3 collars: y, amount
  uniform vec2 uGate[${MAX_GATES}];  // Act 3 gate pools: y, amount
  uniform vec4 uApproach;     // Act 7 and the Forge: column twist, seed y, seed radius, neck
  uniform vec4 uFormTint;     // the carved form's own color: rgb, how far it leaves gold
  uniform vec4 uScreen;       // middle screen slab: mode, half width, half height, wall swell
  uniform vec3 uThread;       // Acts 0 and 1: thread presence, heartbeat 0..1, pulse phase 0..1
  uniform vec4 uTerrain;      // Forge terrain relief: amount, yaw, pitch, roll
  uniform vec4 uSlabDim;      // half width, half height, half depth, rounding
  uniform sampler2D uMask;    // the carved letters, alpha
  uniform mat4 uViewProj;

  ${NOISE}

  vec3 gold(float t){
    t = clamp(t, 0.0, 1.0);
    return t < 0.5 ? mix(uPlat, uAmber, t / 0.5) : mix(uAmber, uHot, (t - 0.5) / 0.5);
  }

  float smin(float a, float b, float k){
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  // ---- shape fields ---------------------------------------------------------

  // the column: a vertical liquid filament that condenses out of dust, then
  // settles into a polished cylinder whose skin flows upward
  float fColumn(vec3 p){
    float y = p.y;
    // far from the axis the skin's detail cannot matter: the distance to the
    // column's widest possible radius is a safe step, and skips the noise
    float far = length(p.xz) - uColR;
    // only past every smooth union's blend radius (largest k is 0.3): nearer
    // than that the shortcut would change the blend and draw a seam
    if (far > 0.36) return max(far, max(uBottom - y, y - uTop));
    float u = y - uTime * uFlowSpeed * uFlow;
    float r = 0.45 * uRadius;
    for (int i = 0; i < 3; i++){
      vec3 s = uSwell[i];
      if (s.y > 0.0001) r *= 1.0 + s.y * exp(-pow((y - s.x) / s.z, 2.0));
    }
    // birth: thickness arrives unevenly along the axis, so droplets bead up
    // first and the beads fuse into one continuous body as the merge ends
    float b = uBirth;
    if (b < 0.999){
      float h = clamp(0.5 + 0.9 * vnoise(vec3(0.0, u * 1.35, 3.7)), 0.0, 1.0);
      float fill = smoothstep(0.0, 1.0, b * 1.55 - h * 0.55);
      // below a hair's width there is no body yet, only the gathering dust
      r = r * fill - 0.006 * (1.0 - b);
    }
    // Act 3: vertebra ridges fixed in the world, so the climb reads as travel
    // past them while the skin keeps flowing upward, and a raised collar at
    // each act altitude (the ladder's rungs)
    if (uVert > 0.001){
      float ph = fract(y / 1.15) - 0.5;
      r += uVert * 0.028 * exp(-ph * ph * 60.0);
    }
    for (int i = 0; i < ${MAX_RUNGS}; i++){
      vec2 g = uRung[i];
      if (g.y > 0.001){
        float dy = y - g.x;
        r += g.y * 0.085 * exp(-dy * dy * 90.0);
      }
    }
    // Act 7: near the summit the column twists into three rising strands and
    // narrows into the neck that feeds the Forge's seed
    if (uApproach.x > 0.001){
      float top = smoothstep(uApproach.y - 7.0, uApproach.y - 0.8, y);
      float ang = atan(p.z, p.x);
      r += uApproach.x * top * 0.07 * sin(ang * 3.0 + y * 2.2 - uTime * 1.4);
      r *= 1.0 - uApproach.x * 0.45 * smoothstep(uApproach.y - 3.0, uApproach.y - 0.6, y);
    }
    // The living skin. The body is a poured liquid, never a clean capsule:
    // slow bulges and necks travel up it (it is thicker in places and
    // pinches in others), the whole column meanders a little off its axis,
    // and the surface is pitted and ridged at three scales. Everything
    // rides u, so the shape flows upward with the gold inside it.
    vec2 q = p.xz / max(length(p.xz), 1e-4);
    float raw = 1.0 - uPolish;
    float settled = smoothstep(0.35, 1.0, uBirth);
    float bulge = 0.13 * sin(u * 0.85 + 1.4 * sin(u * 0.29 + uTime * 0.21))
                + 0.07 * sin(u * 1.9 + 2.0 + 1.6 * sin(u * 0.61))
                + 0.04 * sin(u * 4.3 - uTime * 0.5);
    r *= 1.0 + bulge * settled;
    // the lump of each bulge is not round: it leans toward one side
    float lean = vnoise(vec3(q * 1.1, u * 0.45 + 7.0));
    float rip = 0.075 * lean
              + 0.022 * vnoise(vec3(q * 2.6, u * 0.9 - uTime * 0.12))
              + 0.014 * vnoise(vec3(q * 7.0, u * 2.0))
              + 0.007 * vnoise(vec3(q * 19.0, u * 4.5))
              + raw * 0.05 * vnoise(vec3(q * 1.6, u * 2.1));
    r += rip * smoothstep(0.0, 0.2, r);
    vec2 off = settled * vec2(0.03 * sin(u * 0.52 + 1.0), 0.03 * cos(u * 0.41 + 2.3));
    float d = length(p.xz - off) - r;
    // the column ends at the shaft's floor and roof
    d = max(d, max(uBottom - y, y - uTop));
    return d;
  }

  float fSphere(vec3 p){
    vec3 q = p - uAnchor;
    float u = q.y - uTime * uFlowSpeed * uFlow;
    return length(q) - 1.0 + 0.02 * vnoise(vec3(q.xz * 2.0, u * 2.0));
  }

  float fRing(vec3 p){
    vec3 q = p - uAnchor;
    vec2 t = vec2(length(q.xy) - 0.85, q.z);
    return length(t) - 0.2;
  }

  float fPanel(vec3 p){
    vec3 q = abs(p - uAnchor) - vec3(1.1, 0.7, 0.05);
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.04;
  }

  float sdCapsule(vec3 p, vec3 a, vec3 b, float r){
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }
  float sdEll(vec3 p, vec3 r){
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / max(k1, 1e-4);
  }

  // Act 2: a lens budded from the column, a domed disc facing the camera with
  // a raised rim, held on a liquid tether that keeps it part of the body
  float fLobe(vec3 p, vec4 L){
    vec3 q = p - L.xyz;
    float rr = L.w;
    float u = q.y - uTime * uFlowSpeed * 0.6;
    float lens = sdEll(q, vec3(rr, rr, rr * 0.3));
    vec2 t = vec2(length(q.xy) - rr * 0.92, q.z);
    float rim = length(t) - rr * 0.085;
    float d = smin(lens, rim, rr * 0.12);
    d += 0.006 * vnoise(vec3(q.xy * 3.0, u * 1.5));
    float teth = sdCapsule(p, vec3(0.0, L.y, 0.0), L.xyz,
      uTether * (0.6 + 0.4 * smoothstep(0.0, 0.9, abs(q.x) / max(abs(L.x), 0.01))));
    return smin(d, teth, 0.14);
  }

  // the seal ring: stands facing the camera and travels onto the column
  float fSeal(vec3 p){
    vec3 q = p - vec3(uSeal.x, uSeal.y, 0.06);
    vec2 t = vec2(length(q.xy) - uSeal.z, q.z);
    // the tube is born from nothing and thins back to nothing (uSealTube is 1
    // for the whole seal, so only the birth and the dissolve change it)
    return length(t) - max(0.035 * uSeal.z / 0.55, 0.012) * uSealTube;
  }

  // Act 3: a gate pool, the column spreading into a thin reservoir disc
  float fGate(vec3 p, vec2 g){
    vec3 q = p - vec3(0.0, g.x, 0.0);
    float rr = 0.45 + g.y * 1.0;
    vec2 dd = vec2(length(q.xz) - rr, abs(q.y) - 0.025 * g.y);
    float disc = min(max(dd.x, dd.y), 0.0) + length(max(dd, 0.0)) - 0.03;
    vec2 t = vec2(length(q.xz) - rr, q.y);
    float lip = length(t) - 0.04 * g.y;
    return smin(disc, lip, 0.05);
  }

  // Act 7 and the Forge: the seed, a slow churning sphere the column pours
  // into at the summit; the Forge presets carve it into their forms
  float fSeed(vec3 p){
    vec3 q = p - vec3(0.0, uApproach.y, 0.0);
    float R = uApproach.z;
    float lq = length(q);
    float d = lq - R;
    if (d < 0.3) d -= 0.06 * min(R, 1.0) * vnoise(q * 2.4 + vec3(0.0, uTime * 0.5, 0.0));
    if (uApproach.w > 0.001){
      float neck = sdCapsule(p, vec3(0.0, uApproach.y - 3.0, 0.0), vec3(0.0, uApproach.y, 0.0), 0.16 * uApproach.w);
      d = smin(d, neck, 0.25);
    }
    return d;
  }

  mat2 rot2(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

  // the Forge's TERRAIN preset: the seed collapses into an engraved relief,
  // a ridged heightfield on a round plinth that turns and answers the cursor
  float terrainH(vec2 xz){
    float h = 0.0;
    float a = 0.5;
    vec2 f = xz * 1.3 + vec2(3.1, 1.7);
    for (int i = 0; i < 4; i++){
      h += a * (1.0 - abs(2.0 * vnoise(vec3(f, 2.3))));
      f = rot2(0.6) * f * 2.03;
      a *= 0.5;
    }
    return h;
  }
  float fTerrain(vec3 p){
    vec3 q = p - vec3(0.0, uApproach.y, 0.0);
    float R = 1.35 * uTerrain.x;
    float bound = length(q) - R - 0.35;
    if (bound > 0.2) return bound;
    q.xz = rot2(uTerrain.y) * q.xz;
    q.yz = rot2(uTerrain.z) * q.yz;
    q.xy = rot2(uTerrain.w) * q.xy;
    float h = (terrainH(q.xz) - 0.45) * 0.42 * uTerrain.x;
    // the relief fades to a clean rim at the plinth's edge
    h *= smoothstep(R, R * 0.6, length(q.xz));
    float top = (q.y - h) * 0.55;
    float bot = -q.y - 0.16 * uTerrain.x;
    float side = length(q.xz) - R;
    float d = max(max(top, bot), side);
    return d;
  }

  // a molten bead stretched into a teardrop along its own path: full radius
  // at the head, tapering to a thin tail behind it, so it pours into the
  // column as liquid instead of landing as a sphere
  float fDrop(vec3 p, vec4 dr, vec3 tail){
    vec3 ba = tail - dr.xyz;
    float h = clamp(dot(p - dr.xyz, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
    return length(p - dr.xyz - ba * h) - dr.w * mix(1.0, 0.38, sqrt(h));
  }

  // the carved letters, sampled across the slab's face
  float letterMask(vec3 p){
    vec2 uv = vec2(p.x / uSlabDim.x, (p.y - uSlabY) / uSlabDim.y) * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
    // the letters are cut by hand into rough metal: their edges are worn and
    // uneven, never a clean font outline
    uv += vec2(vnoise(p * 38.0), vnoise(p * 38.0 + 11.3)) * vec2(0.0035, 0.012);
    return texture2D(uMask, uv).a;
  }

  // a soft halo around the letters, so each cut sits in its own dark outline
  float letterHalo(vec3 p){
    vec3 dx = vec3(0.035, 0.0, 0.0);
    vec3 dy = vec3(0.0, 0.03, 0.0);
    return max(max(letterMask(p + dx), letterMask(p - dx)), max(letterMask(p + dy), letterMask(p - dy)));
  }

  // The previous build's living sphere skin: an fbm swell plus a ridged
  // crumple and a fine hammered crinkle, all riding the sphere's direction,
  // so the gathering body is a crumpled molten mass that ripples as it forms.
  // Returns the displacement relative to the radius.
  float birthSkin(vec3 dir){
    vec3 fp = dir * 1.7 + vec3(0.0, uTime * 0.45, uTime * 0.2);
    float w = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++){ w += a * vnoise(fp); fp *= 2.02; a *= 0.5; }
    vec3 rp = dir * 2.3 + vec3(uTime * 0.3);
    float r = 0.0;
    a = 0.5;
    for (int i = 0; i < 3; i++){ r += a * (1.0 - abs(2.0 * vnoise(rp))); rp *= 2.13; a *= 0.5; }
    float crinkle = vnoise(dir * 9.0 + vec3(0.0, uTime * 0.25, 0.0)) + 0.5 * vnoise(dir * 21.0);
    return 2.0 * w * uSkin.x + (r - 0.62) * uSkin.y + crinkle * 0.05 * (uSkin.x + uSkin.y);
  }

  // hammered metal: the slab keeps a rough, beaten face, never a smooth plank
  float hammered(vec3 q){
    return vnoise(q * 5.0) * 0.55 + vnoise(q * 12.0 + 3.1) * 0.3 + vnoise(q * 29.0 + 7.7) * 0.15;
  }

  // The birth body of Act 1: the dust gathers into a churning sphere, which
  // flattens and stretches sideways into the slab; the letters are carved into
  // its face, then the slab melts apart into the droplets.
  float fBirth(vec3 p){
    vec3 q = p - vec3(0.0, uSlabY, 0.0);
    float R = uSphereR * (0.06 + 0.94 * uGather) * (1.0 + 0.03 * uThread.y * uThread.x);
    float lq = length(q);
    // the crumpled skin can swell the sphere by at most this fraction; rays
    // still outside that shell take the plain sphere distance (cheap and safe)
    float shell = 0.75 * (uSkin.x + uSkin.y) + 0.06;
    float far = lq - R * (1.0 + shell);
    float ds = far;
    if (far < 0.45){
      float h = birthSkin(q / max(lq, 1e-4));
      // the skin breaks the field's Lipschitz bound: march it at half speed,
      // and hand off to the plain shell distance smoothly so the slab, which
      // blends with this field, never inherits a seam at the hand-off radius
      float near = (lq - R * (1.0 + h)) * 0.5;
      ds = mix(near, far, smoothstep(0.15, 0.45, far));
    }
    // the slab is the old build's long lens: an ellipsoid stretched sideways.
    // As it melts it thins and draws in, so the field stays a true distance
    // and the droplets read as the slab's own gold running out of it
    float melt = smoothstep(0.0, 0.75, uShatter);
    vec3 rad = uSlabDim.xyz * vec3(1.0 - 0.75 * melt, 1.0 - 0.9 * melt, 1.0 - 0.85 * melt);
    float k0 = length(q / rad);
    float k1 = length(q / (rad * rad));
    float db = k0 * (k0 - 1.0) / max(k1, 1e-4);
    // the surface detail only matters near the surface: far steps skip it
    bool nearSlab = db < 0.3;
    if (nearSlab){
      db += 0.008 * vnoise(q * 3.0 + uTime * 0.3);
      // the beaten face: it is strongest while the slab holds, gone in the melt
      db += 0.032 * hammered(q + vec3(0.0, 0.0, uTime * 0.02)) * (1.0 - melt) * smoothstep(0.3, 1.0, uSlab);
    }
    float d = mix(ds, db, smoothstep(0.0, 1.0, uSlab));
    if (!nearSlab && d > 0.3) return d;
    // the letters are cut into the slab's front face
    float cw = smoothstep(0.6, 1.0, uSlab);
    if (cw > 0.001 && q.z > 0.0){
      d += uCarve * letterMask(p) * cw * smoothstep(0.02, 0.12, q.z);
    }
    // the melt also breaks the thinning lens into uneven blobs
    if (melt > 0.0){
      float n = vnoise(q * 3.1 + vec3(0.0, uTime * 0.6, 0.0));
      d += melt * 0.06 * (0.5 + 0.5 * n);
    }
    return d;
  }

  // The thread's living bend (shared with the dust that sticks to it, see
  // IchorDust.tsx): two slow waves of give along its length, so the seed
  // reads as a strand hanging in a current rather than a rigid pole. It
  // stays centred where the mass gathers on it, and straightens as the
  // column condenses around it.
  vec2 threadSway(float y, float t, float mass, float birth){
    vec2 s = vec2(0.045 * sin(y * 1.25 - t * 0.85) + 0.02 * sin(y * 2.9 + t * 1.4 + 1.3),
                  0.03 * cos(y * 0.95 + t * 0.7) + 0.012 * sin(y * 2.3 - t * 1.1));
    float hold = 1.0 - mass * exp(-pow((y - ${SLAB.y.toFixed(2)}) / 1.1, 2.0));
    return s * hold * (1.0 - birth);
  }

  // ---- Acts 0 and 1: the beating thread ---------------------------------------
  // One thin strand of the same gold on the axis, alive before any input: it
  // sways a little, swells and glows on the heartbeat, and a pulse runs up it
  // on every beat. It tapers out before the frame edges so it reads as a
  // living thread, not a rule. The specks, the mass and the column all
  // gather onto it.
  float fThread(vec3 p){
    float y = p.y;
    float span = smoothstep(-1.15, -0.05, y) * smoothstep(3.6, 2.4, y);
    float yb = -0.85 + uThread.z * 4.4;
    float bead = exp(-pow((y - yb) / 0.2, 2.0)) * (1.0 - smoothstep(0.75, 1.0, uThread.z));
    float r = (0.0065 * (1.0 + 0.6 * uThread.y) + 0.009 * bead * (0.4 + 0.6 * uThread.y))
            * (1.0 + 1.4 * uGather) * span * uThread.x;
    // a liquid strand, not a drawn rod: its girth runs uneven along its
    // length and slides upward with the flow
    r *= 0.8 + 0.4 * (0.5 + 0.5 * sin(y * 6.0 - uTime * 1.7));
    vec2 sway = threadSway(y, uTime, uGather * (1.0 - uShatter), uBirth);
    // past the taper the strand is simply not there (a bare axis would still
    // catch the hit threshold as a hairline)
    return length(p.xz - sway) - r + 0.03 * (1.0 - span);
  }

  // ---- Acts 4 and 5: forms carved from the same body ------------------------
  // Each product and the interface panel is a distance field that grows out
  // of the column with a smooth union, so the gold that flows up the axis is
  // the gold that becomes the sneaker, the bottle, the ring and the panel.

  float sdRoundBox(vec3 p, vec3 b, float r){
    vec3 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
  }
  float sdEllipsoid(vec3 p, vec3 r){
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / max(k1, 1e-4);
  }
  float smax(float a, float b, float k){ return -smin(-a, -b, k); }
  float box2(vec2 p, vec2 b, float r){
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  // a running shoe, toe toward +x: a thick sole with a lifted toe, a padded
  // upper that rises to the heel, a collar opening, laces and a stitch line
  // A cap-toe oxford on a long, low last: a thin sole with a welt and a
  // stacked heel block, an almond toe box, closed lacing over the instep and
  // a heel counter with a cut collar. (The slot the old sneaker used.)
  float fSneaker(vec3 q){
    float x = q.x;
    // the last narrows from the ball to an almond toe and to the heel
    float w = mix(0.155, 0.2, smoothstep(-0.7, 0.05, x)) * (1.0 - 0.5 * smoothstep(0.3, 0.82, x));
    // toe spring: the tip lifts a little off the ground
    float lift = 0.09 * pow(max(x - 0.42, 0.0), 2.0) * 3.0;
    vec3 s = q - vec3(0.0, -0.31 + lift, 0.0);
    float sole = sdRoundBox(s, vec3(0.78, 0.022, w + 0.014), 0.02);
    // the stacked heel block under the back of the sole
    float heelBlock = sdRoundBox(q - vec3(-0.6, -0.365, 0.0), vec3(0.135, 0.045, 0.14), 0.012);
    // the upper: a long low toe box, the instep and the quarters
    float toeBox = sdEllipsoid(q - vec3(0.36, -0.215 + lift * 0.6, 0.0), vec3(0.46, 0.105, w * 0.98));
    float instep = sdEllipsoid(q - vec3(-0.05, -0.15, 0.0), vec3(0.44, 0.19, 0.185));
    float quarter = sdEllipsoid(q - vec3(-0.42, -0.135, 0.0), vec3(0.33, 0.2, 0.165));
    float upper = smin(smin(toeBox, instep, 0.12), quarter, 0.1);
    // flat underneath, so the upper sits on the welt
    upper = smax(upper, -0.29 - q.y + lift, 0.02);
    // the topline falls from the heel to the throat
    upper = smax(upper, q.y - (0.07 - 0.12 * smoothstep(-0.25, 0.25, x)), 0.035);
    // the collar opening, cut into the top of the quarters
    float opening = sdEllipsoid(q - vec3(-0.33, 0.06, 0.0), vec3(0.25, 0.14, 0.12));
    upper = smax(upper, -opening, 0.025);
    float d = smin(sole, upper, 0.018);
    d = min(d, heelBlock);
    // closed lacing: two facings meeting on the instep, with lace bars
    float onTop = step(0.0, q.y + 0.08) * smoothstep(0.1, 0.03, abs(q.z));
    float lacing = smoothstep(-0.3, -0.24, x) * smoothstep(0.08, 0.02, x) * onTop;
    d -= 0.008 * lacing * smoothstep(0.3, 1.0, 0.5 + 0.5 * sin(x * 70.0));
    d += 0.004 * lacing * smoothstep(0.012, 0.0, abs(q.z));
    // the cap toe seam across the toe box, and the welt seam round the sole
    float cap = abs(x - 0.47 - 0.6 * q.z * q.z);
    d += 0.005 * smoothstep(0.01, 0.0, cap) * step(-0.27, q.y);
    d += 0.003 * smoothstep(0.008, 0.0, abs(s.y - 0.02));
    return d;
  }

  // a cut perfume bottle: faceted body, engraved label, collar, neck and cap
  float fBottle(vec3 q){
    vec3 b = q - vec3(0.0, -0.14, 0.0);
    float body = sdRoundBox(b, vec3(0.32, 0.34, 0.17), 0.07);
    // bevelled shoulders and corners, cut like glass
    vec3 a = abs(b);
    body = smax(body, (a.x + a.y) * 0.7071 - 0.5, 0.02);
    body = smax(body, (a.x + a.z) * 0.7071 - 0.36, 0.02);
    float lab = box2(b.xy, vec2(0.19, 0.14), 0.02);
    body += 0.014 * smoothstep(0.008, -0.008, lab) * step(0.0, b.z);
    float neck = sdRoundBox(q - vec3(0.0, 0.27, 0.0), vec3(0.075, 0.09, 0.075), 0.03);
    vec3 cq = q - vec3(0.0, 0.25, 0.0);
    float ring = length(vec2(length(cq.xz) - 0.09, cq.y)) - 0.024;
    float cap = sdRoundBox(q - vec3(0.0, 0.45, 0.0), vec3(0.16, 0.1, 0.16), 0.045);
    // fluted cap
    float ang = atan(q.z, q.x);
    cap += 0.008 * (0.5 + 0.5 * cos(ang * 16.0)) * step(0.36, q.y);
    float d = smin(body, neck, 0.05);
    d = min(d, ring);
    d = smin(d, cap, 0.02);
    return d;
  }

  // a solitaire ring standing up to the camera: a comfort band, a raised
  // setting with four prongs, and a cut stone
  float fGemRing(vec3 q){
    vec3 r = q + vec3(0.0, 0.12, 0.0);
    vec2 t = vec2(length(r.xy) - 0.38, r.z);
    float band = length(t * vec2(1.0, 0.75)) - 0.06;
    vec3 g = q - vec3(0.0, 0.36, 0.0);
    float seat = sdRoundBox(g + vec3(0.0, 0.07, 0.0), vec3(0.09, 0.05, 0.09), 0.03);
    vec3 ga = abs(g);
    float stone = max(ga.x + ga.y + ga.z - 0.15, max(ga.x + ga.z - 0.13, g.y - 0.06)) * 0.577;
    float prong = length(vec2(abs(ga.x - 0.075) + abs(ga.z - 0.075), max(g.y - 0.04, -0.08 - g.y))) - 0.022;
    float d = smin(band, seat, 0.06);
    d = min(d, stone);
    d = min(d, prong);
    return d;
  }

  // the three products blend in the field itself, so one becomes the next
  // as liquid instead of swapping
  float fProducts(vec3 p){
    float S = uFormC.w;
    vec3 q = (p - uFormC.xyz) / S;
    float bound = length(q) - 0.95;
    // the cheap bound is only safe beyond the union's blend radius;
    // nearer, the smooth union with the column would draw a seam along the
    // bounding sphere, the thin dark arc across the column and the product
    if (bound * S > uFormJoin + 0.06) return bound * S;
    float cy = cos(uFormSpin.x), sy = sin(uFormSpin.x);
    q.xz = mat2(cy, -sy, sy, cy) * q.xz;
    float cp = cos(uFormSpin.y), sp = sin(uFormSpin.y);
    q.yz = mat2(cp, -sp, sp, cp) * q.yz;
    float ws = uForm.x + uForm.y + uForm.z;
    float d = 0.0;
    if (uForm.x > 0.001) d += uForm.x * fSneaker(q);
    if (uForm.y > 0.001) d += uForm.y * fBottle(q);
    if (uForm.z > 0.001) d += uForm.z * fGemRing(q);
    d /= max(ws, 1e-4);
    // the product's own skin keeps the liquid's hammered life
    d += 0.004 * vnoise(q * 14.0 + vec3(0.0, uTime * 0.4, 0.0));
    return d * S * 0.8;
  }

  // the interface panel: a plate with a card well, a button, an input field
  // and a toggle carved into it; the gold answers the cursor with a ripple
  float fUI(vec3 p){
    float S = uPanelC.w;
    vec3 q = (p - uPanelC.xyz) / S;
    float bound = length(q) - 1.42;
    if (bound * S > 0.22) return bound * S;
    // the middle's screen: a plain slab the DOM screen sits on, its edges
    // still liquid, swelling a little at the wall
    if (uScreen.x > 0.5){
      vec3 hb = vec3(uScreen.y, uScreen.z, 0.045) * (1.0 + 0.05 * uScreen.w);
      float ds = sdRoundBox(q, hb, 0.06);
      ds += 0.006 * vnoise(q * 6.0 + vec3(0.0, uTime * 0.5, 0.0)) * smoothstep(0.02, -0.02, abs(abs(q.x) - hb.x) - 0.04);
      return ds * S;
    }
    float d = sdRoundBox(q, vec3(1.1, 0.72, 0.05), 0.05);
    vec3 fq = q - vec3(0.0, 0.0, 0.05);
    // card: a recessed well holding a raised image tile and two text bars
    vec3 c = fq - vec3(-0.5, 0.0, 0.0);
    d = smax(d, -sdRoundBox(c, vec3(0.44, 0.56, 0.03), 0.05), 0.012);
    d = smin(d, sdRoundBox(c - vec3(0.0, 0.17, -0.02), vec3(0.34, 0.24, 0.03), 0.04), 0.008);
    d = smin(d, sdRoundBox(c - vec3(-0.06, -0.2, -0.02), vec3(0.28, 0.03, 0.022), 0.03), 0.006);
    d = smin(d, sdRoundBox(c - vec3(-0.12, -0.32, -0.02), vec3(0.22, 0.025, 0.02), 0.025), 0.006);
    // button: a raised pill that sinks under the cursor
    vec3 bq = fq - vec3(0.5, 0.38, 0.0);
    d = smin(d, sdRoundBox(bq, vec3(0.36, 0.11, 0.04 - 0.022 * uUi.y), 0.1), 0.02);
    // field: a recessed slot with a blinking caret
    vec3 iq = fq - vec3(0.5, 0.06, 0.0);
    d = smax(d, -sdRoundBox(iq, vec3(0.4, 0.085, 0.03), 0.025), 0.008);
    float caret = sdRoundBox(iq - vec3(-0.3, 0.0, -0.01), vec3(0.008, 0.052, 0.02), 0.004);
    d = min(d, caret + (1.0 - uUi.z) * 0.06);
    // toggle: a recessed track and a knob that slides across it
    vec3 tq = fq - vec3(0.5, -0.3, 0.0);
    d = smax(d, -sdRoundBox(tq, vec3(0.21, 0.09, 0.03), 0.09), 0.008);
    d = min(d, length(tq - vec3(mix(-0.12, 0.12, uUi.x), 0.0, -0.005)) - 0.072);
    // the cursor's ripple on the face
    float pr = length(q.xy - uPtr);
    d += uUi.w * 0.02 * exp(-pr * pr * 9.0) * (0.55 + 0.45 * sin(pr * 30.0 - uTime * 6.0)) * step(0.0, q.z);
    return d * S;
  }

  // all the carved forms of Acts 4 and 5, or far away when none are present
  float fForms(vec3 p){
    float d = 1e5;
    if (uForm.x + uForm.y + uForm.z > 0.001) d = fProducts(p);
    if (uForm.w > 0.001) d = min(d, fUI(p));
    return d;
  }

  float map(vec3 p){
    float wsum = max(uW.x + uW.y + uW.z + uW.w, 1e-4);
    float d = 0.0;
    if (uW.x > 0.001) d += uW.x * fColumn(p);
    if (uW.y > 0.001) d += uW.y * fSphere(p);
    if (uW.z > 0.001) d += uW.z * fRing(p);
    if (uW.w > 0.001) d += uW.w * fPanel(p);
    d /= wsum;
    // Act 2: the lenses on their tethers, and the seal ring
    for (int i = 0; i < 2; i++){
      vec4 L = uLobe[i];
      if (L.w > 0.001 && abs(p.y - L.y) < L.w + 0.4) d = smin(d, fLobe(p, L), 0.18);
    }
    if (uSeal.w > 0.001 && abs(p.y - uSeal.y) < uSeal.z + 0.2) d = smin(d, fSeal(p), 0.04);
    // Act 3: the gate pools
    for (int i = 0; i < ${MAX_GATES}; i++){
      vec2 g = uGate[i];
      if (g.y > 0.001 && abs(p.y - g.x) < 0.5) d = smin(d, fGate(p, g), 0.18);
    }
    // Act 7 and the Forge: the seed at the summit, and the terrain relief
    if (uApproach.z > 0.001 && p.y > uApproach.y - 3.5) d = smin(d, fSeed(p), 0.3);
    if (uTerrain.x > 0.001) d = smin(d, fTerrain(p), 0.12);
    // the products grow out of the column; a live join (or a hard min once
    // the form stands clear) so beat two has no merged look
    if (uForm.x + uForm.y + uForm.z > 0.001){
      float fp = fProducts(p);
      d = uFormJoin > 0.001 ? smin(d, fp, uFormJoin) : min(d, fp);
    }
    if (uForm.w > 0.001) d = smin(d, fUI(p), 0.16);
    // the beating thread the birth gathers onto (a plain union: it is a hair)
    if (uThread.x > 0.001) d = min(d, fThread(p));
    // a plain union: the column is still a hair-thin seed on the axis, and a
    // smooth union would pull spikes out of the sphere toward it
    if (uGather > 0.001 && uShatter < 0.999) d = min(d, fBirth(p));
    // the last droplets spiral in and fuse with the body
    if (uBirth < 0.999){
      for (int i = 0; i < ${DROPLETS}; i++){
        vec4 dr = uDrop[i];
        if (dr.w > 0.0005) d = smin(d, fDrop(p, dr, uDropTail[i]), 0.16);
      }
    }
    return d;
  }

  vec3 normalAt(vec3 p, float e){
    vec2 k = vec2(1.0, -1.0);
    return normalize(k.xyy * map(p + k.xyy * e) + k.yyx * map(p + k.yyx * e)
                   + k.yxy * map(p + k.yxy * e) + k.xxx * map(p + k.xxx * e));
  }

  // ---- the studio the droplets reflect --------------------------------------
  // Only the incoming beads still use this (dimmed and roughened); the vein
  // itself is shaded as liquid gold lit from inside, further down
  float box(float az, float c, float w){
    float d = abs(atan(sin(az - c), cos(az - c)));
    return smoothstep(w, w * 0.55, d);
  }
  vec3 env(vec3 d){
    float az = atan(d.z, d.x);
    float up = d.y;
    // a dark amber studio: the mirror shows mostly warm darkness, so the gold
    // reads through saturated midtones and crisp highlights, never a flat fill
    vec3 c = vec3(0.02, 0.008, 0.002) + vec3(0.16, 0.06, 0.012) * smoothstep(0.15, -0.8, up);
    float tall = smoothstep(-0.85, -0.3, up) * smoothstep(0.95, 0.5, up);
    // the key: a broad soft box on camera left with a hot core
    c += vec3(0.9, 0.42, 0.1) * box(az, 1.571 + 0.6, 0.5) * tall;
    c += vec3(2.6, 1.7, 0.85) * box(az, 1.571 + 0.6, 0.06) * tall;
    // fill on camera right, softer and warmer
    c += vec3(0.42, 0.17, 0.035) * box(az, 1.571 - 0.9, 0.6) * tall;
    c += vec3(1.3, 0.8, 0.35) * box(az, 1.571 - 0.9, 0.035) * tall;
    // rims behind the body, caught only at grazing angles
    c += vec3(1.8, 1.1, 0.5) * box(az, -1.571 + 1.05, 0.16) * tall;
    c += vec3(1.4, 0.85, 0.38) * box(az, -1.571 - 1.05, 0.16) * tall;
    // a faint top light so the upper column keeps its gold
    c += vec3(0.5, 0.3, 0.12) * pow(max(up, 0.0), 4.0);
    return c;
  }

  // The previous build's studio for the small bodies (sphere and slab): a
  // near-void floor with brightness only in narrow bands, so a polished body
  // reads as bright streaks over dark mirror. Overhead softbox, instrument
  // cyan strips at the mirror edges, an ember kicker low right, a horizon seam.
  vec3 birthProbe(vec3 r){
    float y = clamp(r.y, -1.0, 1.0);
    vec3 c = mix(vec3(0.004, 0.003, 0.0012), vec3(0.05, 0.032, 0.012), smoothstep(0.4, 1.0, y));
    float box = exp(-pow((y - 0.92) / 0.14, 2.0)) * smoothstep(0.95, 0.25, abs(r.x));
    c += vec3(1.0, 0.92, 0.7) * box * 0.45;
    float stripL = smoothstep(0.62, 0.99, -r.x) * smoothstep(-0.85, 0.55, y);
    float stripR = smoothstep(0.8, 0.995, r.x) * smoothstep(-0.9, 0.4, y);
    c += vec3(0.5, 0.85, 0.95) * stripL * 0.6;
    c += vec3(0.42, 0.75, 0.9) * stripR * 0.4;
    float kick = pow(max(dot(r, normalize(vec3(0.75, -0.42, 0.5))), 0.0), 14.0);
    c += vec3(1.0, 0.5, 0.15) * kick * 0.9;
    c += vec3(0.6, 0.4, 0.2) * exp(-y * y * 90.0) * 0.3;
    return c;
  }

  // the punctual gold rig of GoldenRite, as sharp clearcoat glints
  vec3 rigGlints(vec3 r){
    float k = pow(max(dot(r, normalize(vec3(-7.0, 4.0, 3.0))), 0.0), 48.0);
    float f = pow(max(dot(r, normalize(vec3(5.0, 2.0, 2.0))), 0.0), 40.0);
    float b = pow(max(dot(r, normalize(vec3(2.0, -3.0, 3.0))), 0.0), 40.0);
    return vec3(1.0, 0.82, 0.54) * k * 2.4 + vec3(0.48, 0.35, 0.16) * f * 1.2
         + vec3(1.0, 0.65, 0.3) * b * 1.3;
  }

  // analytic entry into the bounding cylinder
  float enterBound(vec3 ro, vec3 rd){
    float a = dot(rd.xz, rd.xz);
    float b = dot(ro.xz, rd.xz);
    float c = dot(ro.xz, ro.xz) - uBoundR * uBoundR;
    float h = b * b - a * c;
    if (h < 0.0) return -1.0;
    return (-b - sqrt(h)) / max(a, 1e-6);
  }

  void main(){
    if (uFade < 0.002) discard;
    vec3 ro = cameraPosition;
    vec3 seg = vWorld - ro;
    float tEnd = length(seg);
    vec3 rd = seg / tEnd;
    float t = max(enterBound(ro, rd), 0.0);
    // empty pixels: a ray that never comes within reach of any active form
    // is discarded before a single field evaluation; the rest march only
    // across the reach cylinder
    {
      float a = dot(rd.xz, rd.xz);
      if (a > 1e-5){
        float b = dot(ro.xz, rd.xz);
        float c = dot(ro.xz, ro.xz) - uReach * uReach;
        float h = b * b - a * c;
        if (h < 0.0) discard;
        float sh = sqrt(h);
        float t1 = (-b + sh) / a;
        if (t1 < 0.0) discard;
        t = max(t, (-b - sh) / a);
        tEnd = min(tEnd, t1);
      }
    }
    bool hit = false;
    vec3 p = ro;
    for (int i = 0; i < 110; i++){
      p = ro + rd * t;
      float d = map(p);
      if (d < 0.0008 * t){ hit = true; break; }
      t += d * (uRelax > 0.5 && d > 0.3 ? 0.95 : 0.7);
      if (t > tEnd) break;
    }
    if (!hit) discard;

    vec3 n = normalAt(p, 0.0015 + 0.0004 * t);
    vec3 v = -rd;

    // droplet mask: 1 on an incoming bead, fading out where it joins the
    // column, so only the beads take the molten treatment below
    float drop = 0.0;
    if (uBirth < 0.999){
      for (int i = 0; i < ${DROPLETS}; i++){
        vec4 dr = uDrop[i];
        if (dr.w > 0.0005) drop = max(drop, smoothstep(0.06, 0.0, fDrop(p, dr, uDropTail[i])));
      }
    }
    // the beads are still molten: a broken, rough skin instead of a mirror
    if (drop > 0.0){
      vec3 q = p * 38.0 + vec3(0.0, uTime * 1.3, 0.0);
      vec3 bump = vec3(vnoise(q), vnoise(q + 17.1), vnoise(q + 41.7));
      n = normalize(n + bump * 0.45 * drop);
    }
    float ndv = clamp(dot(n, v), 0.0, 1.0);

    float temp = uTemp;
    vec3 body = gold(temp);
    body = mix(body, uTint, uTintAmt);
    vec3 f0 = mix(uF0, body, 0.45);
    vec3 F = f0 + (1.0 - f0) * pow(1.0 - ndv, 5.0);

    vec3 col = env(reflect(rd, n)) * F;
    // rough beads: the sharp reflection gives way to a broad, dim scatter
    col = mix(col, env(normalize(n + v)) * F * 0.35, 0.7 * drop);

    // liquid depth: the gold is not chrome. A slow internal current glows
    // through the skin, brightest where the flow bunches up
    float u = p.y - uTime * uFlowSpeed * uFlow;
    float current = 0.5 + 0.5 * vnoise(vec3(p.xz * 2.4, u * 1.6));
    col += body * (0.012 + 0.03 * current) * pow(ndv, 1.5);
    // birth heat, and any section's self-glow
    // (the beads take none of the birth heat: it painted them pale)
    float heat = uGlow + ((1.0 - uBirth) * 0.9 + (1.0 - uPolish) * 0.25) * (1.0 - drop);
    col += mix(body, uHot, 0.35) * heat * (0.25 + 0.75 * pow(ndv, 2.0)) * 0.6;
    // the beads' own warmth: a deep molten amber core, darker at the rims
    col += uMolten * drop * (0.06 + 0.5 * pow(ndv, 2.0));

    // ---- the vein: thick liquid gold lit from inside -------------------------
    // No studio strips and no bright Fresnel outline: the body is a full,
    // creamy gold that is brightest through its thick middle, carries a warm
    // molten core, and darkens softly toward its flanks.
    float ang = atan(p.z, p.x);
    // the sphere and slab of Act 1 take the same gold, with its fibres
    // streaming sideways along the slab instead of up the axis
    float isB = 0.0;
    if (uGather > 0.001 && uShatter < 0.999) isB = smoothstep(0.04, 0.0, fBirth(p));
    // the carved forms of Acts 4 and 5 take the same polished metal
    float isF = 0.0;
    if (uForm.x + uForm.y + uForm.z > 0.001){
      // uFormMask covers the liquid join on the climb (so leather is not
      // left as a gold fillet) and the whole detached form once the join is 0;
      // the summit playground keeps the 0.05 mask
      isF = smoothstep(uFormMask, 0.0, fProducts(p));
    }
    if (uForm.w > 0.001) isF = max(isF, smoothstep(0.05, 0.0, fUI(p)));
    if (uTerrain.x > 0.001) isF = max(isF, smoothstep(0.05, 0.0, fTerrain(p)));
    float isM = max(isB, isF);
    float onlyB = isB / max(isM, 1e-4);
    ang = mix(ang, (p.y - uSlabY) * 0.7, isB);
    u = mix(u, p.x - uTime * 0.25, isB);
    // a slow current of light travelling up inside the gold
    float surge = 0.5 + 0.5 * sin(u * 1.1 + 0.9 * vnoise(vec3(ang * 0.5, u * 0.3, 1.0)));
    // no streaming fibres: long dark fibre lines along the flow read as
    // wood grain, so the gold carries an even body here and its life comes
    // from the surge above and the living blotches and flecks below
    float tex = 1.0;
    float thick = smoothstep(0.0, 0.8, ndv);
    vec3 cream = mix(uVeinCream, uHot, smoothstep(0.55, 1.0, uTemp) * 0.6);
    vec3 vein = mix(uVeinDeep, cream, thick) * (0.55 + 0.45 * thick) * tex;
    vein *= 0.82 + 0.3 * surge;
    // (the darker amber pools that drifted up the cream are gone: even
    // softened they read as wood grain on the column and at the Forge)
    // the molten core fills the middle, so the column reads thick, not hollow
    vein += uMolten * (0.08 + 0.12 * surge) * pow(ndv, 1.4);
    // one broad soft sheen in place of the narrow mirror strips
    vec3 rr = reflect(rd, n);
    float sheen = pow(clamp(0.5 + 0.5 * dot(rr, normalize(vec3(-0.55, 0.25, 0.8))), 0.0, 1.0), 5.0);
    vein += cream * sheen * 0.16 * tex;
    // The living surface of the column: broad blotches, long streaks and fine
    // flecks of darker amber and brighter gold slide up the body at their own
    // speeds, so the skin churns and never repeats, like the previous build's
    // vein. (The Act 1 sphere and slab keep their own smooth shading.)
    float liveW = 1.0 - isM;
    if (liveW > 0.001){
      vec2 qc = p.xz / max(length(p.xz), 1e-4);
      vec2 wq = qc + 0.3 * vec2(vnoise(vec3(qc * 2.6, u * 0.35)), vnoise(vec3(qc * 2.6 + 9.0, u * 0.35)));
      // the blotches are kept nearly as long around the body as along the
      // flow: stretched far along it they read as wood grain, even softened
      float b1 = vnoise(vec3(wq * 2.2, u * 0.85 + 3.0));
      float b2 = vnoise(vec3(wq * 4.0, (u + uTime * 0.13) * 1.7));
      // the fine layer is kept short along the flow, so it reads as molten
      // flecks rather than long dark grain lines
      float b3 = vnoise(vec3(wq * 11.0, (u - uTime * 0.06) * 2.6 + 5.0));
      float sv = clamp(0.5 + b1 * 1.5 + b2 * 1.1 + b3 * 0.7, 0.0, 1.0);
      sv = smoothstep(0.12, 0.88, sv);
      // darker, richer amber in the troughs, brighter gold on the crests
      vec3 live = mix(vec3(0.6, 0.36, 0.14), vec3(1.08, 0.9, 0.64), sv);
      // the flanks fall away into deep amber, so the body has weight
      float flank = mix(1.0, 0.55 + 0.45 * smoothstep(0.1, 0.7, ndv), liveW);
      vein *= mix(vec3(1.0), live, liveW) * flank;
      // sparse pale flecks catch along the streaks
      float fleck = smoothstep(0.5, 0.78, 0.5 + b2 * 1.3 + b3 * 1.1);
      vein += vec3(0.5, 0.36, 0.16) * fleck * thick * liveW * 0.55;
      // the current: a slow band of light runs up through the body
      float run = 0.5 + 0.5 * sin(u * 0.62 - uTime * 0.55 + b1 * 2.0);
      vein *= mix(1.0, 0.8 + 0.4 * run, liveW);
    }
    // birth heat: deep molten orange, never pale, gone once the body settles
    float bh = (1.0 - uBirth) * 0.5 * (1.0 - 0.85 * uPolish) * (1.0 - isB);
    vein += uMolten * bh * pow(ndv, 1.2) * 0.6;
    // any section's self-glow (reveals, gates, choice)
    vein += mix(cream, uHot, 0.25) * uGlow * (0.25 + 0.75 * pow(ndv, 2.0)) * 0.6;
    // the thread glows a little on each beat, eases, then glows again
    if (uThread.x > 0.001){
      float isT = smoothstep(0.012, 0.0, fThread(p)) * (1.0 - isM);
      // deep molten amber at rest, warming toward cream at the top of the beat
      vec3 tg = mix(uMolten * 1.6, mix(cream, uHot, 0.35), 0.25 + 0.45 * uThread.y);
      vein = mix(vein, vein * vec3(1.0, 0.78, 0.5), isT * 0.6);
      vein += tg * isT * (0.18 + 0.8 * uThread.y);
    }
    vein *= mix(vec3(1.0), uTint * 1.15, uTintAmt);
    // Act 2: the lenses carry their own heat. The chosen one burns hot amber,
    // its twin cools to platinum, a hovered one glows, all in the one material
    {
      float lh = 0.0;
      float lg = 0.0;
      for (int i = 0; i < 2; i++){
        vec4 L = uLobe[i];
        if (L.w > 0.001){
          float w = exp(-dot(p - L.xyz, p - L.xyz) / (L.w * L.w * 0.9));
          lh += uLobeHeat[i] * w;
          lg += uLobeGlow[i] * w;
        }
      }
      float lum = dot(vein, vec3(0.2126, 0.7152, 0.0722));
      vein = mix(vein, vec3(lum) * vec3(1.0, 0.96, 0.9) * 1.1, clamp(-lh * 1.6, 0.0, 0.8));
      vein += mix(cream, uHot, 0.4) * (max(lh, 0.0) * 0.8 + lg * 0.5) * (0.3 + 0.7 * pow(ndv, 2.0));
      // the seal ring burns as it travels
      if (uSeal.w > 0.001) vein += uMolten * uSeal.w * 0.9 * smoothstep(0.03, 0.0, fSeal(p));
    }
    // ---- the birth body: rugged mirror gold, the previous build's metal ------
    // The sphere and the slab are beaten, polished metal over a dark studio:
    // their crumpled facets throw bright gold streaks, cyan strip glints and
    // ember kicks against deep amber shadow, never a smooth pale fill.
    if (isM > 0.0){
      vec3 rb = reflect(rd, n);
      float fr = pow(1.0 - ndv, 3.0);
      // the birth body lets the studio's cool strip glints and pale box
      // highlight read through, as the previous build's mirror did, instead
      // of tinting every reflection the same orange
      vec3 mirrorTint = mix(vec3(0.9, 0.55, 0.22), vec3(0.92, 0.8, 0.62), 0.35 * onlyB);
      vec3 metal = birthProbe(rb) * mirrorTint * (0.92 + 0.35 * fr);
      metal += rigGlints(rb) * vec3(1.0, 0.72, 0.36);
      // the gold body under the mirror: dark facets stay deep amber, not void
      metal += mix(vec3(0.11, 0.05, 0.012), vec3(0.065, 0.03, 0.009), onlyB) * (0.35 + 0.65 * ndv);
      // the slab is a darker, deeper mirror than the sphere: saturated amber
      // shadow with hot orange glints, so the bright letters carry the face
      metal *= mix(vec3(1.0), vec3(0.5, 0.36, 0.22), smoothstep(0.5, 1.0, uSlab) * onlyB);
      // toward the previous build's molten mirror: deeper body between the
      // glints, so the sphere and the slab read as dark polished melt with
      // hot highlights rather than an even bright orange
      float glint = smoothstep(0.35, 0.9, dot(metal, vec3(0.2126, 0.7152, 0.0722)));
      metal *= mix(0.52, 1.08, glint) * onlyB + (1.0 - onlyB);
      // a faint molten core breathes through the thickest middle
      metal += uMolten * 0.05 * pow(ndv, 2.5) * (0.8 + 0.2 * sin(uTime * 1.1));
      // the thread's heartbeat carries into the mass it gathered into
      metal *= 1.0 + 0.16 * uThread.y * uThread.x * onlyB;
      metal += uMolten * 0.12 * uThread.y * uThread.x * onlyB * pow(ndv, 1.5);
      // the dust it was built from: bright motes laid on the skin as it gathers
      vec3 gd = normalize(p - vec3(0.0, uSlabY, 0.0));
      float gs = fract(sin(dot(floor(gd * 70.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
      metal += vec3(1.0, 0.8, 0.45) * (smoothstep(0.9, 0.99, gs) * 0.9) * uGrain * onlyB;
      // the carved letters burn bright molten gold from within, their worn
      // rims catch, and the cut walls fall into shadow
      // the forms carry their own small lights: the field's caret and the
      // toggle knob glow hot, the stone of the ring throws a white spark
      if (isF > 0.0){
        metal += uMolten * 0.06 * pow(ndv, 2.0) * isF;
        if (uForm.w > 0.001){
          vec3 lq = (p - uPanelC.xyz) / uPanelC.w - vec3(0.0, 0.0, 0.05);
          float ct = smoothstep(0.02, 0.0, abs(lq.x - 0.2)) * smoothstep(0.06, 0.04, abs(lq.y - 0.06));
          metal += vec3(1.2, 0.85, 0.45) * ct * uUi.z * 0.9 * isF;
          float kn = smoothstep(0.08, 0.05, length(lq.xy - vec2(0.5 + mix(-0.12, 0.12, uUi.x), -0.3)));
          metal += vec3(1.0, 0.62, 0.22) * kn * (0.25 + 0.6 * uUi.x) * isF;
        }
        if (uForm.z > 0.001){
          vec3 rq = (p - uFormC.xyz) / uFormC.w;
          float st = smoothstep(0.2, 0.08, length(rq - vec3(0.0, 0.36, 0.0)));
          metal += vec3(1.1, 1.0, 0.9) * pow(max(dot(rb, normalize(vec3(0.3, 0.6, 0.75))), 0.0), 24.0) * st * uForm.z * 1.4;
        }
      }
      // the carved form's own color (the shoe's leather, the screen's
      // brand): the same metal law, its gold given way to the new hue
      if (isF > 0.0 && uFormTint.w > 0.001){
        float lum = dot(metal, vec3(0.2126, 0.7152, 0.0722));
        vec3 hue = uFormTint.rgb;
        // a leather or lacquer read: the hue carries the body, the highlights
        // stay bright and nearly white, the shadows go deep
        vec3 recol = hue * (0.18 + 1.9 * lum) + vec3(1.0, 0.95, 0.9) * pow(lum, 2.2) * 0.9;
        metal = mix(metal, recol, uFormTint.w * isF);
      }
      if (uSlab > 0.6 && isB > 0.0){
        float a = letterMask(p);
        float m = a * smoothstep(0.6, 1.0, uSlab) * (1.0 - smoothstep(0.0, 0.4, uShatter));
        float face = smoothstep(0.55, 0.9, n.z);
        vec3 fill = mix(vec3(1.0, 0.58, 0.16), vec3(1.15, 0.92, 0.58), 0.55 + 0.25 * sin(uTime * 1.4 + p.x));
        float halo = (letterHalo(p) - a) * smoothstep(0.6, 1.0, uSlab) * (1.0 - smoothstep(0.0, 0.4, uShatter));
        metal *= 1.0 - 0.75 * clamp(halo, 0.0, 1.0);
        metal = mix(metal, fill * (0.85 + 0.3 * hammered(p * 1.5)), m * face);
        metal = mix(metal, vec3(0.02, 0.012, 0.005), m * (1.0 - face) * 0.85);
        float rim = smoothstep(0.15, 0.5, a) * (1.0 - smoothstep(0.8, 1.0, a));
        metal += vec3(1.0, 0.62, 0.2) * rim * 0.5 * smoothstep(0.6, 1.0, uSlab);
      }
      vein = mix(vein, metal, isM);
    }
    // ---- the starting gold (the middle tints it) ---------------------------------
    // The column shares the birth metal's language: a polished skin that
    // throws the same studio streaks and rig glints over its liquid body, so
    // the gold reads as metal everywhere instead of a flat painted fill.
    {
      float lw = 1.0 - isM;
      vec3 rv = reflect(rd, n);
      float frv = pow(1.0 - ndv, 3.0);
      vein += birthProbe(rv) * vec3(0.9, 0.55, 0.22) * (0.35 + 0.5 * frv) * lw * uGoldLook.y;
      vein += rigGlints(rv) * vec3(1.0, 0.7, 0.32) * 0.45 * lw * uGoldLook.y;
    }
    // Rich, never washed out: a soft shoulder holds the crests below the
    // point where ACES bleaches them toward pale yellow, and the hue is pushed
    // back toward saturated amber. Applied to every form of the body.
    {
      float lum = dot(vein, vec3(0.2126, 0.7152, 0.0722));
      // the birth mirror is not pushed toward saturated amber: the previous
      // build's sphere and slab read as dark polished melt, not bright orange
      vein = mix(vec3(lum), vein, mix(uGoldLook.x, 0.95, isB * (1.0 - uShatter)));
      vein = vein / (1.0 + max(vein - uGoldLook.z, vec3(0.0)) * uGoldLook.w);
    }
    // the beads keep their own molten shading; elsewhere the vein takes over
    col = mix(vein, col, drop);

    col *= uFade;
    gl_FragColor = vec4(col, 1.0);
    vec4 clip = uViewProj * vec4(p, 1.0);
    gl_FragDepth = clamp(clip.z / clip.w * 0.5 + 0.5, 0.0, 1.0);
  }
`;

export function IchorSurface() {
  const mesh = useRef<THREE.Mesh>(null);
  // tall enough to hold the Forge's seed above the column's top (Act 7)
  const height = BODY.columnTop - BODY.columnBottom + 8;

  const geometry = useMemo(
    () => new THREE.CylinderGeometry(BOUND_R, BOUND_R, height, 32, 1, false),
    [height],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthTest: true,
        depthWrite: true,
        uniforms: {
          uTime: { value: 0 },
          uBirth: { value: 0 },
          uPolish: { value: 0 },
          uTemp: { value: 0.42 },
          uFlow: { value: 1 },
          uGlow: { value: 0 },
          uRadius: { value: 1 },
          uFade: { value: 1 },
          uTint: { value: new THREE.Vector3(1, 1, 1) },
          uTintAmt: { value: 0 },
          uFlowSpeed: { value: BODY.flowSpeed },
          uBottom: { value: BODY.columnBottom },
          uTop: { value: BODY.columnTop },
          uBoundR: { value: BOUND_R },
          uReach: { value: BOUND_R },
          uRelax: { value: MARCH_RELAX },
          uColR: { value: 1 },
          uW: { value: new THREE.Vector4(1, 0, 0, 0) },
          uAnchor: { value: new THREE.Vector3() },
          uSwell: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
          uF0: { value: v3(GOLD_F0) },
          uPlat: { value: v3(GOLD_RAMP.platinum) },
          uAmber: { value: v3(GOLD_RAMP.amber) },
          uHot: { value: v3(GOLD_RAMP.whiteHot) },
          uDrop: { value: Array.from({ length: DROPLETS }, () => new THREE.Vector4()) },
          uDropTail: { value: Array.from({ length: DROPLETS }, () => new THREE.Vector3()) },
          uMolten: { value: v3(MOLTEN_CORE) },
          uVeinCream: { value: v3(VEIN.cream) },
          uVeinDeep: { value: v3(VEIN.deep) },
          uViewProj: { value: new THREE.Matrix4() },
          uGather: { value: 0 },
          uChurn: { value: 0 },
          uSlab: { value: 0 },
          uShatter: { value: 0 },
          uGrain: { value: 0 },
          uGoldLook: {
            value: new THREE.Vector4(
              GOLD_LOOK.saturation,
              GOLD_LOOK.sheen,
              GOLD_LOOK.knee,
              GOLD_LOOK.shoulder,
            ),
          },
          uSkin: { value: new THREE.Vector2(0.16, 0.12) },
          uForm: { value: new THREE.Vector4() },
          uFormC: { value: new THREE.Vector4(0, 0, 0, 1) },
          uFormJoin: { value: 0.22 },
          uFormMask: { value: 0.05 },
          uPanelC: { value: new THREE.Vector4(0, 0, 0, 1) },
          uFormSpin: { value: new THREE.Vector2() },
          uPtr: { value: new THREE.Vector2() },
          uUi: { value: new THREE.Vector4() },
          uLobe: { value: [new THREE.Vector4(), new THREE.Vector4()] },
          uLobeHeat: { value: new THREE.Vector2() },
          uLobeGlow: { value: new THREE.Vector2() },
          uTether: { value: 0 },
          uVert: { value: 0 },
          uSeal: { value: new THREE.Vector4() },
          uSealTube: { value: 1 },
          uRung: { value: Array.from({ length: MAX_RUNGS }, () => new THREE.Vector2()) },
          uGate: { value: Array.from({ length: MAX_GATES }, () => new THREE.Vector2()) },
          uApproach: { value: new THREE.Vector4() },
          uThread: { value: new THREE.Vector3() },
          uFormTint: { value: new THREE.Vector4(1, 1, 1, 0) },
          uScreen: { value: new THREE.Vector4(0, SCREEN.halfW, SCREEN.halfH, 0) },
          uTerrain: { value: new THREE.Vector4() },
          uSlabY: { value: SLAB.y },
          uSphereR: { value: SLAB.sphereRadius },
          uCarve: { value: SLAB.carveDepth },
          uSlabDim: {
            value: new THREE.Vector4(SLAB.halfWidth, SLAB.halfHeight, SLAB.halfDepth, SLAB.round),
          },
          uMask: { value: getWordmarkMask().tex },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
      }),
    [],
  );

  // the twelve droplets: torn out along the slab as it melts, they hang in
  // the black, then each rides its own spiral onto the axis and fuses
  const drops = useMemo(
    () =>
      Array.from({ length: DROPLETS }, (_, i) => {
        const along = ((i * 5) % DROPLETS) / (DROPLETS - 1);
        const sx = (along * 2 - 1) * SLAB.halfWidth * 0.86;
        const sy = SLAB.y + (((i * 0.618) % 1) - 0.5) * SLAB.halfHeight;
        // hang: pulled in toward the axis a little, spread up and down
        const hx = sx * (0.55 + 0.2 * ((i * 0.381) % 1));
        const hz = (hash(i + 7.3) - 0.5) * 1.1;
        return {
          sx,
          sy,
          hr: Math.max(0.6, Math.hypot(hx, hz)),
          ha: Math.atan2(hz, hx),
          hy: SLAB.y + (hash(i + 0.5) - 0.5) * 3.0,
          size: 0.07 + 0.05 * ((i * 0.7548) % 1),
          delay: ((i * 0.5698) % 1) * 0.35,
          dir: i % 2 ? 1 : -1,
          phase: i * 1.7,
        };
      }),
    [],
  );
  const mask = useMemo(() => getWordmarkMask(), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ camera }, dt) => {
    const u = uni(material);
    const s = surface;
    u.uTime.value = rite.t;
    u.uBirth.value = s.birth;
    u.uPolish.value = s.polish;
    u.uTemp.value = s.temp;
    u.uFlow.value = s.flow;
    u.uGlow.value = s.glow;
    u.uRadius.value = s.radius;
    u.uFade.value = s.fade;
    u.uTint.value.set(s.tint[0], s.tint[1], s.tint[2]);
    u.uTintAmt.value = s.tintAmount;
    u.uW.value.set(s.weights.column, s.weights.sphere, s.weights.ring, s.weights.panel);
    u.uAnchor.value.set(s.anchor[0], s.anchor[1], s.anchor[2]);
    driveForms(u, camera, dt);
    // Acts 2, 3 and 7
    for (let i = 0; i < 2; i++) {
      const l = s.lobes[i]!;
      u.uLobe.value[i].set(l.x, l.y, l.z, l.radius);
    }
    u.uLobeHeat.value.set(s.lobes[0].heat, s.lobes[1].heat);
    u.uLobeGlow.value.set(s.lobes[0].glow, s.lobes[1].glow);
    u.uTether.value = s.tether;
    u.uSeal.value.set(s.seal.x, s.seal.y, s.seal.radius, s.seal.amount);
    u.uSealTube.value = s.seal.tube;
    u.uVert.value = s.vertebrae;
    for (let i = 0; i < MAX_RUNGS; i++) {
      const r = s.rungs[i]!;
      u.uRung.value[i].set(r.y, r.amount);
    }
    for (let i = 0; i < MAX_GATES; i++) {
      const g = s.gates[i]!;
      u.uGate.value[i].set(g.y, g.amount);
    }
    driveForge(u, s.approach, rite.reduced);
    for (let i = 0; i < 3; i++) {
      const sw = s.swells[i]!;
      u.uSwell.value[i].set(sw.y, sw.amount, Math.max(0.05, sw.width));
    }
    // the beating thread, and the birth body that gathers onto it
    u.uThread.value.set(s.thread, s.beat, s.beatPhase);
    u.uFormTint.value.set(s.formTint[0], s.formTint[1], s.formTint[2], s.formTint[3]);
    u.uGather.value = rite.gather;
    u.uChurn.value = rite.churn;
    u.uSlab.value = rite.slab;
    // the previous build's sphere drive: calm while the dust builds it, the
    // churn rises once the sphere is whole, then the slab stills it again
    const rest = smoothstep(0.8, 1.0, rite.gather) * (1 - smoothstep(0.0, 0.35, rite.slab));
    u.uSkin.value.set(0.16 + rest * 0.9 * SKIN.wave, 0.12 + rest * 0.55 * SKIN.spike);
    u.uGrain.value = 1 - smoothstep(0.55, 0.75, rite.gather);
    u.uShatter.value = rite.shatter;
    if (rite.slab > 0.5 && rite.shatter < 1) mask.draw(rite.letters);

    // droplets tear out of the melting slab, hang, then fuse into the axis
    // one by one on the merge clock
    const m = rite.coalesce;
    const sh = rite.shatter;
    for (let i = 0; i < DROPLETS; i++) {
      const d = drops[i]!;
      const k = Math.min(1, Math.max(0, (m * 1.35 - d.delay) / 0.85));
      const grow = ease(Math.min(1, sh / 0.55));
      const present =
        s.birth < 0.999 && sh > 0.02 && k < 1 ? d.size * grow * (1 - 0.6 * ease(k)) : 0;
      dropAt(d, sh, k, rite.t, _head);
      // the tail is where the bead was a moment earlier on its path, so the
      // teardrop always points along its own velocity
      if (k > 0) dropAt(d, sh, Math.max(0, k - 0.09), rite.t, _tail);
      else dropAt(d, Math.max(0, sh - 0.12), 0, rite.t, _tail);
      _tail.sub(_head);
      const len = _tail.length();
      if (len > 1e-4) _tail.multiplyScalar(Math.min(len, d.size * 1.8) / len);
      else _tail.set(0, -1e-3, 0);
      _tail.add(_head);
      u.uDrop.value[i].set(_head.x, _head.y, _head.z, present);
      u.uDropTail.value[i].copy(_tail);
    }
    u.uViewProj.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    reach(u);
    if (mesh.current)
      mesh.current.visible =
        s.fade > 0.002 && (s.thread > 0.001 || s.birth > 0.001 || m > 0.001 || rite.gather > 0.001);
  });

  return (
    <mesh
      ref={mesh}
      geometry={geometry}
      material={material}
      position={[0, (BODY.columnTop + BODY.columnBottom) / 2, 0]}
      frustumCulled={false}
      renderOrder={0}
      visible={false}
    />
  );
}
