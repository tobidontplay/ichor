/**
 * Browser-safe mutable engine state. No three.js imports, so SSR-rendered
 * UI and the WebGL engine share the same store.
 */

export type LensId = "vault" | "density" | "auction";

export type Beam = {
  angle: number;
  progress: number;
  intensity: number;
  faction: 0 | 1;
  speed: number;
};

export type StarNode = {
  id: string;
  name: string;
  sector: string;
  valuation: number;
  multiple: number;
  momentum: number;
  stage: string;
  orbit: number;
  angle: number;
  speed: number;
  tilt: number;
  hover: number;
  screenX: number;
  screenY: number;
  visible: boolean;
};

export type EngineState = {
  time: number;
  boot: number;
  mass: number;
  massTarget: number;
  diskEnergy: number;
  diskTarget: number;
  spectral: number;
  spectralTarget: number;
  lens: number;
  lensTarget: number;
  turbulence: number;
  turbulenceTarget: number;
  exposure: number;
  exposureTarget: number;
  shock: number;
  shockActive: boolean;
  gridOn: number;
  gridTarget: number;
  starsOn: number;
  starsTarget: number;
  camDist: number;
  camDistTarget: number;
  camYaw: number;
  camYawTarget: number;
  camPitch: number;
  camPitchTarget: number;
  fov: number;
  fovTarget: number;
  beams: Beam[];
  stars: StarNode[];
  stageFour: boolean;
  pointer: { x: number; y: number };
  /** 0 sealed Harbinger .. 1 molten Offering */
  gold: number;
  goldTarget: number;
};

export const engine: EngineState = {
  time: 0,
  boot: 0,
  mass: 0.18,
  massTarget: 1.0,
  diskEnergy: 0,
  diskTarget: 0.5,
  spectral: 0,
  spectralTarget: 0,
  lens: 0.2,
  lensTarget: 1.0,
  turbulence: 0,
  turbulenceTarget: 0.2,
  exposure: 0.2,
  exposureTarget: 1.45,
  shock: 0,
  shockActive: false,
  gridOn: 0,
  gridTarget: 1,
  starsOn: 0,
  starsTarget: 0,
  camDist: 46,
  camDistTarget: 26,
  camYaw: 0.6,
  camYawTarget: 0.6,
  camPitch: 0.07,
  camPitchTarget: 0.16,
  fov: 42,
  fovTarget: 38,
  beams: [],
  stars: [],
  stageFour: false,
  pointer: { x: 0, y: 0 },
  gold: 0,
  goldTarget: 0,
};

export function fireBeam(angle: number, faction: 0 | 1, intensity = 1) {
  if (engine.beams.length > 5) engine.beams.shift();
  engine.beams.push({ angle, progress: 0, intensity, faction, speed: 0.55 + Math.random() * 0.25 });
}

export function setLens(id: LensId) {
  engine.starsTarget = id === "density" ? 1 : 0;
  if (id === "vault") {
    engine.camDistTarget = 26;
    engine.camPitchTarget = 0.17;
    engine.camYawTarget = 0.55;
    engine.fovTarget = 38;
    engine.spectralTarget = 0;
    engine.turbulenceTarget = 0.2;
  } else if (id === "density") {
    engine.camDistTarget = 40;
    engine.camPitchTarget = 0.62;
    engine.camYawTarget = -0.4;
    engine.fovTarget = 46;
    engine.spectralTarget = 0.1;
    engine.turbulenceTarget = 0.1;
  } else {
    engine.camDistTarget = 22;
    engine.camPitchTarget = 0.06;
    engine.camYawTarget = 1.5;
    engine.fovTarget = 34;
    engine.turbulenceTarget = 0.75;
  }
}
