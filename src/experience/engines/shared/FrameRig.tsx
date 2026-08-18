import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { framing } from "@/experience/gl/framing";

/**
 * Holds an R3F camera at `base` scaled outward by the shared framing zoom, so
 * the whole engine reads inside the viewport at every window size.
 */
export function FrameRig({
  base,
  target = [0, 0, 0],
  fovBase,
  fovWide = 6,
}: {
  base: [number, number, number];
  target?: [number, number, number];
  fovBase?: number;
  fovWide?: number;
}) {
  const { camera } = useThree();
  const v = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3(...target));

  useFrame((_, dt) => {
    const k = framing.zoom;
    v.current.set(base[0] * k, base[1] * k, base[2] * k);
    camera.position.lerp(v.current, Math.min(1, dt * 3.4));
    camera.lookAt(look.current);
    const cam = camera as THREE.PerspectiveCamera;
    if (fovBase !== undefined && cam.isPerspectiveCamera) {
      const want = fovBase + fovWide * Math.min(1, Math.max(0, (k - 1.34) / 0.71));
      if (Math.abs(cam.fov - want) > 0.02) {
        cam.fov += (want - cam.fov) * Math.min(1, dt * 3);
        cam.updateProjectionMatrix();
      }
    }
  });

  return null;
}
