/**
 * GLSL for the instanced voxel territory: scanning plane, per-lens
 * chromatics, seismic debris, target lock, and the vortex dissolve.
 * The lattice is gold: dark-gold core, amber lens moods, ember heat on stress.
 */

export const voxelVertexShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScanY;
  uniform float uDissolve;
  uniform float uMode;      // 0 defense, 1 city, 2 seismic, 3 product
  uniform float uVoxelSize;

  attribute vec3 aOffset;   // column center (xz), y = base (0)
  attribute float aHeight;  // column height
  attribute vec4 aData;     // rand, utilityType, stress, fault

  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec2 vOffsetXZ;
  varying float vActivation;
  varying float vTopY;
  varying vec4 vData;
  varying float vShard;

  void main() {
    vec3 pos = position;
    float h = max(aHeight, 0.4);

    // Build the column: base box (-0.5..0.5) scaled to (voxel, height, voxel).
    vec3 local;
    local.x = pos.x * uVoxelSize;
    local.z = pos.z * uVoxelSize;
    local.y = (pos.y + 0.5) * h;
    vec3 world = local + aOffset;

    float topY = aOffset.y + h;
    vTopY = topY;

    // Seismic debris halo: high-stress voxels lift and orbit fault lines.
    // Gated to the seismic mode only, so the product scan keeps its form.
    vShard = 0.0;
    if (uMode > 1.5 && uMode < 2.5) {
      float lift = smoothstep(0.62, 0.92, aData.z);
      float orbit = uTime * 0.7 + aData.x * 6.2831;
      world.y += lift * (5.0 + 3.0 * sin(orbit));
      world.x += lift * 2.4 * cos(orbit) * (0.4 + aData.w);
      world.z += lift * 2.4 * sin(orbit) * (0.4 + aData.w);
      vShard = lift;
    }

    // Vortex dissolve: rotate around center, expand radius, rise on noise.
    if (uDissolve > 0.001) {
      vec2 c = aOffset.xz;
      float ang = atan(c.y, c.x);
      float rad = length(c);
      float na = ang + uDissolve * (2.5 + aData.x * 5.0);
      float nr = rad * (1.0 + uDissolve * 0.7) + uDissolve * 6.0;
      vec3 target = vec3(cos(na) * nr, world.y + uDissolve * (48.0 * aData.x + 22.0), sin(na) * nr);
      world = mix(world, target, uDissolve);
    }

    vNormalW = normalize(mat3(modelMatrix) * normal);
    vWorldPos = world;
    vOffsetXZ = aOffset.xz;
    vData = aData;

    // Activation: below the scanning plane => glass/glow (subsurface), above
    // => solid (surface). A crisp band keeps the cut level unmistakable.
    vActivation = 1.0 - smoothstep(uScanY - 1.2, uScanY + 1.2, topY);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(world, 1.0);
  }
`;

export const voxelFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScanY;
  uniform float uDissolve;
  uniform float uMode;
  uniform vec3 uLensColor;
  uniform vec3 uWater;
  uniform vec2 uTarget;
  uniform float uTargetActive;

  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying vec2 vOffsetXZ;
  varying float vActivation;
  varying float vTopY;
  varying vec4 vData;
  varying float vShard;

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 L = normalize(vec3(0.35, 1.0, 0.25));
    float diff = max(dot(N, L), 0.0);

    // Dormant: dark gold with micro surface noise (black edges, gold core).
    float grain = fract(sin(dot(vOffsetXZ, vec2(12.98, 78.23))) * 43758.545);
    vec3 graphite = vec3(0.13, 0.08, 0.025) + grain * 0.02;
    vec3 dormant = graphite * (0.35 + 0.65 * diff);

    // Activated chromatics per lens.
    vec3 activeCol = uLensColor;

    if (uMode < 0.5) {
      // DEFENSE: bright gold with height, capped so the top face never sums
      // into near-white under the fresnel rim.
      activeCol = uLensColor * (0.55 + 0.72 * diff);
    } else if (uMode < 1.5) {
      // CITY: distinct utility rhythms revealed under glass.
      float t = vData.y;
      if (t < 0.34) {
        // water main: slow sinusoid, gold
        float pulse = 0.55 + 0.45 * sin(uTime * 1.1 + vData.x * 6.2831);
        activeCol = uWater * pulse;
      } else if (t < 0.67) {
        // electrical conduit: sharp lens-tinted spikes, warm white-gold peak
        float spike = pow(fract(uTime * 1.8 + vData.x * 10.0), 9.0);
        activeCol = mix(uLensColor * 0.35, vec3(1.0, 0.8, 0.48), spike);
      } else {
        // fiber optic: constant flicker
        float fl = 0.5 + 0.5 * fract(sin(uTime * 26.0 + vData.x * 55.0) * 43758.545);
        activeCol = uLensColor * (0.45 + 0.85 * fl);
      }
    } else if (uMode < 2.5) {
      // SEISMIC: ember heat glow from below, hot shards.
      float stress = vData.z;
      float heat = 0.5 + 1.1 * stress;
      activeCol = uLensColor * heat;
      activeCol += vec3(1.0, 0.5, 0.2) * vShard * 0.8;
    } else {
      // PRODUCT: the cut face reads as material strata. A bright shell at each
      // profile wall, stitched seams between, ember core at the center.
      float shell = 1.0 - smoothstep(1.0, 9.0, vData.y);
      float core = vData.z;
      float seam = 0.5 + 0.5 * sin(vTopY * 1.35 + vData.x * 18.0);
      vec3 body = uLensColor * (0.4 + 0.55 * seam);
      activeCol = mix(body, uLensColor * 1.2, shell);
      activeCol += vec3(1.0, 0.52, 0.24) * core * 0.4;
    }

    vec3 col = mix(dormant, activeCol, vActivation);

    // Glass fresnel rim on activated voxels, kept low so the collective field
    // of rims reads as amber volume, not a white lattice.
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    col += activeCol * fres * vActivation * 0.5;

    // Scanning plane bright seam: the widest, hottest line in the field, so
    // the boundary between surface and subsurface always reads.
    float seam = smoothstep(3.5, 0.0, abs(vTopY - uScanY));
    col += uLensColor * seam * 0.8;

    // Target lock: illuminate the struck column, warm white-gold.
    if (uMode < 2.5 && uTargetActive > 0.5) {
      float d = distance(vOffsetXZ, uTarget);
      float prox = smoothstep(7.0, 0.0, d);
      col = mix(col, vec3(1.0, 0.9, 0.6), prox * 0.35);
      col += uLensColor * prox * 1.2;
    }

    // Fade slightly as voxels scatter so the vortex reads as air.
    col *= (1.0 - uDissolve * 0.25);

    gl_FragColor = vec4(col, 1.0);
  }
`;
