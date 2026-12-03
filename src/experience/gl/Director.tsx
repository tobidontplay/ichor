import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, expo, rite, setPhase, SHAFT_HEIGHT, smooth, spring } from "../rite";
import { resetShaft, shaft } from "../engine";
import { SUMMIT_START } from "../engines";
import { midAt, stepMiddle } from "../surface/middle";
import { BOOT_CAMERA, TIMING } from "../core/tokens";
import { driveBody } from "../surface/drive";
import { coalesceAt, scaleT } from "../surface/act1";
import { boot as birth, stepBoot } from "../surface/boot";
import { ADAPTIVE_DPR, RES_SCALE } from "./resolution";

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// The director owns the clock, the timeline, the crane, and the shaft.
// Every other component only reads the store.
export function Director() {
  const { camera, gl, scene } = useThree();
  // R3F's own setter: it updates the renderer AND the viewport state, so the
  // post-processing composer resizes its targets with every DPR step
  const setDpr = useThree((s) => s.setDpr);

  // Shader prewarm: while the void holds, compile every material in the
  // scene (including the ones still hidden until a later act) so the birth
  // and the summit never stall on a first-use compile
  useEffect(() => {
    let cancelled = false;
    const warm = () => {
      if (cancelled) return;
      const hidden: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (!o.visible) {
          hidden.push(o);
          o.visible = true;
        }
      });
      const restore = () => hidden.forEach((o) => (o.visible = false));
      // compileAsync gathers the objects synchronously, so the forced
      // visibility can be undone at once; the programs finish in the background
      void gl.compileAsync(scene, camera).catch(() => undefined);
      restore();
    };
    // Let the first visible frame settle before compiling hidden engine and
    // summit materials. Compiling immediately after mount caused a long main
    // thread/GPU hitch on production laptops.
    let cancelWarm: () => void;
    if ("requestIdleCallback" in window) {
      const idle = window.requestIdleCallback(warm, { timeout: 2200 });
      cancelWarm = () => window.cancelIdleCallback(idle);
    } else {
      const timeout = globalThis.setTimeout(warm, 1200);
      cancelWarm = () => globalThis.clearTimeout(timeout);
    }
    return () => {
      cancelled = true;
      cancelWarm();
    };
  }, [gl, scene, camera]);

  useEffect(() => {
    rite.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    shaft.reduced = rite.reduced;
    camera.position.set(...BOOT_CAMERA.position);
    camera.lookAt(...BOOT_CAMERA.lookAt);
    // debug handle: the capture harness inspects what is visible per act
    (window as unknown as { __scene?: THREE.Scene }).__scene = scene;
  }, [camera, scene]);

  // mutable per-frame accumulators must survive re-renders (a re-render
  // recreating shaftReady as {v:false} would re-fire resetShaft mid-ascent).
  const frames = useRef<number[]>([]);
  const camVel = useRef({ y: 0, z: 0, x: 0 });
  const shaftReady = useRef(false);
  const bootOut = useRef(-1);

  useFrame((_, rawDt) => {
    // the timeline runs on wall time so a slow frame rate cannot slow the
    // birth; the camera springs keep their own capped clock so they never
    // oscillate at a low frame rate
    const tl = Math.min(rawDt, 0.5) * rite.timeScale;
    const phys = Math.min(tl, 1 / 30);
    rite.dt = phys;
    rite.t += tl;
    rite.phaseT += tl;
    let sealStepped = false;

    // ---- timeline: the birth of Ichor, not a ceremony -----------------------
    switch (rite.phase) {
      case "void": {
        // Act 0: the beating thread, alone on the black (drive.ts and the
        // surface draw it on rite.t). The first scroll starts the gathering
        stepBoot(tl);
        rite.density = 0;
        rite.dust = 0;
        rite.coalesce = 0;
        rite.letterOrder = null;
        if (birth.clock > 0) setPhase("coalesce");
        break;
      }
      case "coalesce": {
        // Act 1, a pure function of the scroll-fed boot clock so it follows
        // the visitor and can still be scrubbed: specks gather onto the
        // thread into a churning gold sphere, the sphere flattens into the
        // APOTHEOSIS slab while its letters pour in, the slab melts into
        // twelve droplets that hang in the black, the droplets fuse along the
        // thread into one liquid gold column, the system lines etch, then
        // the HUD fades in. When the visitor pauses, the clock holds and the
        // heartbeat carries on
        stepBoot(tl);
        coalesceAt(birth.clock, rite.reduced);
        rite.density = 0;
        if (birth.clock <= 0.0001 && birth.vel <= 0) {
          birth.clock = 0;
          birth.vel = 0;
          setPhase("void");
          break;
        }
        if (birth.clock >= scaleT(TIMING.intro.end, rite.reduced)) {
          rite.timeScale = 1;
          setPhase("choice");
        }
        break;
      }
      case "choice": {
        // The sealed lens: two discs beside the vein. A returning visitor's
        // saved lens auto-flares here and the ascent begins without a click;
        // a first visitor seals by clicking a disc.
        if (birth.vel < 0) stepBoot(tl);
        coalesceAt(birth.clock, rite.reduced);
        if (birth.clock < scaleT(TIMING.intro.end, rite.reduced) - 0.01) {
          rite.path = null;
          rite.sealLock = 0;
          rite.choiceFlare = 0;
          setPhase("coalesce");
          break;
        }
        // the scroll that finished the gathering carries straight into the
        // reach: what is left of its glide speeds the lenses outward
        birth.vel *= Math.exp(-TIMING.boot.friction * tl);
        // (still gentle enough that the buds grow out of the collar the column
        // gathered at the end of the intro rather than popping, but quick:
        // measured from the first visible lens to 90% of its reach, the grow
        // is about 0.5 s at rest, it was about 0.7 s at 0.95)
        rite.choiceReveal = expo(rite.choiceReveal, 1, 1.3 + birth.vel * 0.6, tl);
        if (rite.path) {
          // on the capped physics clock: a slow frame (a shader warming up at
          // the hand-off) must not shrink a lens by a visible step
          rite.sealLock = expo(rite.sealLock, 1, 1.6, phys);
          rite.choiceFlare = expo(rite.choiceFlare, 1, 2.2, phys);
          sealStepped = true;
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
        coalesceAt(Infinity, rite.reduced);
        if (!shaftReady.current) {
          resetShaft();
          shaftReady.current = true;
        }
        break;
      }
    }

    // a live pick keeps pouring after the hand-off into the ascent: the seal
    // and the flare carry on to 1 on their own curves, so the lenses, the
    // ring and the path mark finish melting into the column rather than
    // freezing (and then cutting) at the phase change
    // (only once per frame: the frame that flips choice into ascent already
    // stepped it above)
    if (
      rite.path &&
      !sealStepped &&
      rite.phase !== "choice" &&
      rite.phase !== "void" &&
      rite.phase !== "coalesce"
    ) {
      rite.sealLock = expo(rite.sealLock, 1, 1.6, phys);
      rite.choiceFlare = expo(rite.choiceFlare, 1, 2.2, phys);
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

    stepMiddle(phys);
    driveBody();

    // ---- the crane ----------------------------------------------------------
    const boot = rite.phase === "void" || rite.phase === "coalesce" || rite.phase === "choice";

    const breath = Math.sin(rite.t * 0.55) * 0.06 + rite.flow * 0.5;
    rite.breath = breath;

    // 1 while the boot framing holds, then a smooth ease (zero speed at both
    // ends) to 0 over 1.4 seconds once the ascent begins, so the crane's
    // target, its pitch and its roll glide from the boot frame to the climb
    // frame instead of switching on one frame. The first frame adopts the
    // current state (deep links and debug jumps).
    if (bootOut.current < 0) bootOut.current = boot ? 0 : 99;
    bootOut.current = boot ? 0 : bootOut.current + phys;
    const bm = 1 - smooth(0, 1.4, bootOut.current);

    const targetY = lerp(rite.altitude * SHAFT_HEIGHT, BOOT_CAMERA.position[1], bm);
    // the camera closes in at each in-shaft reveal so the product and
    // interface morphs fill the frame; the reveal bodies ride the crane, so
    // the camera holds close and stays level across each whole reveal window
    // the middle: the camera holds close while the shoe and the screen are
    // out of the body, and leans in a little more at the wall
    const ms = midAt(rite.altitude);
    const reveal = boot ? 0 : Math.max(ms.productPresence, ms.mess, ms.screen);
    const revealPush = reveal * 1.4 + (boot ? 0 : ms.wallLoud * 0.35);
    const revealLook = reveal;
    const ascentZ = Math.max(
      2.4,
      5.0 -
        rite.flow * 0.85 -
        rite.membrane * 2.1 +
        rite.spiral * 0.6 -
        rite.offering * 1.0 -
        revealPush,
    );
    const targetZ = lerp(ascentZ, BOOT_CAMERA.position[2], bm);
    // Acts 0 to 2 hold the camera still: no pointer parallax during the birth
    // the screen grows out to the right of the column: the crane slides over
    // a little so the whole screen (and the wall's knock) stays in frame
    const targetX =
      rite.px * 0.34 * (1 - bm) + (boot ? 0 : ms.productPresence * 0.2 + ms.screen * 0.55);

    const [cy, cvy] = spring(camera.position.y, camVel.current.y, targetY, 55, 12, phys);
    const [cz, cvz] = spring(camera.position.z, camVel.current.z, targetZ, 26, 9, phys);
    const [cx, cvx] = spring(camera.position.x, camVel.current.x, targetX, 18, 8, phys);
    camera.position.set(cx, cy, cz);
    // debug handle: the verify harness reads the crane position to wait for
    // convergence before screenshotting, since the canvas loop runs slow
    (window as unknown as { __cam?: [number, number, number] }).__cam = [cx, cy, cz];
    const w = window as unknown as { __frames?: number };
    w.__frames = (w.__frames ?? 0) + 1;
    camVel.current.y = cvy;
    camVel.current.z = cvz;
    camVel.current.x = cvx;

    // the reveal bodies bloom at the camera's own level, so the look target
    // drops out of its upward pitch while they are present, framing the form
    const ascentLookY =
      camera.position.y + 1.6 + rite.spiral * 1.2 + rite.offering * 1.4 - revealLook * 1.3;
    const look = new THREE.Vector3(
      rite.px * 0.25 + (boot ? 0 : ms.productPresence * 0.2 + ms.screen * 0.55),
      lerp(ascentLookY, BOOT_CAMERA.lookAt[1], bm),
      0,
    );
    camera.lookAt(look);
    camera.rotation.z = lerp(
      -rite.px * 0.02 + Math.sin(rite.t * 0.21) * 0.004,
      camera.rotation.z,
      bm,
    );
    if ("fov" in camera) {
      const cam = camera as THREE.PerspectiveCamera;
      const fov = 42 + rite.flow * 5 + rite.membrane * 6 - rite.spiral * 2 + rite.offering * 8;
      cam.fov += (fov - cam.fov) * (1 - Math.exp(-4 * phys));
      cam.updateProjectionMatrix();
    }

    // resolution: the rite renders at the device pixel ratio (capped at 2)
    // times the opt-in ?res= scale, and never drops it on its own. The old
    // frame-time driven drop is opt-in only (?dpr=adaptive), because it
    // softened the birth exactly when it is most detailed. Inside an engine
    // interior the ceiling is lower, as before.
    const maxDpr = (rite.insideEngine ? 1.25 : Math.min(2, window.devicePixelRatio)) * RES_SCALE;
    const minDpr = 0.75 * RES_SCALE;
    frames.current.push(rawDt);
    // debug: the capture harness can pin the pixel ratio for crisp frames
    const pin = (window as unknown as { __dprPin?: number }).__dprPin;
    if (pin) {
      if (gl.getPixelRatio() !== pin * RES_SCALE) setDpr(pin * RES_SCALE);
      frames.current.length = 0;
    } else if (!ADAPTIVE_DPR) {
      frames.current.length = 0;
      if (Math.abs(gl.getPixelRatio() - maxDpr) > 1e-3) setDpr(maxDpr);
      rite.quality = gl.getPixelRatio();
    } else if (frames.current.length > 45) {
      const avg = frames.current.reduce((a, b) => a + b, 0) / frames.current.length;
      frames.current.length = 0;
      const dpr = gl.getPixelRatio();
      if (avg > 1 / 45 && dpr > minDpr) setDpr(Math.max(minDpr, dpr - 0.25));
      else if (avg < 1 / 58 && dpr < maxDpr) setDpr(Math.min(maxDpr, dpr + 0.25));
      rite.quality = gl.getPixelRatio();
    }
  }, -1);

  return null;
}
