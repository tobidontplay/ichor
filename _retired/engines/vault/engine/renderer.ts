/**
 * The singularity renderer. Raw Three.js pipeline: raymarched scene,
 * bright pass, anamorphic bloom, fullscreen composite.
 */
import * as THREE from "three";
import { framing } from "@/experience/gl/framing";
import {
  quadVertexShader,
  singularityFragmentShader,
  brightPassShader,
  blurShader,
} from "../shaders/singularity";
import { compositeFragmentShader } from "../shaders/composite";
import { engine } from "../state/engineState";
import { PORTFOLIO } from "../state/mockData";

const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

const VAULT_REDUCED =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
let vaultClock = 0;
let vaultClockAt = -1;

export function createSingularityEngine(canvas: HTMLCanvasElement) {
  // seed portfolio stars before anything that can throw, so the density lens
  // always has data even if renderer creation fails
  engine.stars = PORTFOLIO.map((p, i) => ({
    ...p,
    angle: (i / PORTFOLIO.length) * Math.PI * 2,
    hover: 0,
    screenX: 0,
    screenY: 0,
    visible: false,
  }));

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x020204, 1);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camOrtho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geo = new THREE.PlaneGeometry(2, 2);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 4000);

  const beamArr = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0));
  const starArr = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));
  const starArrB = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));

  const mainU = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uMass: { value: 1 },
    uDiskEnergy: { value: 0.5 },
    uSpectral: { value: 0 },
    uLens: { value: 1 },
    uShock: { value: 0 },
    uBoot: { value: 0 },
    uTurbulence: { value: 0.2 },
    uGridOn: { value: 1 },
    uStarsOn: { value: 0 },
    uGold: { value: 0 },
    uCamPos: { value: new THREE.Vector3() },
    uInvVP: { value: new THREE.Matrix4() },
    uBeams: { value: beamArr },
    uStars: { value: starArr },
    uStarsB: { value: starArrB },
  };
  const mainMat = new THREE.ShaderMaterial({
    vertexShader: quadVertexShader,
    fragmentShader: singularityFragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms: mainU,
  });

  const brightU = {
    uScene: { value: null as THREE.Texture | null },
    uThreshold: { value: 0.55 },
  };
  const brightMat = new THREE.ShaderMaterial({
    vertexShader: quadVertexShader,
    fragmentShader: brightPassShader,
    depthTest: false,
    uniforms: brightU,
  });

  const blurU = {
    uTex: { value: null as THREE.Texture | null },
    uDir: { value: new THREE.Vector2() },
    uAnamorphic: { value: 0 },
  };
  const blurMat = new THREE.ShaderMaterial({
    vertexShader: quadVertexShader,
    fragmentShader: blurShader,
    depthTest: false,
    uniforms: blurU,
  });

  const compU = {
    uScene: { value: null as THREE.Texture | null },
    uBloom: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uExposure: { value: 1 },
    uShock: { value: 0 },
    uSpectral: { value: 0 },
    uAberration: { value: 1 },
    uBoot: { value: 0 },
    uVignette: { value: 1 },
    uCore: { value: new THREE.Vector2(0.5, 0.5) },
    uScan: { value: 0.5 },
    uRoll: { value: 1 },
    uStreams: { value: 0 },
    uClock: { value: 0 },
  };
  const compMat = new THREE.ShaderMaterial({
    vertexShader: quadVertexShader,
    fragmentShader: compositeFragmentShader,
    depthTest: false,
    uniforms: compU,
  });

  const quad = new THREE.Mesh(geo, mainMat);
  quad.frustumCulled = false;
  scene.add(quad);

  const rtOpts = { type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false } as const;
  const sceneRT = new THREE.WebGLRenderTarget(2, 2, rtOpts);
  const bloomA = new THREE.WebGLRenderTarget(2, 2, rtOpts);
  const bloomB = new THREE.WebGLRenderTarget(2, 2, rtOpts);

  let w = 1;
  let h = 1;
  const RENDER_SCALE = 0.72;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(rect.width, 1);
    h = Math.max(rect.height, 1);
    renderer.setSize(w, h, false);
    const rw = Math.max(2, Math.floor(w * dpr * RENDER_SCALE));
    const rh = Math.max(2, Math.floor(h * dpr * RENDER_SCALE));
    sceneRT.setSize(rw, rh);
    bloomA.setSize(Math.floor(rw / 3), Math.floor(rh / 3));
    bloomB.setSize(Math.floor(rw / 3), Math.floor(rh / 3));
    mainU.uRes.value.set(rw, rh);
    compU.uRes.value.set(w * dpr, h * dpr);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const invVP = new THREE.Matrix4();
  const tmp = new THREE.Vector3();
  let raf = 0;
  let last = performance.now();
  let running = true;

  function draw(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    engine.time += dt;

    // eased state
    engine.boot = damp(engine.boot, 1, 0.55, dt);
    engine.mass = damp(engine.mass, engine.massTarget, 1.6, dt);
    engine.diskEnergy = damp(engine.diskEnergy, engine.diskTarget, 1.4, dt);
    engine.spectral = damp(engine.spectral, engine.spectralTarget, 1.1, dt);
    engine.lens = damp(engine.lens, engine.lensTarget, 1.2, dt);
    engine.turbulence = damp(engine.turbulence, engine.turbulenceTarget, 1.0, dt);
    engine.exposure = damp(engine.exposure, engine.exposureTarget, 1.3, dt);
    engine.gridOn = damp(engine.gridOn, engine.gridTarget, 2.0, dt);
    engine.starsOn = damp(engine.starsOn, engine.starsTarget, 2.2, dt);
    engine.camDist = damp(engine.camDist, engine.camDistTarget * (framing.zoom / 1.34), 1.1, dt);
    engine.camYaw = damp(engine.camYaw, engine.camYawTarget + engine.pointer.x * 0.22, 1.4, dt);
    engine.camPitch = damp(
      engine.camPitch,
      engine.camPitchTarget + engine.pointer.y * 0.12,
      1.4,
      dt,
    );
    engine.fov = damp(engine.fov, engine.fovTarget, 1.2, dt);
    engine.gold = damp(engine.gold, engine.goldTarget, 1.4, dt);

    // shockwave lifecycle
    if (engine.shockActive) {
      engine.shock += dt * 0.42;
      if (engine.shock >= 1) {
        engine.shock = 0;
        engine.shockActive = false;
        engine.stageFour = true;
        engine.massTarget = Math.max(engine.massTarget / 1.9, 1.0);
        engine.diskTarget = 0.8;
        engine.exposureTarget = 1.15;
      }
    }

    // beams travel inward
    for (let i = engine.beams.length - 1; i >= 0; i--) {
      const b = engine.beams[i];
      if (!b) continue;
      b.progress += dt * b.speed;
      if (b.progress >= 1) {
        engine.beams.splice(i, 1);
      }
    }
    for (let i = 0; i < 6; i++) {
      const b = engine.beams[i];
      if (b) {
        const fade = Math.sin(Math.min(b.progress, 1) * Math.PI) * 0.6 + 0.4;
        beamArr[i]!.set(b.angle, b.progress, b.intensity * fade, b.faction);
      } else {
        beamArr[i]!.set(0, 0, 0, 0);
      }
    }

    // camera rig
    const cd = engine.camDist;
    camera.fov = engine.fov;
    camera.position.set(
      Math.cos(engine.camYaw + engine.time * 0.035) * cd * Math.cos(engine.camPitch),
      Math.sin(engine.camPitch) * cd,
      Math.sin(engine.camYaw + engine.time * 0.035) * cd * Math.cos(engine.camPitch),
    );
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    invVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();

    // orbital mechanics for portfolio stars
    for (let i = 0; i < 8; i++) {
      const s = engine.stars[i];
      if (!s) continue;
      const slow = s.hover > 0.5 ? 0.25 : 1;
      s.angle += dt * s.speed * slow * (1 + engine.starsOn * 0.35);
      const x = Math.cos(s.angle) * s.orbit;
      const z = Math.sin(s.angle) * s.orbit;
      const y = Math.sin(s.angle * 2 + s.tilt * 3) * s.tilt * 0.9;
      const bright = 0.35 + s.momentum * 0.85 + s.hover * 0.9;
      starArr[i]!.set(x, z, 0.35 + s.momentum * 0.55, bright);
      starArrB[i]!.set(s.momentum, 1 - s.momentum, y, s.hover);
      // project for DOM overlay
      tmp.set(x, y, z).project(camera);
      s.screenX = (tmp.x * 0.5 + 0.5) * w;
      s.screenY = (-tmp.y * 0.5 + 0.5) * h;
      s.visible = tmp.z < 1 && engine.starsOn > 0.4;
    }

    const u = mainU;
    u.uTime.value = engine.time;
    u.uMass.value = engine.mass;
    u.uDiskEnergy.value = engine.diskEnergy;
    u.uSpectral.value = engine.spectral;
    u.uLens.value = engine.lens;
    u.uShock.value = engine.shock;
    u.uBoot.value = engine.boot;
    u.uTurbulence.value = engine.turbulence;
    u.uGridOn.value = engine.gridOn;
    u.uStarsOn.value = engine.starsOn;
    u.uGold.value = engine.gold;
    u.uCamPos.value.copy(camera.position);
    u.uInvVP.value.copy(invVP);

    // pass 1: singularity
    quad.material = mainMat;
    renderer.setRenderTarget(sceneRT);
    renderer.render(scene, camOrtho);

    // pass 2: bright
    quad.material = brightMat;
    brightU.uScene.value = sceneRT.texture;
    renderer.setRenderTarget(bloomA);
    renderer.render(scene, camOrtho);

    // pass 3: separable blur, anamorphic on horizontal
    quad.material = blurMat;
    for (let p = 0; p < 3; p++) {
      blurU.uTex.value = bloomA.texture;
      blurU.uDir.value.set((1.4 + p * 1.5) / bloomA.width, 0);
      blurU.uAnamorphic.value = 1.9;
      renderer.setRenderTarget(bloomB);
      renderer.render(scene, camOrtho);

      blurU.uTex.value = bloomB.texture;
      blurU.uDir.value.set(0, (1.4 + p * 1.5) / bloomA.height);
      blurU.uAnamorphic.value = 0;
      renderer.setRenderTarget(bloomA);
      renderer.render(scene, camOrtho);
    }

    // pass 4: composite
    quad.material = compMat;
    compU.uScene.value = sceneRT.texture;
    compU.uBloom.value = bloomA.texture;
    compU.uTime.value = engine.time;
    compU.uScan.value = 0.5;
    compU.uRoll.value = VAULT_REDUCED ? 0 : 1;
    compU.uStreams.value = VAULT_REDUCED ? 0 : 0.5;
    if (vaultClockAt < 0 || engine.time - vaultClockAt > 60) {
      const d = new Date();
      vaultClockAt = engine.time;
      vaultClock = d.getHours() + d.getMinutes() / 60;
    }
    compU.uClock.value = vaultClock;
    compU.uExposure.value = engine.exposure;
    compU.uShock.value = engine.shock;
    compU.uSpectral.value = engine.spectral;
    compU.uBoot.value = engine.boot;
    compU.uAberration.value = 1 + engine.diskEnergy * 1.4;
    renderer.setRenderTarget(null);
    renderer.render(scene, camOrtho);
  }

  resize();
  raf = requestAnimationFrame(draw);

  const onResize = () => resize();
  window.addEventListener("resize", onResize);
  const onVis = () => {
    running = !document.hidden;
    last = performance.now();
    if (running) raf = requestAnimationFrame(draw);
  };
  document.addEventListener("visibilitychange", onVis);

  return {
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVis);
      sceneRT.dispose();
      bloomA.dispose();
      bloomB.dispose();
      geo.dispose();
      mainMat.dispose();
      brightMat.dispose();
      blurMat.dispose();
      compMat.dispose();
      renderer.dispose();
    },
    resize,
  };
}
