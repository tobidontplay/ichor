# Ichor morph-reveal text plan

Status: plan only. This file records the posted morph-reveal plan. It is not new copy, and it does not implement the etches. Copy remains draft until Tobi approves it.

Base: local tip `0faeea0a2164fdbd8af2a833dffff0baf4ca3854` (`0faeea0`) on `rite-v2-unified-surface`.
Branch: `plan-morph-reveal-texts`. File: `docs/plans/morph-reveal-texts.md`.

Implementation is in progress on `wip-morph-reveal-texts` off the swallow branch, not on this plan branch.

## What this plan is

Three two-line etches, using the existing intro etch mechanism, with copy living in `src/experience/core/strings.ts`. Do not repeat the approved intro:

- `Apotheosis Labs is a creative digital agency.`
- `Ichor is the liquid gold it uses to shape products and interfaces.`

The reserved word Forge must not appear in UI, copy, or labels. Do not use preset. Do not name Scan. No offering language. No em dashes. Do not replace `WHAT MOST TEAMS START WITH`. Do not claim Excel was fixed. Do not invent a product name, price, or materials.

## The three pairs

### Shoe

- `The same material does not stay a column.`
- `Next it becomes a product.`

Place this pair with the shoe product moment, as the column becomes a product.

### Orders / interface

- `Ichor can take this in.`
- `What comes out is an interface, still joined to the body.`

Place this pair with the swallow and the orders pour. Keep `WHAT MOST TEAMS START WITH`. Unapproved swallow copy, including `From sheet` on the swallow draft, is not treated as approved and is not part of this pair.

### Summit

One pair before the three Product / Interface / Terrain switches, not five pairs unless later clearly required:

- `You can try the material here.`
- `The same Ichor can be a product, an interface, or a place.`

Do not use preset. Do not name Scan. Do not use the reserved word Forge.

## Timing and windows

Keep the existing dwells. A new dwell would be a timing change and must be flagged.

Known windows on this tip, used for planning only:

- Shoe starts about 0.07 (`MID.shoe` [0.07, 0.19] in `src/experience/surface/middle.ts`).
- Swallow on `0faeea0` is [0.435, 0.485]. The swallow draft moved it; take-in is around 0.425 on that draft (the swallow branch currently uses [0.425, 0.458]).
- Screen eases back at `MID.screenOut` [0.80, 0.86].

Exact times still wait on Tobi and on the readability work (`wip-text-readability`). If a morph-reveal window has to move so the etch can be read, flag that move; do not treat a window change as already approved.

## What this file does not do

This branch only records the plan. It does not edit `strings.ts` or the etch machinery. It does not rewrite summit chrome that still says `THE FORGE / PRESET`, `SCAN / DEPTH`, or `FORGE MY BRIEF`. It does not implement close or brief rewrites. Radar remains excluded.
