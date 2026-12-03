// Act 2 picking and labels. The lenses themselves are drawn by the Ichor
// body (surface/choice.ts + drive.ts); this component only adds invisible
// hit discs where the lenses sit, eases the pointer bloom, and projects the
// label anchors for the DOM instrument.
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { clamp, rite, selectPath, smooth } from "../rite";
import { LENSES, LENS, lensState } from "./choice";

const _p = new THREE.Vector3();

function LensHit({ index }: { index: 0 | 1 }) {
  const mesh = useRef<THREE.Mesh>(null);
  const lens = LENSES[index]!;
  const hoverIndex = index + 1;
  const geo = useMemo(() => new THREE.CircleGeometry(LENS.radius * 1.15, 32), []);
  // a hit target only: it never draws a pixel
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true }),
    [],
  );

  useFrame((state, rawDt) => {
    const m = mesh.current;
    if (!m) return;
    const s = lensState(index);
    m.position.set(s.x, s.y, s.z + 0.2);
    m.visible = s.presence > 0.5 && rite.path === null;
    const dt = Math.min(rawDt, 1 / 30);

    // bloom: how close the probe rests to this lens, projected through the
    // camera, eased so the twin dims as one continuous pour
    const cam = state.camera as THREE.PerspectiveCamera;
    _p.set(s.x, s.y, s.z).project(cam);
    const dx = _p.x - rite.px;
    const dy = _p.y - rite.py;
    const hovered = rite.hovered === hoverIndex && rite.path === null;
    const prox = clamp(smooth(0.45, 0.06, Math.hypot(dx, dy)) + (hovered ? 0.45 : 0));
    // after a pick the hover lets go gently (the lens is pouring back into the
    // column), so the bloom eases out along with it
    const target = rite.phase === "choice" || rite.path !== null ? prox * s.presence : 0;
    const rate = rite.path !== null ? 4 : 8;
    rite.discBloom[index] += (target - rite.discBloom[index]) * (1 - Math.exp(-rate * dt));

    // the DOM label sits just under the lens rim, in CSS pixels
    _p.set(s.x, s.y - Math.max(s.radius, 0.2) - 0.22, s.z).project(cam);
    rite.discLabel[index * 2] = (_p.x + 1) * 0.5 * window.innerWidth;
    rite.discLabel[index * 2 + 1] = (1 - _p.y) * 0.5 * window.innerHeight;
    if (index === 0) rite.discLabelOn = s.label;
  });

  return (
    <mesh
      ref={mesh}
      geometry={geo}
      material={mat}
      visible={false}
      onPointerOver={() => {
        // raycasts ignore visibility, so a retired lens must refuse the hand
        if (!mesh.current?.visible) return;
        rite.hovered = hoverIndex;
      }}
      onPointerOut={() => {
        if (rite.hovered === hoverIndex) rite.hovered = 0;
      }}
      onClick={(e) => {
        if (!mesh.current?.visible || rite.phase !== "choice") return;
        e.stopPropagation();
        selectPath(lens.id);
      }}
    />
  );
}

export function ChoiceLobes() {
  return (
    <>
      <LensHit index={0} />
      <LensHit index={1} />
    </>
  );
}
