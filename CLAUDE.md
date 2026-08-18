# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A cinematic WebGL product-demonstration site for Apotheosis Labs ("Apotheosis Ichor: The Final Story"). One unbroken, scroll-driven journey in a single React Three Fiber canvas: void → golden dust converging into a churning sphere → the engraved APOTHEOSIS wordmark → shatter into droplets → the droplets converge into a solid liquid-gold Ichor vein → auto-ascent → product silhouettes (0.30) → interface morphs (0.50) → plunge into the Tomography Radar interior (0.70) → terrain lenses (0.85+) → The Forge summit (0.98+, live playground + FORGE MY BRIEF terminal) → "YOUR BRIEF WAS TAKEN" afterimage. The site sells two capabilities: **Ichor** (liquid-gold framework that adopts any form) and **Tomography Radar** (spatial/voxel scanning).

Note: the directory name contains a space. Always quote paths in shell commands.

## Commands

- `npm run dev` — dev server. The Lovable sandbox auto-selects the port; in this environment it resolves to localhost:8081.
- `npx tsc --noEmit` — typecheck.
- `npm run lint` — eslint. Targets zero errors (a handful of pre-existing warnings are tolerated).
- `npm run build` — production build (TanStack Start SSR via nitro, Cloudflare target). `npm run preview` serves it.
- There is **no test suite**. Verification is `tsc` + `lint` + `build` green, plus headless puppeteer-core + a system Chrome against the running dev server, with `pngjs` pixel/ASCII analysis of screenshots to confirm the render (see Debug seam).

## Architecture (the big picture)

### One organism, one canvas, one clock
The whole experience is one `<Canvas>` (`src/experience/GoldenRite.tsx`) plus one lazy overlay. Three clocks exist and must not be confused:

- **Frame clock** (`gl/Director.tsx`): the phase timeline, camera crane, morph drivers, adaptive DPR. The Director owns the camera and the phase machine (void → coalesce → ascent → summit → offering → afterimage); the whole birth (dust → sphere → wordmark → shatter → droplets → vein) runs as a staged sub-timeline inside the single coalesce phase, then auto-transitions to ascent.
- **Shaft clock** (`useShaftStep.ts`): the ascent integrator `stepShaft` runs on a shared DOM `useFrame` *outside* the canvas, because the main canvas pauses its render loop while resident inside the radar interior. The pause is applied imperatively via `wireFrameLoop(setFrameloop)` from `GoldenRite`'s `onCreated` — never via the `frameloop` prop (that remounts the scene graph and resets the one-shot shaft boot).
- **Input** (`src/experience/engine.ts`): wheel/arrows/space/touch feed `input(d)`; `seek(alt)` jumps; magnetic capture locks the vertical axis at the radar's altitude, and forward input then drives the plunge (Z) instead. Eased values are mirrored into `rite` every step.

### The `rite` store is plain mutable module state, not React state
`src/experience/rite.ts` exports a single mutable object (`rite`) plus helpers (`expo`, `spring`, `smooth`, `goldRamp`, `setPhase`). Nothing in the experience layer is React state or zustand except the radar's own store. Hot paths read/write `rite` directly inside `useFrame`; components never re-render on it. To add a signal, add a field here (or to `shaft` in `engine.ts`), drive it with `expo`/`spring`, and read it per-frame.

### Capability ladder
`src/experience/engines.ts` is the single source of truth: `ENGINES` (ICHOR at altitude 0.42 with no interior; TOMOGRAPHY RADAR at 0.70 with an interior), the reveal altitudes (`PRODUCT_REVEAL 0.30`, `INTERFACE_REVEAL 0.50` — in-shaft vein morphs, not engine entrances), `SPATIAL_PLUNGE 0.55` (inside the radar, switches the lens from product scan to terrain), `SUMMIT_START 0.98`. `THRESHOLDS` in `rite.ts` derives from `ENGINES` so altitudes can't drift out of sync.

