import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import type { LensId } from "./instrument/lenses";
import { Scene } from "./Scene";

/** Default export so this module can be React.lazy'd behind <ClientOnly>. */
export default function PrismCanvas({ lens, texSize }: { lens: LensId; texSize: number }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      }}
      camera={{ position: [2.55, 1.15, 7.6], fov: 42, near: 0.1, far: 80 }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.06;
        scene.background = new THREE.Color("#020204");
      }}
    >
      <Scene lens={lens} texSize={texSize} />
    </Canvas>
  );
}
