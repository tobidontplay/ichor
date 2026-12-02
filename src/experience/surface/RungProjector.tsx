// Projects each Ichor collar's outer edge to the screen so the DOM tags can
// sit beside it. Draws nothing.
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RUNGS, altitudeToY } from "../core/altitude";
import { smooth } from "../rite";
import { ascentPresence, rungScreen } from "./rungs";

const _p = new THREE.Vector3();

export function RungProjector() {
  useFrame(({ camera }) => {
    const k = ascentPresence();
    RUNGS.forEach((r, i) => {
      const y = altitudeToY(r.at);
      _p.set(0.62, y, 0).project(camera);
      const s = rungScreen[i]!;
      s.x = (_p.x + 1) * 0.5 * window.innerWidth;
      s.y = (1 - _p.y) * 0.5 * window.innerHeight;
      const onScreen = _p.z < 1 && Math.abs(_p.y) < 0.92;
      s.on = onScreen ? k * smooth(4.2, 2.0, Math.abs(camera.position.y - y)) : 0;
    });
  });
  return null;
}