### The ichor substance (`src/experience/ichor/substance.ts`)
The crown jewel. One `MeshPhysicalMaterial` generalized across six domains (sphere / cylinder / disc / torus / plane / solid) by `onBeforeCompile` shader injection: `SHAPE` (vertex displacement), `NORMAL`, and `FRAG_SCOPE` + `FRAG_TAIL` (fragment: the analytic mirror probe, ember etch, stress heat). Morph targets live in `NEUTRAL_MORPHS` (wave / spike / flow / product / uiElement / terrain / …), mapped to uniforms via `UNIFORM_OF`; the resting values shape the look. `customProgramCacheKey` caches one program per domain — include every domain-dependent branch in the key or shaders will go stale. The gold look comes from THREE layers that must be tuned together: the substance's analytic probe, the punctual rig in `GoldenRite.tsx`, and the shared drei `Environment` probe (`gl/GoldEnvironment.tsx`, mounted in the main AND radar canvases) that the metalness-1 surface reflects. A change to one usually needs the others rebalanced.

### The radar interior (`src/experience/EngineInterior.tsx` + `src/experience/engines/radar/`)
The single overlay. Lazy-loaded on plunge (warmed early by `gl/engine-preload.ts`), crossfaded in over a gold membrane so the pierce can never show a black frame. Two acts: the plunge drives the scan plane down through the subject (mapped to `0.05 + plunge * 0.3`, never fully bottomed so the lattice stays lit), and past `SPATIAL_PLUNGE` the lens switches from `product` to the terrain order. The radar keeps its own zustand store (`useApotheosis` in `engines/radar/lib/store.ts`); `EngineInterior` bridges the plunge into it each frame. While resident, wheel input routes to `frameWheel` (`gl/framing.ts`) for camera zoom instead of the shaft.

### Design laws (non-negotiable)
Respect these in any visual work:
- Gold is the only warm luminous material. Deep amber, never yellow or near-white; white-hot only at the afterimage flash.
- Void is `#020204`, never pure black or gray lift; ordered Bayer dither in the final post pass.
- Cyan is instrumentation only (HUD, telemetry, form labels, the Forge CTA line). Cyan never competes with gold.
- JetBrains Mono everywhere, wide tracking, small, cyan or gold ink — never white ink.
- No hard cuts: every transition is a pour / pool / membrane / morph / spring. Springs and exponential weighting only, no linear tweens.
- No em dashes anywhere in code, comments, or copy.
- Plain-English product-demo copy, with persistent CTAs and case-study cards at each revelation.

### Post processing
`gl/Post.tsx` — ACES filmic tonemapping, gold-masked bloom, halation, gold chromatic aberration, film grain, vignette, Bayer dither. The main and radar canvases must use matching settings so the composite reads seamless.

### SSR / client gate
TanStack Start SSR. The WebGL module is browser-only: `routes/index.tsx` lazy-imports `GoldenRite` behind `ClientOnly` + `Suspense`; the module must never reach SSR. `server.ts` wraps the SSR entry. Commercial pages are file routes: `/services`, `/pricing`. Lead capture is `src/lib/leads.ts`.

### Retired / dead code
`_retired/engines/{prism,vault}` is archived (Alpha and Gamma removed). `src/experience/engines/mercury/` is the substance's source material, no longer mounted — do not re-import it; the Ichor substance lives at `src/experience/ichor/substance.ts`.

## Environment

- `VITE_LEAD_ENDPOINT`: POST target for briefs (`src/lib/leads.ts`; resolves as a dev stub when unset).
- `VITE_ANALYTICS_ENDPOINT`: opt-in beacon (`src/lib/analytics.ts`); silent no-op when unset.

## Debug seam

`window.__drive` exposes `{ rite, seek, enter, exitEngine, input, setPhase, selectPath, framing }` for driving and verifying the journey from the console or headless Chrome. The established pattern for headless visual verification is puppeteer-core against a system Chrome at the dev server, screenshotting each act and analyzing pixels with `pngjs` (luma contrast, warm-gold hue, ASCII maps).

## Lovable sync

The repo is connected to Lovable. Never rewrite published git history — no force-push, rebase, amend, or squash of pushed commits. Commits pushed to the connected branch sync back to Lovable and show in the editor, so keep the branch in a working state. (The directory currently has no `.git`.)
