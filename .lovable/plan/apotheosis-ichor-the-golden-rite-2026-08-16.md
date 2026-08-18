# Apotheosis Ichor : The Final Story

A single-page cinematic WebGL experience at `/` plus a commercial layer at `/services` and `/pricing`. The journey: void, the birth of a golden wordmark, a path choice, vertical ascent along a solid liquid-gold Ichor vein, four live revelations (product silhouettes, interface elements, product scan, terrain scan), and The Forge at the summit: a hands-on Ichor + Tomography Radar playground with a four-field brief, ending in a white-gold afterimage.

Two capabilities are demonstrated, and only two:

1. **ICHOR** : a living liquid-gold framework that morphs into products, interfaces, and abstract shapes.
2. **TOMOGRAPHY RADAR** : a spatial scanning engine that reveals hidden layers, terrain, and infrastructure.

Alpha (Ingestion Prism) and Gamma (The Harbinger) are removed. The site reads as a product demonstration, not an abstract ritual.

## Visual law enforcement (non-negotiable)

- Gold is the only warm luminous material. Deep amber molten temple gold with internal heat, never yellow, never near-white. White-hot only at the afterimage flash.
- Void is #020204, never pure black, never gray lift. Ordered Bayer dither before output.
- Cold cyan is reserved for instrumentation text, telemetry, form labels, and the Forge CTA line only.
- Ember lives only inside gold as core heat, and only near the summit.
- JetBrains Mono everywhere, wide tracking, small, instrumental. Cyan or gold ink, never white. No display serif.
- No hard cuts: every state change is a pour, pool, membrane, morph, or spiral. Springs and exponential weighting only.
- No em dashes anywhere in code, comments or copy.
- Plain English copy. Persistent CTAs (Book a build, License Ichor, Contact) and a case study context card at each revelation.

## Global phase map

VOID -> WORDMARK -> CHOICE -> VEIN -> ASCENT -> (PRODUCT_REVEAL -> INTERFACE_REVEAL -> RADAR -> SPATIAL) -> FORGE -> BRIEF -> AFTERIMAGE.

## Structure

- `src/experience/rite.ts` mutable frame store: phase, coalesce, altitude, flow, temp, density, nearSeal, membrane, plunge, lock, engine, spiral, offering, flash, afterimage. No React state on hot paths.
- `src/experience/engine.ts` ascension shaft: fixed-step integrator (H = 1/120), magnetic capture, axis lock at reveal altitudes, Z plunge into the radar interior, retract. Mirrors eased values into `rite`.
- `src/experience/engines.ts` the two capability definitions: ICHOR ~0.42 (the mercury substance, the primary body of the site, no interior) and TOMOGRAPHY RADAR ~0.70 (the single interior). Summit at 1.0.
- `src/experience/gl/` the shared organism: Director (clock, timeline, crane, adaptive DPR), Field (void dust), Wordmark (birth: churning sphere, APOTHEOSIS wordmark slab, droplet scatter, choice discs), Vein (the solid liquid-gold cylinder), RevealMorphs (product silhouettes and UI panels at the reveal altitudes), Forge (summit playground: molten sphere, product/interface/terrain presets, miniature radar plane), Post (ACES, gold-masked bloom, halation, gold CA, grain, vignette, Bayer dither).
- `src/experience/ichor/` the substance: `IchorSubstance.tsx` and `substance.ts` (four domains, springs, morph targets `uProduct` / `uUIElement` / `uTerrain`), `IchorDroplets.tsx`.
- `src/experience/ui/` DOM chrome: Instrument (telemetry HUD, phase readout, choice discs, afterimage), RevealStack (in-shaft revelation cards with case context), ForgePanel (preset chips, cycle button, morph slider, vertical scan slider, WHAT WOULD YOU BUILD WITH THIS?, FORGE MY BRIEF), AltitudeLadder (click-to-seek tether), BriefTerminal (the four-field brief), CTAStrip (Book a build, License Ichor, Contact).
- `src/experience/EngineInterior.tsx` overlay shell: lazy-mounts the single radar engine behind the golden membrane, preloading as the viewer approaches the radar altitude.
- `src/experience/engines/` the surviving engines: `mercury` (source of the Ichor substance) and `radar` (the one kept interior). `prism` and `vault` are removed.

## The two capabilities

1. **ICHOR / THE VEIN.** The vein is the Ichor substance: a solid liquid-gold cylinder (height ~48, radius ~0.34) with mirror-polished reflections and an ember-burning interior. Counter-scroll UV flow, altitude-based swelling. It is the canvas for every morph.
2. **TOMOGRAPHY RADAR.** A voxel and scan engine. PRODUCT lens (a product silhouette sliced layer by layer) plus DEFENSE SWARM, UNDERGROUND GRID, SEISMIC RISK for terrain. Scan plane, dissolve controller, target lock. Golden lattice, black edges, ember heat on stress, cyan instrumentation.

## The four revelations

- **PRODUCT VISUALIZATION (~0.30)**: the vein morphs through a sneaker, a perfume bottle, and a piece of jewelry. YOUR PRODUCT, MADE OF ICHOR. "Ichor adapts to any form, any brand, any object."
- **THE INTERFACE (~0.50)**: the vein breaks into a button, a card, an input, a toggle, responding to cursor proximity. ICHOR BECOMES THE INTERFACE. "Buttons, forms, dashboards. The interface itself becomes a physical material."
- **SEE WHAT'S INSIDE (~0.70)**: the radar scans a product layer by layer. "Pair Ichor with Tomography Radar for layered product inspection."
- **SPATIAL INTELLIGENCE (~0.85)**: a golden voxel terrain with full spatial analysis. SPATIAL INTELLIGENCE FOR LAND, AIR, AND SUBSURFACE. "From terrain analysis to defense planning, radar reveals what the eye cannot see."

## The Forge

At the summit the vein condenses into a molten golden sphere with three presets: PRODUCT, INTERFACE, TERRAIN. Product cycles through silhouettes, interface slides between UI elements, terrain rotates. A miniature radar scan plane with a vertical slider reveals internal layers in real time.

Below, a cold cyan line: WHAT WOULD YOU BUILD WITH THIS? The four-field brief terminal fades in, reframed as a brief:

- 01 NAME : who is making the request
- 02 DOMAIN : what industry or field
- 03 DESIRE : what must the environment reveal
- 04 RETURN CHANNEL : where the answer should be sent

Submit posts to `VITE_LEAD_ENDPOINT` via `src/lib/leads.ts` with {name, domain, desire, channel, timestamp, altitude, lens}; dev stub when unset. On success the typed words break into golden particles that stream into the sphere, the sphere collapses into a white-gold flash, and the afterimage reads YOUR BRIEF WAS TAKEN. On failure the terminal returns with a retry state. Keyboard trap + Enter submits.

## Commercial layer

- `/services`: the two capabilities as commercial offerings, real copy, same visual law.
- `/pricing`: three paths (FRAMEWORK from $40K, COMMISSION by scope, DIRECT retained).
- SEO: per-route head() with title, description, og and twitter meta on `/`, `/services`, `/pricing`.
- Analytics: `src/lib/analytics.ts` seam, `VITE_ANALYTICS_ENDPOINT` opt-in, page views wired in the root route, reveal entries wired in `engine.ts`, brief submissions wired in `leads.ts`.

## Performance

60 fps on M1 Air, 30 fps floor on modern iPhone: adaptive DPR (1.25 cap inside the radar interior), instanced particles, single fullscreen field shader, one substance instance (the vein), only one engine mounted and live at a time, reduced-motion path (fewer particles, no parallax, faster damping).
