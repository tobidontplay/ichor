import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, expo, rite, setPhase, SHAFT_HEIGHT, smooth, spring } from "../rite";
import { resetShaft, shaft } from "../engine";
import { INTERFACE_REVEAL, PRODUCT_REVEAL, SUMMIT_START } from "../engines";

// The director owns the clock, the timeline, the crane, and the shaft.
// Every other component only reads the store.
export function Director() {
  const { camera, gl } = useThree();

  useEffect(() => {
    rite.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    shaft.reduced = rite.reduced;
    camera.position.set(0, 1.05, 8.8);
    camera.lookAt(0, 1.25, 0);
  }, [camera]);

  // mutable per-frame accumulators must survive re-renders (a re-render
  // recreating shaftReady as {v:false} would re-fire resetShaft mid-ascent).
  const frames = useRef<number[]>([]);
  const camVel = useRef({ y: 0, z: 0, x: 0 });
  const shaftReady = useRef(false);

  useFrame((_, rawDt) => {
    // the timeline runs on wall time so a slow frame rate cannot slow the
    // birth; the camera springs keep their own capped clock so they never
    // oscillate at a low frame rate
    const tl = Math.min(rawDt, 0.5) * rite.timeScale;
    const phys = Math.min(tl, 1 / 30);
    rite.dt = phys;
    rite.t += tl;
    rite.phaseT += tl;

    // ---- timeline: the birth of Ichor, not a ceremony -----------------------
    switch (rite.phase) {
      case "void": {
        // pure absence: the density readout reads 0.000 and the field stays void
        rite.density = expo(rite.density, 0, 0.4, tl);
        if (rite.phaseT > (rite.reduced ? 0.5 : 2.0)) setPhase("coalesce");
        break;
      }
      case "coalesce": {
        // The whole birth, staged on the phase clock: dust converges into a
        // churning sphere, the sphere flattens into the engraved wordmark slab,
        // the slab shatters into droplets, and the droplets converge into the
        // vein as it pours. One continuous gesture, never a cut.
        const R = rite.reduced;
        const t = rite.phaseT;
        const s = (n: number) => (R ? n * 0.42 : n);

        // A: dust -> sphere, the void's first intention. The gather runs
        // slower than the phase gate so the sphere reaches full size before
        // the churn ramps (calm first, restless later)
        rite.coalesce = expo(rite.coalesce, 1, R ? 3.2 : 1.05, tl);
        rite.gather = expo(rite.gather, 1, R ? 1.6 : 0.55, tl);
        rite.density = expo(rite.density, 0.05, 0.8, tl);

        // B: the sphere flattens into the APOTHEOSIS slab while its letters
        // pour in one by one, in a random order
        if (t >= s(4.6)) {
          rite.wordmark = expo(rite.wordmark, 1, R ? 3.4 : 1.5, tl);
          if (!rite.wordmarkOrder) {
            const order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
            for (let i = order.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              const tmp = order[i]!;
              order[i] = order[j]!;
              order[j] = tmp;
            }
            rite.wordmarkOrder = order;
            rite.wordmarkT = 0;
          }
          rite.wordmarkT += tl;
          const stagger = (R ? 0.42 : 1.0) * 0.3;
          for (let i = 0; i < 10; i++) {
            const start = rite.wordmarkOrder.indexOf(i) * stagger;
            rite.wordmarkReveal[i] = expo(
              rite.wordmarkReveal[i]!,
              clamp((rite.wordmarkT - start) / 0.45),
              4.0,
              tl,
            );
          }
        }

        // D: the slab shatters into droplets; the burst is quick so the swarm
        // can pause, suspended in the black, before the vein forms
        if (t >= s(8.4)) {
          rite.shatter = expo(rite.shatter, 1, R ? 3.6 : 2.7, tl);
          rite.wordmark = expo(rite.wordmark, 0, 2.4, tl);
          rite.wordmarkOrder = null;
          for (let i = 0; i < 10; i++) rite.wordmarkReveal[i] = 0;
        }

        // E: the suspended droplets converge into the vein as it pours, and the
        // system lines etch
        if (t >= s(10.6)) {
          rite.veinForm = expo(rite.veinForm, 1, R ? 4.0 : 1.8, tl);
          rite.bootDone = expo(rite.bootDone, 1, R ? 3.2 : 1.2, tl);
        }

        // F: the birth settles, then the visitor is handed to the choice
        if (t >= s(12.8) && rite.bootDone > 0.92) {
          rite.timeScale = 1;
          setPhase("choice");
        }
        break;
      }
      case "choice": {
        // The sealed lens: two discs beside the vein. A returning visitor's
        // saved lens auto-flares here and the ascent begins without a click;
        // a first visitor seals by clicking a disc.
        rite.choiceReveal = expo(rite.choiceReveal, 1, 1.2, tl);
        // the boot finishes settling here so the vein unwinds to its resting
        // gauge and the birth swell dissolves completely
        rite.bootDone = expo(rite.bootDone, 1, 1.2, tl);
        if (rite.path) {
          rite.sealLock = expo(rite.sealLock, 1, 1.6, tl);
          rite.choiceFlare = expo(rite.choiceFlare, 1, 2.2, tl);
          const hold = rite.reduced ? 0.8 : 1.6;
          if (rite.phaseT > hold && rite.sealLock > 0.9) {
            rite.hovered = 0;
            setPhase("ascent");
          }
        }
        break;
      }
      case "ascent":
      case "summit":
      case "offering":
      case "afterimage": {
        // the scattered droplets finish converging into the central vein
        rite.veinForm = expo(rite.veinForm, 1, 1.8, tl);
        rite.bootDone = expo(rite.bootDone, 1, 1.2, tl);
        if (!shaftReady.current) {
          resetShaft();
          shaftReady.current = true;
        }
        break;
      }
    }

    // ---- ascent physics: stepped on the shared DOM clock so the shaft and the
    // membrane keep easing even while this canvas is paused inside an engine ---
    rite.flow = expo(rite.flow, clamp(Math.abs(shaft.velocity) * 2.4), 6, tl);
    rite.turbulence = expo(
      rite.turbulence,
      clamp(Math.abs(shaft.velocity) * 3.4) * (rite.reduced ? 0.3 : 1),
      4.5,
      tl,
    );
    // the summit temp must land on exactly 1800K (612 + 1188 * 1.0): the
    // reading climbs past it otherwise and the HUD shows a false value
    rite.temp = expo(rite.temp, clamp(rite.altitude * 0.85 + rite.spiral * 0.4, 0, 1), 2.5, tl);
    rite.density = expo(
      rite.density,
      rite.phase === "summit" || rite.phase === "offering"
        ? 0.98
        : rite.phase === "ascent"
          ? 0.42 + rite.flow * 0.5
          : rite.density,
      1.5,
      tl,
    );

    // summit and offering
    if (rite.phase === "ascent" && rite.altitude > SUMMIT_START) setPhase("summit");
    if (rite.phase === "summit" && rite.altitude < SUMMIT_START - 0.04) setPhase("ascent");
    rite.spiral = expo(
      rite.spiral,
      rite.phase === "summit" || rite.phase === "offering" || rite.phase === "afterimage"
        ? 1
        : clamp((rite.altitude - 0.82) / 0.16) * 0.3,
      1.6,
      tl,
    );
    if (rite.phase === "offering") {
      rite.offering = clamp(rite.offering + tl * 0.62);
      if (rite.offering >= 1) {
        rite.flash = 1;
        setPhase("afterimage");
      }
    }
    if (rite.phase === "afterimage") {
      // the flash holds white-hot long enough to cover the final collapse
      // even on slow machines, then drops quickly so the white-gold ghost
      // hands off to the void
      rite.flash = rite.phaseT < 0.6 ? 1 : expo(rite.flash, 0, 1.6, tl);
      rite.afterimage = expo(rite.afterimage, 1, 0.7, tl);
    }

    // ---- the crane ----------------------------------------------------------
    const boot = rite.phase === "void" || rite.phase === "coalesce" || rite.phase === "choice";

    const breath = Math.sin(rite.t * 0.55) * 0.06 + rite.flow * 0.5;
    rite.breath = breath;

    const targetY = boot ? 1.05 : rite.altitude * SHAFT_HEIGHT;
    // the birth is framed from a distance so the sphere, the wordmark and the
    // droplet swarm all read inside the void, not as a wall; the camera tightens
    // slightly as the droplets converge into the vein, then climbs at ascent
    // the camera closes in as the droplets pour into the vein, then again at
    // each in-shaft reveal so the product and interface morphs fill the frame
    // the reveal bodies ride the crane, so the camera holds close and stays
    // level across each whole reveal window, not only at the exact altitude
    const prodGate = 1 - smooth(0.05, 0.1, Math.abs(rite.altitude - (PRODUCT_REVEAL + 0.03)));
    const ifaceGate = 1 - smooth(0.05, 0.1, Math.abs(rite.altitude - INTERFACE_REVEAL));
    const reveal = Math.max(prodGate, ifaceGate);
    const revealPush = reveal * 1.4;
    const revealLook = reveal;
    const targetZ = boot
      ? Math.max(
          6.2,
          8.8 - rite.gather * 0.8 - rite.wordmark * 0.7 + rite.shatter * 0.3 - rite.veinForm * 2.4,
        )
      : Math.max(
          2.4,
          5.0 -
            rite.flow * 0.85 -
            rite.membrane * 2.1 +
            rite.spiral * 0.6 -
            rite.offering * 1.0 -
            revealPush,
        );
    const targetX = rite.px * (boot ? 0.12 : 0.34);

    const [cy, cvy] = spring(camera.position.y, camVel.current.y, targetY, 55, 12, phys);
    const [cz, cvz] = spring(camera.position.z, camVel.current.z, targetZ, 26, 9, phys);
    const [cx, cvx] = spring(camera.position.x, camVel.current.x, targetX, 18, 8, phys);
    camera.position.set(cx, cy, cz);
    // debug handle: the verify harness reads the crane position to wait for
    // convergence before screenshotting, since the canvas loop runs slow
    (window as unknown as { __cam?: [number, number, number] }).__cam = [cx, cy, cz];
    camVel.current.y = cvy;
    camVel.current.z = cvz;
    camVel.current.x = cvx;

    // the reveal bodies bloom at the camera's own level, so the look target
    // drops out of its upward pitch while they are present, framing the form
    const look = new THREE.Vector3(
      rite.px * 0.25,
      boot
        ? 1.25
        : camera.position.y + 1.6 + rite.spiral * 1.2 + rite.offering * 1.4 - revealLook * 1.3,
      0,
    );
    camera.lookAt(look);
    camera.rotation.z = -rite.px * 0.02 + Math.sin(rite.t * 0.21) * 0.004;
    if ("fov" in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      const fov = 42 + rite.flow * 5 + rite.membrane * 6 - rite.spiral * 2 + rite.offering * 8;
      cam.fov += (fov - cam.fov) * (1 - Math.exp(-4 * phys));
      cam.updateProjectionMatrix();
    }

    // adaptive resolution: lower ceiling while inside an engine
    const maxDpr = rite.insideEngine ? 1.25 : Math.min(2, window.devicePixelRatio);
    frames.current.push(rawDt);
    if (frames.current.length > 45) {
      const avg = frames.current.reduce((a, b) => a + b, 0) / frames.current.length;
      frames.current.length = 0;
      const dpr = gl.getPixelRatio();
      if (avg > 1 / 45 && dpr > 0.75) gl.setPixelRatio(Math.max(0.75, dpr - 0.25));
      else if (avg < 1 / 58 && dpr < maxDpr) gl.setPixelRatio(Math.min(maxDpr, dpr + 0.25));
      rite.quality = gl.getPixelRatio();
    }
  }, -1);

  return null;
}
