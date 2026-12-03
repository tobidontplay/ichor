// The Forge control deck: the summit playground's DOM face. Preset chips
// (PRODUCT / INTERFACE / TERRAIN) drive the sphere's morphs (PRODUCT shows
// the one shoe from the climb; there is no product cycle), a slider morphs
// the UI panel between
// button, card and input, and a vertical scan slider drives the miniature
// radar plane. Below, the cold cyan question and the gold FORGE MY BRIEF
// button that opens the brief terminal. Instrumentation cyan only; the gold
// belongs to the body and the button.
import { useEffect, useState } from "react";
import { onPhase, rite, type Phase } from "../rite";
import { BriefTerminal } from "./BriefTerminal";

const UI_LABELS = ["BUTTON", "CARD", "INPUT"];

const CHIP =
  "pointer-events-auto border px-3.5 py-2 font-mono text-[12px] tracking-[0.26em] transition-colors duration-200";

export function ForgePanel() {
  const [phase, setPhase] = useState<Phase>(rite.phase);
  const [preset, setPreset] = useState(0);
  const [ui, setUi] = useState(0);
  const [briefOpen, setBriefOpen] = useState(false);

  useEffect(() => {
    const off = onPhase((p) => setPhase(p));
    return () => {
      off();
    };
  }, []);

  useEffect(() => {
    if (phase !== "summit") setBriefOpen(false);
  }, [phase]);

  if (phase !== "summit") return null;

  const pickPreset = (i: number) => {
    rite.forge = i;
    // the product preset always carves the shoe (no cycle to other products)
    rite.forgeCycle = 0;
    setPreset(i);
  };
  const pickUi = (v: number) => {
    rite.forgeUi = v;
    setUi(v);
  };
  const setSlice = (v: number) => {
    rite.forgeSlice = v;
  };

  return (
    <div
      className="pointer-events-none fixed inset-0 z-10 select-none font-mono"
      style={{ animation: "hud-in 0.9s cubic-bezier(0.16,1,0.3,1) both" }}
    >
      {/* preset column, left */}
      <div className="absolute left-6 top-1/2 flex -translate-y-1/2 flex-col gap-2 md:left-10">
        <div className="mb-2 text-[12px] tracking-[0.3em] text-instrument/85">
          THE FORGE / PRESET
        </div>
        {["PRODUCT", "INTERFACE", "TERRAIN"].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={preset === i}
            onClick={() => pickPreset(i)}
            className={CHIP}
            style={{
              borderColor: preset === i ? "var(--instrument)" : "rgba(94,234,212,0.4)",
              color: preset === i ? "var(--instrument-bright)" : "rgba(148,220,210,0.88)",
              background: preset === i ? "rgba(94,234,212,0.08)" : "transparent",
              boxShadow: preset === i ? "0 0 18px -6px var(--instrument)" : "none",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* context controls, right */}
      <div className="absolute right-6 top-1/2 flex -translate-y-1/2 flex-col items-end gap-5 md:right-10">
        {preset === 1 && (
          <div className="pointer-events-auto w-52">
            <div className="flex items-center justify-between text-[12px] tracking-[0.26em] text-instrument/85">
              <span>MORPH /</span>
              <span className="text-instrument-bright">{UI_LABELS[ui]}</span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={1}
              value={ui}
              onChange={(e) => pickUi(Number.parseInt(e.target.value, 10))}
              className="mt-3 w-full accent-cyan-300"
              aria-label="Interface element morph"
            />
          </div>
        )}
        {preset === 2 && (
          <div className="text-right text-[12px] tracking-[0.26em] text-instrument/85">
            RELIEF / DRAG THE SPHERE
          </div>
        )}

        {/* vertical scan slider */}
        <div className="flex items-center gap-3">
          <span className="text-[12px] tracking-[0.26em] text-instrument/85">SCAN / DEPTH</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={rite.forgeSlice}
            onChange={(e) => setSlice(Number.parseFloat(e.target.value))}
            className="h-36 w-8 accent-cyan-300"
            style={{ writingMode: "vertical-lr", direction: "rtl" }}
            aria-label="Scan depth"
          />
        </div>
      </div>

      {/* the question and the gold button */}
      <div className="absolute inset-x-0 bottom-28 flex flex-col items-center gap-4">
        <div className="text-[13px] tracking-[0.36em] text-instrument-bright">
          WHAT WOULD YOU BUILD WITH THIS?
        </div>
        <button
          type="button"
          onClick={() => setBriefOpen(true)}
          className="pointer-events-auto border border-[#B8520E]/70 bg-[#B8520E]/10 px-6 py-3 text-[13px] tracking-[0.26em] text-[#FFC533] transition-colors hover:bg-[#B8520E]/20"
        >
          FORGE MY BRIEF
        </button>
      </div>

      {briefOpen && <BriefTerminal />}
    </div>
  );
}
