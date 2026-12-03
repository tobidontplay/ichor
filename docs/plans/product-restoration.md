# Ichor product restoration plan

Status: findings and a decided implementation plan. Lookup only, plus the work decided for `wip-product-desc-off-left`. No code in this branch.

Base: local tip `0faeea0a2164fdbd8af2a833dffff0baf4ca3854` (`0faeea0`) on `rite-v2-unified-surface`.
Branch: `plan-product-restoration`. File: `docs/plans/product-restoration.md`.

The reserved word Forge must not appear in new UI, copy, or labels. It is used below only to describe current code that still has it, or to state that constraint. No offering language. No em dashes. Do not invent a product name, price, or materials. Placeholder product copy stays placeholder. Copy is draft until Tobi approves it. Radar is excluded.

## What Tobi reported

On this tip, only the shoe appears as a product. Other products from the planned journey seem missing. The shoe's color variants are not shown. The shoe visual merges into the vein.

Later direction, which overrides any "bring them back into the left menu" wording: do not bring products back into the left menu. There is no user selection of products or colors. Keep the altitude ladder. Move each product description out of that left product UI into light blue scroll-reveal text near its product moment.

## Registry at 0faeea0

`src/experience/core/altitude.ts`:

- `PRODUCT_FORMS` = [0.285, 0.33, 0.375], commented as sneaker, bottle, ring.
- `PRODUCT_FORM_BAND` = 0.0225.
- `RUNGS` are product / screen / wall / working / approach. That list is the climb's beats, not a product catalog.

`src/experience/surface/reveals.ts`:

- `productWeights`, `productPresence`, and `productIndex` still know three products.
- `drive.ts` does not use those helpers on the climb.

`src/experience/surface/drive.ts` lines 81-87:

- Comment: the new path is one dress shoe, then the screen slab; bottle and ring stay for the summit playground only.
- `s.forms[0] = 1;`
- `s.forms[1] = 0;`
- `s.forms[2] = 0;`
- `s.productGrow = ascent ? m.shoe : 0;`

This is a code path that dropped the others, not a missing asset. The shader in `src/experience/surface/IchorSurface.tsx` still has `fSneaker`, `fBottle`, and `fGemRing`. Commit `6f4cb61` dropped the SHOE / BOTTLE / RING cycle. `src/experience/ichor/products.ts` was deleted earlier in unified-surface history. It would come back only if `main` were merged in, which we will not do.

## Which products are actually missing

- Interface on the climb is the orders screen: `s.forms[3]` / `s.panelGrow = m.screen`. It is not missing.
- Terrain is not an Act 4 product. It is summit `fTerrain` when the TERRAIN switch is on. The golden rite spec mentions void, coalescence, the vein, product and interface morphs, the radar, and the old summit playground. Do not add terrain to the climb. Do not touch radar.
- Bottle and ring are the dropped climb forms. They remain in the shader and in `reveals.ts`, but the climb never turns their weights on.

The left product UI is the dark card in `src/experience/ui/Middle.tsx` (about lines 260-296). Its strings live in `STRINGS.middle.product`. It is not a multi-product registry. It only describes the Dress shoe. The Color label and Gold / Brown / Black buttons set `mid.pick`. That card is not the altitude ladder.

Do not bring products back into the left menu.

## Color variants

Defined on this tip:

- `src/experience/surface/middle.ts`: `LEATHER`, `colorAuto = smooth(0.2, 0.255) + smooth(0.255, 0.31)`, `leatherTint`, and `mid.pick`.
- `drive.ts` sets `formTint` from `leatherTint` while `m.shoe > 0.001`.
- Shader `uFormTint` is mixed only where `isF = smoothstep(0.05, 0.0, fForms(p))` (`IchorSurface.tsx`, about lines 1008 and 1147).

The shoe dwell at 0.14 sits before the gold-to-brown-to-black walk [0.2, 0.31], so the shoe is still gold if the shaft stops there. The second shoe-related dwell at 0.255 sits in the walk (brown). Swatches exist in the DOM, but Tobi does not want a selector.

Plan:

- Do not restore the swatches.
- Extend or reposition only the shoe-related dwell so at least one color variant is visible if the visitor pauses on the shoe moment. Do not move other dwells (`MID_DWELLS` also includes 0.42, 0.49, 0.585, 0.63, and 0.71).
- Make the leather tint read on the visible shoe, including the joined portion if the shoe remains attached to the vein. Today the tint applies inside the product field, so the join to the column stays vein gold.

## Vein join

In `IchorSurface.tsx` `map()`:

- `d = smin(d, fProducts(p), 0.22)`

`fProducts` calls `fSneaker` (and `fBottle` / `fGemRing` when those form weights are on). There is no separate shoe mesh.

`driveForms` in the same file sets `uFormC` to `(0.95 * gp, y, 0.45 * gp)` with scale `1.1 * (0.22 + 0.78 * gp)`, so the shoe grows out of the column as `productGrow` rises.

Plan: reduce that blend radius, or separate the product field, so the shoe reads as its own form rather than blending into the vein. Do not change the neck, terrain, radar, or other visuals.

## Bottle and ring: hold the old windows

Do not enable bottle and ring at `PRODUCT_FORMS` as-is. Presence around those centers overlaps:

- color walk [0.2, 0.31]
- shoe-out [0.33, 0.37]
- mess [0.37, 0.41]

Hold for Tobi. Pick new windows only when they do not erase the color walk, shoe-out, or orders pour. Do not invent names. Interface and terrain are not "missing climb products" in the sense of the dropped cycle.

## Decided implementation on `wip-product-desc-off-left`

This plan branch does not implement the following. It records the decided treatment, to be done on `wip-product-desc-off-left` (and folded with the vein-join and dwell work there, not here):

1. Remove the product description and color selector from the left product card. There is no user selection, so remove anything that implies selectable products or colors. Keep the altitude ladder.
2. Relocate that description content to the rest of the screen as light blue instrument text near the shoe moment: existing placeholder `PRODUCT PAGE` / `Dress shoe` / `Placeholder product. Copy to come.`
3. Reveal that text on scroll, altitude-driven, matching the quiet-after line and the wall tag (`text-instrument`, JetBrains Mono, `TYPE.hudPx`, tracking). Not inside the left menu.
4. The auto leather walk may remain as a visual, not a picker.
5. Apply the vein-join fix and the shoe-dwell adjustment described above on that implementation branch, not on this plan branch.
6. Do not touch radar work. Do not merge. Do not deploy.

If bottle and ring are later restored in windows Tobi approves, give them the same treatment: no selection UI, light blue description near each moment, scroll-reveal matching the other instrument descriptions, no invented names.

## Related plans and slices

See also `docs/plans/scroll-arc.md` on `plan-scroll-arc` and `docs/plans/morph-reveal-texts.md` on `plan-morph-reveal-texts`. Combining branches will likely conflict on `Middle.tsx`, `strings.ts`, `AltitudeLadder.tsx`, and `IchorSurface.tsx`.
