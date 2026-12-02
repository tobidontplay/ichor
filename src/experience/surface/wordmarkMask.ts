// The APOTHEOSIS letter mask carved into the Act 1 slab, restored from the
// previous build (gl/wordmarkTexture.ts at baseline). One lazy canvas texture:
// JetBrains Mono 700, tracked, each letter poured in from its top as its
// reveal runs. The shader samples the alpha to carve the slab's gold.
import * as THREE from "three";
import { STRINGS } from "../core/strings";

const W = 1920;
const H = 450;
const FONT = "700 170px 'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace";
const TRACK = 170 * 0.26;
const CHARS = STRINGS.wordmark.split("");

function paint(ctx: CanvasRenderingContext2D, reveal: readonly number[]) {
  ctx.clearRect(0, 0, W, H);
  ctx.font = FONT;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const adv = CHARS.map((c) => ctx.measureText(c).width);
  const total = adv.reduce((a, b) => a + b, 0) + TRACK * (CHARS.length - 1);
  let x = (W - total) / 2;
  CHARS.forEach((c, i) => {
    const w = adv[i]!;
    const r = reveal[i] ?? 0;
    if (r > 0.001) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 2, 0, w + 4, H * Math.min(1, r));
      ctx.clip();
      ctx.fillText(c, x, H / 2 + 6);
      ctx.restore();
    }
    x += w + TRACK;
  });
}

type Mask = { tex: THREE.CanvasTexture; draw: (reveal: readonly number[]) => void };
let singleton: Mask | null = null;

export function getWordmarkMask(): Mask {
  if (singleton) return singleton;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  // the canvas is y-down; the slab's v runs bottom-up
  tex.flipY = true;
  let latest: readonly number[] = [];
  let key = "";
  const repaint = () => {
    paint(ctx, latest);
    tex.needsUpdate = true;
  };
  // redraw once the real font is ready so the slab always reads JetBrains Mono
  void document.fonts?.load(FONT).then(() => repaint());
  singleton = {
    tex,
    draw: (reveal) => {
      // only repaint while the letters are actually changing
      const k = reveal.map((r) => r.toFixed(3)).join(",");
      if (k === key) return;
      key = k;
      latest = reveal.slice();
      repaint();
    },
  };
  repaint();
  return singleton;
}
