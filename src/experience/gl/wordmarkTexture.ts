// The APOTHEOSIS wordmark mask. A single lazy canvas texture shared by the
// ichor substance (the sphere flattens into the engraved plate and samples
// this to carve the letters). The reveal is baked into the texture: letters
// are poured in top-down one at a time, so the shader never needs the per
// letter reveal state.

import * as THREE from "three";

const W = 1920;
const H = 450;
const FONT = "700 170px 'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace";
const TRACK_EM = 170 * 0.26;
const CHARS = "APOTHEOSIS".split("");
const EMPTY_REVEAL = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

function layout(ctx: CanvasRenderingContext2D) {
  const advances = CHARS.map((c) => ctx.measureText(c).width);
  const total = advances.reduce((a, b) => a + b, 0) + TRACK_EM * (CHARS.length - 1);
  let x = (W - total) / 2;
  return CHARS.map((c, i) => {
    const gx = x;
    x += advances[i]! + TRACK_EM;
    return { c, x: gx, w: advances[i]! };
  });
}

function paint(ctx: CanvasRenderingContext2D, reveal: number[]) {
  ctx.clearRect(0, 0, W, H);
  ctx.font = FONT;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const letters = layout(ctx);
  for (let i = 0; i < letters.length; i++) {
    const r = reveal[i] ?? 0;
    if (r <= 0.001) continue;
    const { c, x, w } = letters[i]!;
    // each letter pours in from its top as it reveals
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 2, 0, w + 4, H * Math.min(1, r));
    ctx.clip();
    ctx.fillText(c, x, H / 2 + 6);
    ctx.restore();
  }
}

let singleton: { tex: THREE.CanvasTexture; draw: (reveal: number[]) => void } | null = null;

export function getWordmarkTexture() {
  if (!singleton) {
    if (typeof document === "undefined") throw new Error("wordmark texture is client-only");
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no 2d context");
    const tex = new THREE.CanvasTexture(canvas);
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    // the plate is laid at z=0 facing +z; the plane's v runs bottom-up, so the
    // canvas (y-down) must flip to keep the letters upright
    tex.flipY = true;

    let latest = EMPTY_REVEAL;
    const repaint = () => {
      paint(ctx, latest);
      tex.needsUpdate = true;
    };
    repaint();
    // redraw once the real font is ready so the slab always reads JetBrains Mono
    if (typeof document !== "undefined" && document.fonts?.load) {
      void document.fonts.load(FONT).then(() => repaint());
    }
    singleton = {
      tex,
      draw: (reveal: number[]) => {
        latest = reveal;
        repaint();
      },
    };
  }
  return singleton;
}
