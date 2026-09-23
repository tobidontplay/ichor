// The shared gold studio. A procedural environment probe the mirror-polished
// ichor reflects: one overhead gold softbox, two vertical instrument-cyan strip
// speculars, an ember kicker, a horizon seam and a floor bounce. Mounted in
// every canvas that renders the physical substance so a metalness 1 body always
// has a gold world to mirror, never empty void.
import { Environment, Lightformer } from "@react-three/drei";

export function GoldEnvironment() {
  return (
    <Environment resolution={256} background={false}>
      {/* near-void gold backdrop: the mirror reads through contrast, bright
          source bands over dark void, so the fill stays barely above black */}
      <Lightformer
        form="rect"
        intensity={0.45}
        position={[0, 0, 7]}
        scale={[40, 40, 1]}
        color="#4a3010"
      />
      <Lightformer
        form="rect"
        intensity={0.3}
        position={[0, 0, -8]}
        rotation={[0, Math.PI, 0]}
        scale={[40, 40, 1]}
        color="#3a2810"
      />
      {/* overhead gold softbox: bright enough to read on the mirror, kept low
          enough that ACES never pushes a reflection past deep amber */}
      <Lightformer
        form="rect"
        intensity={2.8}
        position={[0, 5, 1]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[7, 2.6, 1]}
        color="#ffd08a"
      />
      {/* vertical instrument-cyan strip speculars, kept subtle so gold stays gold */}
      <Lightformer
        form="rect"
        intensity={1.5}
        position={[-4, 0, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[1.1, 9, 1]}
        color="#63e0ff"
      />
      <Lightformer
        form="rect"
        intensity={1.0}
        position={[4, 0, 2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[1.1, 9, 1]}
        color="#4fb8c9"
      />
      {/* warm side fills and the ember kicker low right: kept low so the
          cylinder sides (which face them directly) reflect amber, not pale */}
      <Lightformer
        form="rect"
        intensity={1.2}
        position={[-6, 1, 2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={[6, 9, 1]}
        color="#7a5a2a"
      />
      <Lightformer
        form="rect"
        intensity={0.6}
        position={[6, -1, 1]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={[5, 7, 1]}
        color="#d9a86b"
      />
      <Lightformer
        form="ring"
        intensity={1.2}
        position={[2.5, 3, 4]}
        scale={[3, 3, 1]}
        color="#ffa64d"
      />
      {/* horizon seam and floor bounce */}
      <Lightformer
        form="rect"
        intensity={1.6}
        position={[0, -5, 1]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[10, 6, 1]}
        color="#4a3010"
      />
      <Lightformer
        form="rect"
        intensity={1.2}
        position={[0, -2, 1]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[8, 8, 1]}
        color="#3a2810"
      />
    </Environment>
  );
}
