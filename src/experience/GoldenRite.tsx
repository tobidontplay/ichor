import { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { useFrame } from "./useFrame";
import { Field } from "./gl/Field";
import { GoldEnvironment } from "./gl/GoldEnvironment";
import { Director } from "./gl/Director";
import { Tendrils } from "./gl/Tendrils";
import { OfferingStream } from "./gl/Thresholds";
import { ChoiceLobes } from "./surface/ChoiceLobes";
import { forgeActs, forgeBlend } from "./surface/forge";
import { RES_SCALE } from "./gl/resolution";
import { WarrantTrace } from "../warrant/WarrantTrace";
import { RungProjector } from "./surface/RungProjector";
import { Forge } from "./gl/Forge";
import { Post } from "./gl/Post";
import { Instrument } from "./ui/Instrument";
import { ThresholdStack } from "./ui/EngineThreshold";
import { CursorProbe } from "./ui/CursorProbe";
import { EngineInterior } from "./EngineInterior";
import { IchorMembrane } from "./gl/IchorMembrane";
import { IchorSurface } from "./surface/IchorSurface";
import { IchorDust } from "./surface/IchorDust";
import { surface } from "./surface/surface";
import { coalesceAt } from "./surface/act1";
import { Middle } from "./ui/Middle";
import { RevealStack } from "./ui/RevealStack";
import { SummitCommerce } from "./ui/SummitCommerce";
import { AltitudeLadder } from "./ui/AltitudeLadder";
import { rite, selectPath, setPhase } from "./rite";
import { boot } from "./surface/boot";
import { enter, exitEngine, input, leaveEngine, seek } from "./engine";
import { frameWheel, framing } from "./gl/framing";
import { pointer } from "./pointer";
import { overRadarView } from "./engines/radarView";
import { useShaftStep, wireFrameLoop } from "./useShaftStep";
import { installOverlapDebug } from "./debug/overlap";

// The whole organism: one canvas, one clock, one bloodstream.
export default function GoldenRite() {
  const [reduced, setReduced] = useState(false);
  const backdrop = useRef<HTMLDivElement>(null);

  // ascension physics live on the shared DOM clock, independent of the canvas
  // render loop, so the shaft and membrane never freeze while inside an engine
  useShaftStep();

  // The void backdrop turns warm as the membrane rises. If a compositor hiccup
  // ever drops the canvas and the gold layers for a frame, the exposed ground
  // reads as liquid amber, never as a black flash.
  useFrame(() => {
    const el = backdrop.current;
    if (!el) return;
    const m = rite.membrane;
    const r = (0.0078 + 0.152 * m) * 255;
    const g = (0.0078 + 0.092 * m) * 255;
    const b = (0.0157 + 0.026 * m) * 255;
    el.style.backgroundColor = `rgb(${r.toFixed(0)}, ${g.toFixed(0)}, ${b.toFixed(0)})`;
  });

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    rite.reduced = mq.matches;
    // debug handle for instrumentation of the organism during development
    (window as unknown as { __rite?: typeof rite }).__rite = rite;
    (window as unknown as { __drive?: unknown }).__drive = {
      rite,
      seek,
      enter,
      exitEngine,
      input,
      setPhase,
      selectPath,
      framing,
      surface,
      coalesceAt,
      boot,
      forge: { blend: forgeBlend, acts: forgeActs },
    };
    if (new URLSearchParams(window.location.search).get("debug") === "overlap")
      installOverlapDebug();

    const onPointer = (e: PointerEvent) => {
      rite.px = (e.clientX / window.innerWidth) * 2 - 1;
      rite.py = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.x = rite.px;
      pointer.y = rite.py;
      pointer.nx = e.clientX / window.innerWidth;
      pointer.ny = e.clientY / window.innerHeight;
      pointer.hasMoved = true;
    };
    // wheel travel gathered in the frame around the radar before it counts as
    // a decision to leave (one mouse notch, or a short trackpad stroke), so a
    // stray sub-pixel trackpad tick never throws the visitor out
    let frameAcc = 0;
    let frameAt = 0;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      // Resident inside the radar: scrolling ON the radar view keeps zooming
      // (wheel-up first pulls the zoom back to the widest floor, then hands the
      // plunge back; wheel-down zooms in). Scrolling in the surrounding frame
      // (chassis, HUD panels, margins) leaves the interior with no RETRACT
      // click and carries on through the rite: up retracts and rises toward
      // Act 0, down pushes on through.
      if (rite.insideEngine === 1) {
        // Firefox line mode reports ~3 per notch; normalise to pixels
        const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
        if (!overRadarView(e)) {
          const now = performance.now();
          if (now - frameAt > 400 || Math.sign(frameAcc) !== Math.sign(dy)) frameAcc = 0;
          frameAt = now;
          frameAcc += dy;
          if (Math.abs(frameAcc) >= 48) {
            frameAcc = 0;
            leaveEngine(dy < 0 ? -1 : 1);
          }
        } else if (dy < 0) {
          frameAcc = 0;
          if (framing.zoom > 1.02) {
            frameWheel(-Math.abs(dy));
          } else {
            // Once the view is fully pulled back, the next upward gesture
            // must return to the shaft instead of getting trapped in the
            // engine's local input handler.
            leaveEngine(-1);
          }
        } else {
          frameAcc = 0;
          frameWheel(dy);
        }
        return;
      }
      input(e.deltaY * 0.00042);
    };
    let touchY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? 0;
      input((touchY - y) * 0.0016);
      touchY = y;
    };
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT")) return;
      switch (e.key) {
        case "ArrowUp":
        case "w":
          input(-0.02);
          break;
        case "ArrowDown":
        case "s":
          input(0.02);
          break;
        case "PageUp":
          input(-0.12);
          break;
        case "PageDown":
          input(0.12);
          break;
        case " ":
          e.preventDefault();
          input(0.08);
          break;
        case "End":
          seek(1);
          break;
        case "Home":
          seek(0);
          break;
        case "Escape":
          exitEngine();
          break;
      }
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={backdrop} className="fixed inset-0 bg-void">
      <Canvas
        dpr={[0.75 * RES_SCALE, 2 * RES_SCALE]}
        gl={{
          antialias: false,
          alpha: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        camera={{ fov: 42, near: 0.05, far: 300, position: [0, 0.95, 5.2] }}
        onCreated={({ gl, setFrameloop }) => {
          gl.toneMapping = THREE.NoToneMapping;
          // linear base such that ACES + sRGB output reads #020204
          gl.setClearColor(new THREE.Color(0.0018, 0.0018, 0.004), 1);
          wireFrameLoop(setFrameloop);
        }}
      >
        <Director />
        {/* the gold punctual rig: the substance is a mirror-polished metal, so
            broad fill flattens it to a uniform gold smear. The key grazes from
            the side so its sharp clearcoat specular reads as a vertical streak;
            everything else is a whisper so the mirror can show the void */}
        <directionalLight position={[-7, 4, 3]} intensity={0.55} color="#ffd08a" />
        <directionalLight position={[5, 2, 2]} intensity={0.2} color="#7a5a2a" />
        <directionalLight position={[2, -3, 3]} intensity={0.24} color="#ffa64d" />
        <ambientLight intensity={0.18} color="#3a2810" />
        {/* the gold studio the mirror reflects, so the metal reads as polished gold */}
        <GoldEnvironment />
        <Field />
        {/* the Ichor body: one continuous raymarched surface for every act */}
        <IchorSurface />
        <IchorDust />
        <Tendrils />
        <ChoiceLobes />
        <RungProjector />
        <Forge />
        <OfferingStream count={reduced ? 500 : 1400} />
        <Post />
      </Canvas>
      <Instrument />
      <AltitudeLadder />
      <IchorMembrane />
      <ThresholdStack />
      <WarrantTrace />
      <RevealStack />
      <Middle />
      <SummitCommerce />
      <EngineInterior />
      <CursorProbe />
    </div>
  );
}
