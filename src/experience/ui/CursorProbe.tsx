// The golden probe. A single DOM cursor mounted above every canvas and every
// engine layer so it can never be swallowed by an interior. Pointer-events
// none: it only reads the pointer, it never takes it.
import { useRef } from "react";
import { shaft } from "../engine";
import { pointer } from "../pointer";
import { rite } from "../rite";
import { useFrame } from "../useFrame";

const HIDDEN_PHASES = new Set(["afterimage"]);

export function CursorProbe() {
  const probe = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });
  // the hover boost lets go on an ease, so the probe never drops when the
  // lens it rested on is sealed and the hover clears
  const hov = useRef(0);

  useFrame(() => {
    const tx = rite.px * window.innerWidth * 0.5 + window.innerWidth * 0.5;
    const ty = -rite.py * window.innerHeight * 0.5 + window.innerHeight * 0.5;
    const p = pos.current;
    p.x += (tx - p.x) * 0.35;
    p.y += (ty - p.y) * 0.35;

    // the probe only answers a hand: until the visitor moves the pointer the
    // void stays unmarked (no gold dot waiting at the frame center)
    const hidden = HIDDEN_PHASES.has(rite.phase) || !pointer.hasMoved;
    const h = hov.current;
    hov.current = rite.hovered > h ? rite.hovered : h + (rite.hovered - h) * 0.12;
    const opacity = hidden ? 0 : 0.6 + rite.nearSeal * 0.9 + hov.current * 0.6;

    // Inside the Tomography Radar the gold dot is lost over the gold terrain
    // and gold UI, so there (and only there) the probe becomes a cyan ring
    // and crosshair on a dark halo (see .probe[data-radar] in styles.css)
    const radar = rite.insideEngine === 2 && shaft.lock === 2 ? "1" : "0";
    if (probe.current && probe.current.dataset["radar"] !== radar) {
      probe.current.dataset["radar"] = radar;
      trail.current?.setAttribute("data-radar", radar);
    }

    if (probe.current) {
      probe.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      probe.current.style.setProperty("--probe", opacity.toFixed(3));
    }
    if (trail.current) {
      const cur = parseFloat(trail.current.dataset["x"] ?? "0");
      const curY = parseFloat(trail.current.dataset["y"] ?? "0");
      const nx = cur + (p.x - cur) * 0.12;
      const ny = curY + (p.y - curY) * 0.12;
      trail.current.dataset["x"] = String(nx);
      trail.current.dataset["y"] = String(ny);
      trail.current.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
      // the trail obeys the same rule as the probe: no hand, no mark, so
      // Act 0 shows only the void and its prompt
      trail.current.style.opacity = hidden ? "0" : "0.5";
    }
  });

  return (
    <>
      <div ref={trail} className="probe-trail fixed left-0 top-0 z-[500] pointer-events-none" />
      <div ref={probe} className="probe fixed left-0 top-0 z-[500] pointer-events-none" />
    </>
  );
}
