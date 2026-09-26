# Apotheosis Ichor : The Final Story

A cinematic WebGL product demonstration for Apotheosis Labs. One unbroken journey from void, through the birth of a golden wordmark and the formation of the Ichor vein, up that solid liquid-gold vein as it morphs into products and interfaces, paired with a Tomography Radar that reveals what is inside, ending in The Forge: a hands-on playground where the visitor shapes Ichor, scans it, and submits a brief. Commercial layer at `/services` and `/pricing`.

## The journey

- **THE VOID**: pure `#020204`. Only text: CLICK TO QUICKEN THE RITE.
- **COALESCENCE**: golden dust spirals into a churning sphere, which flattens into the engraved APOTHEOSIS wordmark. The slab shatters into droplets that converge into the Ichor vein; the system lines write and the HUD comes up. Then the ascent begins.
- **PRODUCT VISUALIZATION**: the vein morphs into a sneaker, a perfume bottle, and a piece of jewelry. YOUR PRODUCT, MADE OF ICHOR.
- **THE INTERFACE**: the vein breaks into a button, a card, an input, a toggle. ICHOR BECOMES THE INTERFACE.
- **SEE WHAT'S INSIDE**: Tomography Radar scans a product layer by layer.
- **SPATIAL INTELLIGENCE**: full terrain analysis. DEFENSE SWARM, UNDERGROUND GRID, SEISMIC RISK.
- **THE FORGE**: shape Ichor (PRODUCT / INTERFACE / TERRAIN), scan it live, then FORGE MY BRIEF. The afterimage reads YOUR BRIEF WAS TAKEN.

## The two capabilities

- **Ichor**: living liquid gold that adopts any form. The mercury/Logic Solver substance promoted to the primary body of the site.
- **Tomography Radar**: a spatial scanning engine that reveals hidden layers, terrain, and infrastructure.

## Quick start

```sh
npm i
npm run dev        # dev server (in practice localhost:8080 on this machine)
npx tsc --noEmit   # typecheck
npm run lint       # eslint (target: zero errors)
npm run build      # production build (TanStack Start SSR via nitro, Cloudflare target)
npm run preview    # serve the production build
```

There is no test suite. Verification is `tsc` + `lint` + `build` green, plus headless puppeteer pixel analysis against the running dev server (see [Verification](#verification)).

## Project structure

- `src/experience/` the whole journey.
  - `GoldenRite.tsx` one `<Canvas>`, the punctual light rig, the overlay gate.
  - `rite.ts` the mutable store; hot paths read/write it inside `useFrame`.
  - `engine.ts` input (wheel, arrows, space, touch) and the ascent integrator.
  - `ichor/substance.ts` the gold material, generalized across six domains by `onBeforeCompile` shader injection.
  - `gl/` Director (phase timeline + camera), Field (void + dust), Vein, Wordmark, Post (tonemapping, bloom, halation, grain, dither), GoldEnvironment probe.
  - `EngineInterior.tsx` + `engines/radar/` the Tomography Radar overlay.
  - `engines.ts` the capability ladder (single source of truth for altitudes).
- `routes/` TanStack Start file routes; `/` lazy-imports the WebGL module behind `ClientOnly` + `Suspense` so it never reaches SSR. `/services`, `/pricing` are commercial file routes.
- `src/lib/leads.ts` brief lead capture; `src/lib/analytics.ts` opt-in beacon.

Deep architecture notes live in `CLAUDE.md`.

## Architecture in one paragraph

One organism, one canvas, one clock. The Director owns the phase timeline and camera; the birth runs as a staged sub-timeline inside the single coalesce phase, then auto-transitions to ascent. The ascent integrator (`stepShaft`) runs on a shared DOM `useFrame` outside the canvas, because the canvas pauses its render loop while resident inside the radar interior. `rite` is plain mutable module state, never React state, so hot paths never re-render.

## Design laws

Gold is the only warm light. Void is `#020204` with ordered dither. Cyan is instrumentation only. JetBrains Mono everywhere, wide tracking, no white ink, no em dashes, no hard cuts: every transition is a spring.

## Verification

The debug seam is `window.__drive`: `{ rite, seek, enter, exitEngine, input, setPhase, selectPath, framing }`. Drive the journey from the console or headless Chrome, screenshot each act, and analyze pixels (luma contrast, warm-gold hue, ASCII maps). The capture/analyze scripts currently live in `_scratch/` (gitignored); formalizing them into a committed harness is on the [roadmap](ROADMAP.md).

## Environment

- `VITE_LEAD_ENDPOINT`: POST target for briefs. When unset the submission resolves as a dev stub.
- `VITE_ANALYTICS_ENDPOINT`: opt-in beacon target for page views and rite events. When unset analytics is a silent no-op.

## Stack

TanStack Start (SSR) with a client-only WebGL gate, React Three Fiber, postprocessing (ACES, gold-masked bloom, halation, gold CA, grain, vignette, Bayer dither), Tailwind v4.

## Rendering

- **Mirror gold**: a shared `GoldEnvironment` procedural probe (seven gold-family Lightformers, two subtle cyan strips) is mounted in the main and radar canvases, so the metalness-1 ichor material reflects a gold studio instead of black void.
- **Product silhouettes**: a `solid` ichor domain displaces vertices along their own directions while preserving the geometry, so the sneaker, bottle and ring read as liquid-gold shapes rather than blobs.
- **Radar interior**: the lattice opens lit by default (scan plane at a visible depth), and the wheel zooms the camera along the view axis out to the full terrain while resident inside.

## Status

Known gaps and next steps are tracked in `ROADMAP.md`.

## Lovable

This project is connected to Lovable. Never rewrite published git history (no force-push, rebase, amend, or squash of pushed commits). Commits pushed to the connected branch sync back to Lovable and show in the editor, so keep the branch in a working state.

## Agent and Ariadne docs

- [AGENTS.md](./AGENTS.md) — operating instructions for AI agents
- [specs/project-brief.md](./specs/project-brief.md) — project brief
- [docs/architecture/overview.md](./docs/architecture/overview.md) — system architecture
- [docs/ai-log/index.md](./docs/ai-log/index.md) — AI interaction log
- [CASE-STUDY.md](./CASE-STUDY.md) — case study
- [project.yaml](./project.yaml) — how Ariadne runs, tests, and builds this repo
- [docs/verification.md](./docs/verification.md) — verification log
