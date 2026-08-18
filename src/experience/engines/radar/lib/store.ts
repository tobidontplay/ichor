/**
 * Shared mutable state for the radar: active lens, scan depth, dissolve
 * morph, pipeline status, target lock, and fps.
 */
import { create } from "zustand";
import type { LensId } from "./lenses";

export type PipelineStatus = "STANDBY" | "SCANNING" | "DISSOLVING" | "REFORMING" | "LOCKED";

interface TargetInfo {
  id: string;
  x: number;
  z: number;
  height: number;
}

interface ApotheosisState {
  lens: LensId;
  scanDepth: number; // 0..1 position of scanning plane
  dissolve: number; // 0..1 morph progress driven by scene
  dissolveActive: boolean;
  pipeline: PipelineStatus;
  target: TargetInfo | null;
  fps: number;

  setLens: (lens: LensId) => void;
  setScanDepth: (d: number) => void;
  triggerDissolve: () => void;
  endDissolve: () => void;
  setDissolve: (v: number) => void;
  setPipeline: (p: PipelineStatus) => void;
  setTarget: (t: TargetInfo | null) => void;
  setFps: (f: number) => void;
}

export const useApotheosis = create<ApotheosisState>((set, get) => ({
  lens: "defense",
  scanDepth: 0.35,
  dissolve: 0,
  dissolveActive: false,
  pipeline: "SCANNING",
  target: null,
  fps: 60,

  setLens: (lens) => set({ lens, target: null, pipeline: "SCANNING" }),
  setScanDepth: (scanDepth) => set({ scanDepth }),
  triggerDissolve: () => {
    if (get().dissolveActive) return;
    set({ dissolveActive: true, pipeline: "DISSOLVING", target: null });
  },
  endDissolve: () => set({ dissolveActive: false, dissolve: 0, pipeline: "SCANNING" }),
  setDissolve: (dissolve) => set({ dissolve }),
  setPipeline: (pipeline) => set({ pipeline }),
  setTarget: (target) => set({ target, pipeline: target ? "LOCKED" : "SCANNING" }),
  setFps: (fps) => set({ fps }),
}));
