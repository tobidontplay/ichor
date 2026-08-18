import * as THREE from "three";
import { framing } from "@/experience/gl/framing";
import {
  quadVertexShader,
  singularityFragmentShader,
  brightPassShader,
  blurShader,
} from "../shaders/singularity";
import { compositeFragmentShader } from "../shaders/composite";
import { rite } from "../../../rite";

const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt));

const OFFERING_REDUCED =
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The Offering. The summit singularity, sealed out of the shaft Harbinger and
 * unsealed here: the golden event horizon that accepts the brief. Same ray
 * march and bloom pipeline as the vault, but the cold spectrum is overridden
 * by uGold and every energy term is read from the organism, so the Offering is
 * driven by the rite itself, not by engine state.
 */
export function createOfferingEngine(canvas: HTMLCanvasElement, opts: { presence: () => number }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x020204, 1);
  const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const camOrtho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geo = new THREE.PlaneGeometry(2, 2);

  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 4000);

  // the offering is a sealed body: no beams, no portfolio stars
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
    uGridOn: { value: 0 },
    uStarsOn: { value: 0 },
    uGold: { value: 1 },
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
    uThreshold: { value: 0.45 },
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
  const RENDER_SCALE = 0.6;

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
  let raf = 0;
  let last = performance.now();
  let running = true;
  let time = 0;
  let boot = 0;
  let clock = 0;
  let clockAt = -1;

  function draw(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += dt;

    const want = opts.presence();
    if (want < 0.012) {
      canvas.style.visibility = "hidden";
      return;
    }
    canvas.style.visibility = "visible";

    boot = damp(boot, 1, 0.8, dt);
    const t = rite.temp;
    const dens = rite.density;
    const flash = rite.flash;
    const after = rite.afterimage;

    mainU.uTime.value = time;
    mainU.uBoot.value = boot;
    mainU.uMass.value = 0.85 + t * 0.5 + flash * 0.3;
    mainU.uDiskEnergy.value = 0.32 + dens * 0.55 + flash * 0.65;
    mainU.uSpectral.value = t;
    mainU.uLens.value = 1.05 + rite.turbulence * 0.6;
    mainU.uShock.value = flash;
    mainU.uTurbulence.value = 0.14 + rite.turbulence * 0.55;

    // slow axial drift; reduced motion still orbits at half rate
    const speed = OFFERING_REDUCED ? 0.02 : 0.05;
    const cd = 7.4 * (framing.zoom / 1.34);
    camera.fov = 46;
    camera.position.set(Math.cos(time * speed + 0.6) * cd, 0.55, Math.sin(time * speed + 0.6) * cd);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    invVP.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
    mainU.uCamPos.value.copy(camera.position);
    mainU.uInvVP.value.copy(invVP);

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
      blurU.uAnamorphic.value = 2.2;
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
    compU.uTime.value = time;
    compU.uShock.value = flash;
    compU.uSpectral.value = t;
    compU.uBoot.value = boot;
    compU.uExposure.value = 1.0 + flash * 1.4 + after * 0.9;
    compU.uAberration.value = 1.0 + flash * 1.8;
    compU.uVignette.value = 0.8;
    compU.uScan.value = 0.45;
    compU.uRoll.value = OFFERING_REDUCED ? 0 : 1;
    compU.uStreams.value = OFFERING_REDUCED ? 0 : 0.4;
    if (clockAt < 0 || time - clockAt > 60) {
      const d = new Date();
      clockAt = time;
      clock = d.getHours() + d.getMinutes() / 60;
    }
    compU.uClock.value = clock;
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
