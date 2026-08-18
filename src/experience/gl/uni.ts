import type * as THREE from "three";

/* eslint-disable @typescript-eslint/no-explicit-any */
// Hot-path uniform access. Typed loosely on purpose: this runs every frame.
export const uni = (m: THREE.ShaderMaterial): any => m.uniforms as any;
