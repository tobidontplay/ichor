/**
 * Per-lens telemetry feeds and the rolling brief ticker. Deterministic
 * baselines, then jittered updates on an interval.
 */

import { useEffect, useState } from "react";
import type { LensId } from "./lenses";

export interface TelemetryRow {
  label: string;
  value: string;
}

function jitter(base: number, spread: number, decimals = 0) {
  const v = base + (Math.random() - 0.5) * spread;
  return v.toFixed(decimals);
}

function feed(lens: LensId): TelemetryRow[] {
  if (lens === "product") {
    return [
      { label: "OUTER_MATERIAL", value: "GOLD LEAF / 0.8MM" },
      { label: "STITCHING", value: `${3 + Math.floor(Math.random() * 2)} PASSES` },
      { label: "CORE_STRUCTURE", value: "TRI-WEAVE" },
      { label: "HARDWARE", value: "TITANIUM SEAL" },
      { label: "SIGNAL_INTEG", value: `${jitter(97, 2, 1)}%` },
    ];
  }
  if (lens === "defense") {
    return [
      { label: "SWARM_COUNT", value: `${16 + Math.floor(Math.random() * 3)} UNITS` },
      { label: "THREAT_LEVEL", value: Math.random() > 0.75 ? "ELEVATED" : "NOMINAL" },
      { label: "ENGAGE_RADIUS", value: `${jitter(4.2, 0.4, 1)} KM` },
      { label: "SIGNAL_INTEG", value: `${jitter(98, 3, 1)}%` },
      { label: "UPLINK", value: "AES/256 SECURE" },
    ];
  }
  if (lens === "city") {
    return [
      { label: "GRID_CAPACITY", value: `${jitter(84, 6)}%` },
      { label: "NODE_COUNT", value: `${12480 + Math.floor(Math.random() * 40)}` },
      { label: "LATENCY_MTX", value: `${jitter(11.4, 2, 1)} MS` },
      { label: "PRESSURE_VLV", value: `${jitter(3.2, 0.3, 2)} MPA` },
      { label: "FIBER_LOAD", value: `${jitter(72, 8)}%` },
    ];
  }
  return [
    { label: "STRESS_MAG", value: `${jitter(6.1, 0.4, 2)} MW` },
    { label: "FAULT_DEPTH", value: `-${jitter(12.4, 0.6, 1)} KM` },
    { label: "PROB_CONE", value: `${jitter(38, 7)}%` },
    { label: "AFTERSHOCK", value: `${jitter(4.6, 0.5, 1)} EXP` },
    { label: "SLIP_RATE", value: `${jitter(2.3, 0.3, 2)} CM/YR` },
  ];
}

// Deterministic baseline so first paint matches (no hydration drift).
function baseline(lens: LensId): TelemetryRow[] {
  if (lens === "product") {
    return [
      { label: "OUTER_MATERIAL", value: "GOLD LEAF / 0.8MM" },
      { label: "STITCHING", value: "3 PASSES" },
      { label: "CORE_STRUCTURE", value: "TRI-WEAVE" },
      { label: "HARDWARE", value: "TITANIUM SEAL" },
      { label: "SIGNAL_INTEG", value: "97.0%" },
    ];
  }
  if (lens === "defense") {
    return [
      { label: "SWARM_COUNT", value: "16 UNITS" },
      { label: "THREAT_LEVEL", value: "NOMINAL" },
      { label: "ENGAGE_RADIUS", value: "4.2 KM" },
      { label: "SIGNAL_INTEG", value: "98.0%" },
      { label: "UPLINK", value: "AES/256 SECURE" },
    ];
  }
  if (lens === "city") {
    return [
      { label: "GRID_CAPACITY", value: "84%" },
      { label: "NODE_COUNT", value: "12480" },
      { label: "LATENCY_MTX", value: "11.4 MS" },
      { label: "PRESSURE_VLV", value: "3.20 MPA" },
      { label: "FIBER_LOAD", value: "72%" },
    ];
  }
  return [
    { label: "STRESS_MAG", value: "6.10 MW" },
    { label: "FAULT_DEPTH", value: "-12.4 KM" },
    { label: "PROB_CONE", value: "38%" },
    { label: "AFTERSHOCK", value: "4.6 EXP" },
    { label: "SLIP_RATE", value: "2.30 CM/YR" },
  ];
}

export function useTelemetry(lens: LensId) {
  const [rows, setRows] = useState<TelemetryRow[]>(() => baseline(lens));
  useEffect(() => {
    setRows(feed(lens));
    const id = setInterval(() => setRows(feed(lens)), 1400);
    return () => clearInterval(id);
  }, [lens]);
  return rows;
}

// Rolling transmission strings for the ambient ticker.
const BRIEF_LINES = [
  "ORBITAL PASS/SWEEP COMPLETE",
  "LIDAR RETURN/DENSITY WITHIN TOLERANCE",
  "SUBSURFACE RECONSTRUCTION/COMPLETE",
  "CHROMATIC LENS/CALIBRATED",
  "VOXEL LATTICE/COHERENT",
  "SCAN PERIMETER/VERIFIED",
  "TELEMETRY STREAM/LOCKED",
  "SCAN PLANE/DRIVE WITH SCROLL",
];

export function useBrief() {
  const [line, setLine] = useState(BRIEF_LINES[0]);
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % BRIEF_LINES.length;
      setLine(BRIEF_LINES[i]);
    }, 2600);
    return () => clearInterval(id);
  }, []);
  return line;
}
