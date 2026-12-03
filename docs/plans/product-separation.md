# Ichor product separation plan

Status: technical plan only. Nothing here is implemented on this branch. Recommended choices are marked recommended, not implemented. Copy, windows, and distances are draft until Tobi approves them.

Base: local tip `0faeea0a2164fdbd8af2a833dffff0baf4ca3854` (`0faeea0`) on `rite-v2-unified-surface`.
Branch: `plan-product-separation`. File: `docs/plans/product-separation.md`. No code changes in this branch.

Ground rules carried over from the other plans: the reserved word Forge must not appear in any new UI, copy, or label (it is named below only to describe current code that still has it). No offering language. No em dashes. No invented product names or prices. No selection UI, no products in the left menu. Radar is excluded. No merge, no deploy.

Related plans, not rewritten here: `plan-scroll-arc` (a97b442), `plan-product-restoration` (d3f1db4), `plan-morph-reveal-texts` (9d36588). This plan follows `product-restoration.md` except where Tobi's newer direction (below) overrides it. The one override: product-restoration said to reduce the blend radius or separate the product field, as a single choice. Tobi now wants a two-beat grow, so the shader section below is built around it from the start.

## Tobi's direction (the 7:31 two-beat grow)

Overrides a one-shot hard separation.

- Beat one: as the user scrolls to the product, the form is attached to the column and the vein.
- Beat two: further scrolling detaches the product and pushes it out of the column into open space as its own distinct form.
- The blend radius or union threshold animates from attached to separated between the two beats.
- Leather tint and the color variants (gold, brown, black) must read correctly in both beats.

Requested staging: Tobi asked to stage those beats using the altitude windows shoe 0.285, bottle 0.33, ring 0.375. That is recorded here as his requested staging. Those windows are not the live climb. See "What is live now" and section 4 for what using them would do.

## What is live now (0faeea0)

- Live shoe: `MID.shoe = [0.07, 0.19]` (`src/experience/surface/middle.ts` line 18). `shoe = on(MID.shoe, a) * (1 - on(MID.shoeOut, a))` (line 71), so the shoe grows over 0.07 to 0.19, holds fully until 0.33, and leaves over `shoeOut = [0.33, 0.37]` (line 20). `drive.ts` sets `s.productGrow = ascent ? m.shoe : 0` (line 87).
- `drive.ts` lines 81 to 89 lock the climb to one shoe. The comment says the old charms (bottle, ring) and the carved interface plate stay for the summit playground only (it uses the reserved word, not copied here). Then:
  - `s.forms[0] = 1;` (line 84)
  - `s.forms[1] = 0;` (line 85)
  - `s.forms[2] = 0;` (line 86), the ring
  - `s.productGrow = ascent ? m.shoe : 0;` (line 87)
  - `s.panelGrow = ascent ? m.screen : 0;` (line 88)
  - `s.forms[3] = s.panelGrow > 0.002 ? 1 : 0;` (line 89)
- The shader still has all three product SDFs: `fSneaker` (`IchorSurface.tsx` line 658), `fBottle` (695), `fGemRing` (719). This is a code path that dropped bottle and ring, not a missing asset. By `git log -S`, the `forms[1] = 0` lock entered `drive.ts` in `cd4e951` (the "climb in visit order" middle commit). `6f4cb61` is the commit whose message says the summit PRODUCT preset carves one shoe with no SHOE / BOTTLE / RING cycle. It touched `ForgePanel.tsx`, `products.ts`, `strings.ts`, `pricing.tsx`, `services.tsx`, `__root.tsx`, not `drive.ts`.
- The interface on the climb is the orders screen, `forms[3]` / `panelGrow = m.screen` (`drive.ts` lines 88 and 89, `middle.ts` line 78). It is not missing. Terrain is summit-only (`fTerrain`, `uTerrain`). Do not add either to the climb. Do not put products in the left menu. No selection UI.
- `productWeights`, `productPresence`, `productIndex` in `src/experience/surface/reveals.ts` (lines 12, 23, 30) still know three products. In the 0faeea0 tree nothing on the climb calls them. `PRODUCT_FORMS = [0.285, 0.33, 0.375]` (`src/experience/core/altitude.ts` line 68) and `PRODUCT_FORM_BAND = 0.0225` (line 70) are only read by `reveals.ts`. `REVEAL_DWELLS` (reveals.ts line 42) is also unused: `engine.ts` line 62 sets `REVEAL_HOLDS = MID_DWELLS`.

## In-progress work on `wip-product-desc-off-left` (uncommitted, not this plan)

Read-only note. An agent is still changing it, and it is not the finished two-beat. Do not treat any value in it as accepted.

- `Middle.tsx`: card and swatches removed, light blue instrument text on the right with `m.card` opacity.
- `middle.ts`: `MID_DWELLS` first hold moved from 0.14 to 0.22. Other dwells unchanged.
- `IchorSurface.tsx`: a `uFormJoin` uniform. `driveForms` sets it to 0.08 when `gp > 0.002` on the climb, else 0.22, and the summit stays 0.22. `map()` uses it for the product smooth union. The `fProducts` cheap-bound threshold became `uFormJoin + 0.06`. The `isF` mask uses the join radius when it is below 0.2.
- The 0.08 value is not the accepted end state. It is a single tight join, not the two-beat animation.

## 1. Current join

All line numbers are `src/experience/surface/IchorSurface.tsx` at 0faeea0.

- `map()` (lines 808 to 846) unions many fields. The product line is `if (uForm.x + uForm.y + uForm.z > 0.001) d = smin(d, fProducts(p), 0.22);` (line 831). The panel line right after it uses 0.16 (line 832). `smin` is lines 308 to 311: `h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1)`, `mix(b, a, h) - k * h * (1 - h)`. The fillet is at most `k / 4` deep, and a bridge exists only where the two distances differ by less than `k`. At 0.22 that is up to 0.055 deep.
- There is no separate product mesh. `fProducts` (lines 736 to 757) is one field: one center `uFormC.xyz`, one scale `uFormC.w`, one spin `uFormSpin`, and a weighted sum `uForm.x * fSneaker + uForm.y * fBottle + uForm.z * fGemRing` divided by the weight total (lines 748 to 753). Finally `d * S * 0.8` (line 756).
- `driveForms` (lines 74 to 90) grows and places the center. `gp = ease(productGrow)` (line 76). `uFormC.set(0.95 * gp, y, 0.45 * gp, 1.1 * (0.22 + 0.78 * gp))` (line 81), with `y = camera.position.y + 0.3` (line 80). So the product starts as a small form (scale 0.242) on the axis and grows to scale 1.1 with its center at x 0.95, z 0.45, about 1.05 from the axis. The spin is `uFormSpin.set(-0.3 + 0.5 * Math.sin(rite.t * 0.42) + rite.px * 0.35, 0.16)` (line 83).
- The summit path sets its own center in the branch that starts at line 117 (`uFormC.set(0, fy, 0.95 * act, 1.3 * (0.15 + 0.85 * act))`, line 131). It only runs when `gp < 0.002 && gi < 0.002`, so the climb and the summit never share a center.
- `drive.ts` lines 74 to 79 add a swell on the column at the product's level: `sw.amount = formOn * 0.3 + m.wallLoud * 0.25`, `sw.width = 1.4`. `fColumn` radius is `0.45 * uRadius` (line 326) times that swell. So at the product's level the column is up to about 0.585 radius before the wall term. This gathers the column toward the product, which matters for a gap.
- The cheap bound in `fProducts`: `bound = length(q) - 0.95` and `if (bound * S > 0.28) return bound * S;` (lines 739 to 743). The comment says it is only safe beyond the union's blend radius (0.22), plus a 0.06 margin, because nearer it would draw a seam along the bounding sphere.
- Rough geometry at full grow: shoe half length is about 0.80 in q space (sole `sdRoundBox` half 0.78 plus 0.02 rounding, line 665), so about 0.88 in world at scale 1.1. The center sits 1.05 from the axis, so the heel lands at roughly the column surface. That is why the shoe reads as a growth out of the vein with no gap, and why the yaw swing can push the heel into the column.

## 2. Shader change options and tradeoffs

Every option below keeps `map()` as the one distance field unless stated.

### Option A. Reduce the blend radius toward zero

What the in-progress 0.08 does. Cost: none. Quality: a smaller `k` shrinks the fillet, but while `k` is nonzero and the surfaces touch or overlap, it is still a merge, only a tighter one. At k 0.08 the fillet is up to 0.02 deep: a thin weld at the heel instead of a wide pour. It also changes the attach beat, which Tobi wants liquid, so one fixed small `k` loses beat one. Important property: the bridge disappears once the gap between the product and the column exceeds `k`. So a nonzero `k` is harmless in a detached state as long as the gap is larger than `k`.

### Option B. Replace smooth union with a hard min

`d = min(d, fProducts(p))`. Cost: lowest, and the cheap bound can drop its margin. Quality: an exact union, with a crease where the surfaces meet. `normalAt` (line 848) uses a four tap finite difference with `0.0015 + 0.0004 * t` as epsilon, so a crisp normal jump will show as a hard line, like a pasted-on object. Good for the detached end state when they still touch for a few frames. Not good for beat one: a hard crease reads as sticking on, not growing, and any overlap shows. Also `smin` and `min` differ in the field value near the join, so switching operators abruptly pops the surface. Do not toggle; ramp `k` instead.

### Option C. Thresholded lerp between the fields

For example `d = mix(dProduct, dColumn, smoothstep(t0, t1, dProduct))`. Cost: low. Quality: the weakest. Signed distance fields are not comparable by interpolation. The zero set of a lerp is not the union, so it gives bulges and ghost shells where one field is positive and the other negative, and it breaks the distance bound the march relies on. With 110 steps and the 0.7 step factor (line 946, line 950) it would show as noise and holes near the join. Not recommended.

### Option D. Render the product field as a separate pass with its own depth

A second fragment shader or second march, composited by depth (`gl_FragDepth`). Cost: a second 110 step march for pixels inside the product's bound only, but the whole shading block (polished metal law, `isF`, `uFormTint`, roughly lines 997 to 1170) must be factored so both passes share it, or duplicated. Quality: a clean, independent silhouette and its own depth, which is the best read for beat two. But a separate pass cannot do beat one: two passes cannot blend into one fillet, so beat one would still need `smin` in the main map, and the handoff between "smin in map" and "separate pass" would pop unless both render identically for a frame. The two passes would also not shadow or reflect each other unless each map includes the other, which is one map again. Not recommended unless Tobi later wants product-only post effects.

### Option E. The two-beat animation of the chosen operator, plus moving `uFormC` off the column

Keep the one `map()` and the smooth union. Drive two things from one detach signal `d` in 0 to 1 (new, from `middle.ts` via `drive.ts`):

- The join radius `k(d)`: from `k_attach` (the liquid join, 0.22 today, 0.12 to 0.22 a decision) down to a floor.
- The center offset: `uFormC.xyz = attachedCenter + dir * D * ease(d)`, with `dir` the existing horizontal direction from the axis to the center (the vector (0.95, 0.45) normalized), and `D` the push distance.

Why the offset leads and `k` trails: while the gap is under `k`, the smin bridge stretches into a thinning neck, which reads as liquid pinching off. Once the gap exceeds `k` the bridge is gone, so `k` decaying to the floor afterward changes nothing visible. Example law, sketch only: `ease(d)` for the offset over all of 0 to 1; `k = k_attach * (1 - smoothstep(0.30, 0.75, d))`. At `d = 1` the gap is `D_total - reach`, which must be larger than the largest `k` ever in play.

Required guards (all in the sketch, none implemented):

- `smin` divides by `k` (line 309). Never pass 0. Clamp to about 0.003 or branch to `min` when `k < 0.003`.
- The `fProducts` bound threshold (line 743) must track the current `k`: `bound * S > k + 0.06`. A fixed 0.28 with `k` rising to 0.22 is only safe at the original maximum. The in-progress branch already does this with `uFormJoin`.
- A fixed `0.8` factor in line 756 against the bound returning `bound * S` (line 743) is a step overestimate of up to 25 percent that today is absorbed by the march factor. Detaching moves the form into open space where rays pass the bound more often, so check for banding at the bound sphere in a still.
- The column swell at the product's level (`drive.ts` lines 74 to 79) must relax with `d` (`formOn * 0.3 * (1 - d)` for the product part), or the gathered column still reaches the form and the gap is smaller than computed.
- Exit rule: `shoeOut [0.33, 0.37]` drives `productGrow` back to 0, and `driveForms` line 81 would pull the center back to the axis as `gp` falls. That would drag a detached form through the column. Rule: hold `d = 1` and keep the outward offset while `gp` falls to 0, so the form shrinks away in open space instead of re-entering the column. Scale still follows `1.1 * (0.22 + 0.78 * gp)`.

Gap estimate (to confirm in stills): column radius `0.45 * uRadius` (about 0.45 at `uRadius` 1, `uRadius` default at line 1223) up to about 0.585 with the product swell, plus shoe reach about 0.88 (heel swing under the yaw), plus a visible gap of at least `k_attach` or 0.1 whichever is larger: center about 1.43 to 1.6 from the axis, against 1.05 today. So `D` is about 0.4 to 0.55 world units along `dir`. That puts the detached shoe farther right and forward than it is now. Whether it stays in frame, and whether it collides with the light blue instrument text on the right, is a visual check and a decision (section 6).

Look of the rest of the column: unchanged. Only the product union line, the product center, and the product mask change. No other field, swell, gate, neck, panel, terrain, or radar code is touched.

### Recommended default (recommended, not implemented)

Option E with the smooth union: keep `smin` while attached (beat one), animate the join radius `k` to the floor and offset the product center in beat two so a gap appears, in one `map()`. No second pass. No operator switch. It keeps beat one liquid, makes beat two a real gap (not a thinner weld), has almost no shader cost, and leaves the rest of the surface unchanged. If a still shows a crease or hair-thin strand right at pinch off, add a short `k` floor ramp instead of changing the operator.

## 3. Leather tint and color variants in both beats

Today, in the shade block:

- `isF = smoothstep(0.05, 0.0, fForms(p))` (line 1008). `fForms` (lines 801 to 806) is the product field (and the panel field) alone, not the smooth union.
- The tint: `if (isF > 0.0 && uFormTint.w > 0.001)` mixes in `recol = hue * (0.18 + 1.9 * lum) + vec3(1.0, 0.95, 0.9) * pow(lum, 2.2) * 0.9` by `uFormTint.w * isF` (lines 1147 to 1153).
- `drive.ts` sets `formTint = leatherTint(mid.leather)` while `m.shoe > 0.001` (lines 94 and 95). `leatherTint` (`middle.ts` lines 124 to 135) goes from gold (weight 0) to brown `[0.26, 0.12, 0.05]` to black `[0.028, 0.025, 0.024]` (the `LEATHER` table, lines 36 to 40).
- `mid.leather` eases toward `colorAuto` (`middle.ts` line 107, rate 2.6) where `colorAuto = smooth(0.2, 0.255, a) + smooth(0.255, 0.31, a)` (line 73): gold below 0.2, brown at 0.255, black at 0.31. `mid.pick` (line 52) is the old manual override, set by the swatches. It must not come back. Automatic walk only.

Problems the two-beat has to handle:

- Attached beat: a smooth union fillet reaches up to about `k` away from the product's own surface. A 0.05 mask leaves the fillet and the join in vein gold, so the shoe reads as brown with a gold collar fused to the column. Fix: widen the mask to the current join radius, `isF = smoothstep(max(0.05, k), 0.0, fProducts(p))` (the in-progress branch uses this idea with `uFormJoin`). Better, if stills show a leather to gold smear on the column: use the smooth union's own weight. At the hit point, compute `h` exactly as `smin` does from the column side distance (map before the product line) and the product distance, and use `1 - h` as the product weight. That needs `map()` split at line 831 so the shade block can call the "before products" part once. Treat as step 2 of the work, only if the simple mask is not enough.
- Detached beat: the whole product is inside the 0.05 mask and takes gold, then brown, then black from `leatherTint`. The summit playground keeps its 0.05 mask and 0.22 join (it only runs when `gp < 0.002`).
- The form tint is global (`uFormTint`), but the screen brand tint is chosen after the shoe check (`drive.ts` lines 94 to 99), so shoe and screen never both tint in one frame.
- Black leather against the open dark background is the risk in beat two. `recol` keeps a near white highlight term so the silhouette should read, but the column's "lit from inside" gold (lines 997 to 1000) no longer feeds the form once it is away. Needs a still check of brown and black detached. If it vanishes, strengthen the highlight term for the detached case only. Do not add a selector.
- Gold stage: at `leather = 0` the tint weight is 0 (`leatherTint` returns weight `clamp(l)`), so the product is plain gold. Attached and gold, the form can only be read by shape, which is why a pause that lands in the walk matters.

Dwell: the in-progress move of the first hold 0.14 to 0.22 puts a pause where `colorAuto` is `smooth(0.2, 0.255, 0.22)` = 0.30, so about 30 percent toward brown, not full brown. The 0.255 hold already sits at `colorAuto` 1.0 (brown) and stays. Other dwells (0.42, 0.49, 0.585, 0.63, 0.71) stay. Whether 0.22 should move later, for example near 0.24 where the weight is about 0.82, is a small decision (section 6).

## 4. How `PRODUCT_FORMS` and `reveals.ts` interact with the separation

State on the climb: `productWeights` still knows three products, and `drive.ts` does not use them. Interaction with the live shoe is none: `productGrow = m.shoe`, so separation for the live shoe is driven from `middle.ts`, not from `reveals.ts`.

If Tobi confirms the three windows and the weights are turned on, the numbers are these. `productWeights` is `1 - sstep(0.55 * 0.0225, 1.25 * 0.0225, |alt - c|)`: full for `|alt - c| < 0.0124`, zero beyond 0.0281. `productPresence` rises 0.229 to 0.261 and falls 0.399 to 0.431. One world unit is 1/46 of altitude (`SHAFT_HEIGHT = 46`, altitude.ts line 73), so each full span (0.0248) is about 1.14 world units and each nonzero window (0.0562) is about 2.6.

| Form | Center | Nonzero | Full |
| --- | --- | --- | --- |
| Shoe | 0.285 | 0.257 to 0.313 | 0.273 to 0.297 |
| Bottle | 0.33 | 0.302 to 0.358 | 0.318 to 0.342 |
| Ring | 0.375 | 0.347 to 0.403 | 0.363 to 0.387 |

Collisions with the live beats:

- Color walk `[0.2, 0.31]`: the shoe window covers 0.257 to 0.313, so the shoe form would be gone by about 0.313 while the walk to black only ends at 0.31. The brown to black half is squeezed into the shoe's tail, and the black read is gone before a visitor can see it. The bottle window starts at 0.302, inside the last 0.008 of the walk. `productPresence` starts at 0.229, inside the walk.
- `shoeOut [0.33, 0.37]`: the bottle is full over 0.318 to 0.342 and the ring starts at 0.347, so the live shoe leaving (0.33 to 0.37) would be replaced by the bottle and ring instead of dissolving. That erases the shoe leaving.
- `mess [0.37, 0.41]`: the ring is nonzero over 0.347 to 0.403 and full over 0.363 to 0.387, so a ring would stand where the messy sheet beside the material starts, and `productPresence` stays above zero until 0.431, covering all of `mess`. The swallow window starts at 0.435. That covers the start of the orders pour.
- Dwells: `REVEAL_DWELLS` (0.285, 0.33, 0.375, 0.5) are not wired. `engine.ts` holds use `MID_DWELLS`. If the windows were adopted, the hold list would need 0.285, 0.33, 0.375 and would sit near 0.255 and 0.42 (soft holds with `REVEAL_BAND = 0.03`, `engine.ts` line 63), so neighbouring bands would overlap by about 0.015 to 0.02.

Enabling them at those windows as-is would erase the color walk, the shoe leaving, and the start of the orders pour. That remains a decision for Tobi. This plan does not recommend silently shifting the rest of the climb to make room.

Per-form attach and detach, if the windows are approved. The field has one center (`uFormC`), and the forms crossfade by weight (`ws`, lines 748 to 753), so in a seam both forms are present in one field. A per-form attach then detach with separate centers would show two forms at once, which is stacking. Two designs:

- One carrier (preferred if approved): one attach at the first window's start, one detach, then the forms morph into one another in open space through the existing weighted field, then exit. This keeps one center and one `k` law, and never stacks two forms. It means the bottle and ring are born detached, not attached, which departs from "each form attaches then detaches".
- Per form: each form gets its own center and its own `k`, so the three need three centers in the shader (a uniform array) and the seam zones where two weights overlap (about 0.302 to 0.313 and 0.347 to 0.358) must be gated so only one form shows. More shader and more QA. Only if Tobi wants all three to attach.

Window width is a limit either way: attach, detach, and a readable hold inside a 0.0248 full span (about 1.14 world units) is tight. The nonzero window (0.0562, about 2.6 units) fits it only with the crossfades. If the windows are chosen, expect to widen `PRODUCT_FORM_BAND` or separate the centers (decision).

Bottle and ring visuals stay off until windows are approved. `reveals.ts` and `altitude.ts` change only if the windows change.

## 5. Implementation order and files

Where it lands: the live shoe's two-beat is being built on `wip-product-desc-off-left`, not on this plan branch. This plan changes no code. `Middle.tsx` moving the description to light blue scroll-reveal text stays on that branch.

Order:

1. Decisions D1 to D3 in section 6 (windows, live shoe staging, distance and operator).
2. `IchorSurface.tsx`: keep the `uFormJoin` uniform. Floor the value passed to `smin` at about 0.003 (line 831). Keep the bound threshold at `uFormJoin + 0.06` (line 743). No new shader operator.
3. `middle.ts`: add a detach signal to `midAt` (`detach`, a smooth window after the shoe has attached, held at 1 through `shoeOut`). Candidate for the live shoe, a proposal only: attach holds through the 0.22 dwell, detach over about [0.225, 0.25] so each dwell shows a settled beat (0.22 attached with early brown, 0.255 detached and brown), black arrives during 0.255 to 0.31 detached, and the form shrinks away through `shoeOut`. Dwells change only if a hold is still needed; `MID_DWELLS` is otherwise unchanged.
4. `drive.ts`: carry `m.detach` onto the surface state with `productGrow`; relax the product swell with it (lines 74 to 79). No change to `forms[0..2]` unless windows are approved.
5. `IchorSurface.tsx` `driveForms` (lines 74 to 90): `uFormC` offset along `dir` by `D * ease(detach)`, keep scale from `gp`, set `uFormJoin = k(detach)` on the climb, hold the offset while `gp` falls (exit rule), leave the summit path (line 117 onward, line 131) alone.
6. `IchorSurface.tsx` `isF` (line 1008): mask half width `max(0.05, k)`. Split `map()` for a smooth union weight only if stills show the leather smear on the column.
7. Unit tests (the 97 tests on `wip-unit-tests` cover shaft, dwells, choice, middle windows, reduced motion): add the detach window and its hold through `shoeOut`, and that `k` never reaches 0 in the shader call.
8. Stills (required before approval): attached with gold, attached with early brown, detached brown, detached black, the pinch off frames, and the exit while shrinking, at a few window sizes. Check heel yaw swing against the column, and the form against the light blue text on the right.
9. Only if Tobi approves bottle and ring windows: `drive.ts` lines 84 to 87 use `productWeights` (and `productGrow` from them), `reveals.ts` and `altitude.ts` only if the windows or the band change, `engine.ts` line 62 hold list, then re-check the color walk, `shoeOut`, and `mess` numbers above.

Files that change if all approved: `IchorSurface.tsx`, `middle.ts`, `drive.ts`; `reveals.ts`, `altitude.ts`, `engine.ts` only for new windows. Unchanged: `Middle.tsx` (stays on the description branch), the ladder, the choice, the summit UI, radar.

## 6. Decisions still needed from Tobi (whole project)

Product separation:

1. Bottle and ring altitude windows: use 0.285 / 0.33 / 0.375 despite the overlaps in section 4, or pick other windows that do not erase the color walk, the shoe leaving, or the orders pour.
2. Whether the live shoe's two-beat also moves to 0.285, or stays on `MID.shoe [0.07, 0.19]` plus the color walk (section 5 step 3 is the proposal for the second).
3. How far the detached form sits from the column (about 0.4 to 0.55 beyond today's center, to confirm in stills), and whether the operator is smooth union with `k` animated to a floor (recommended), a hard min, or a separate pass. Also the attached `k`: 0.22 as today, or something tighter such as 0.12.
4. Where the detached form sits against the light blue description text on the right, since the form moves farther right and forward.
5. Whether the first dwell should stay at 0.22 (about 30 percent toward brown) or move.
6. Morph line wording past the already directed two-line pairs (shoe, orders, summit), and whether windows or dwells may move besides the shoe related dwell already being adjusted.

Across the project:

7. Choice lens target time. The slice on `wip-choice-lens-timing` (pushed at 69bcf51) chose about 0.52 s at rest, from about 0.70 s, at rate 1.3. Alternatives: about 0.58 s at rate 1.15, or about 0.42 s at rate 1.6. Not agreed. The 0.52 figure came from a simulation, not a live capture.
8. Domain attachment for apotheosislabs.xyz. As reported earlier in this work: the Vercel CLI is logged in as tobidontplay with 17 projects, there is no Ichor project, and the domain is not on the account. No create, link, connect, or `domains add` has been run. GitHub `main` is 47 commits behind `rite-v2-swallow-clean` (a644184) (rechecked here: `git rev-list 93407508..a644184` is 47), so `main` must not be connected as is.
9. The six file deletion warning if `rite-v2-swallow-clean` (a644184) is merged toward `main` (from the earlier merge check, not rerun here). Do not merge.
10. The seventeen conflicts on the Ariadne branch `wip-live-scan-oct13` (e020aaa) versus `origin/main` (from the earlier check, not rerun here; that object is not in this repo). Do not merge.
11. The summit UI still contains reserved word and offering style copy in 0faeea0 (`strings.ts`: `THE FORGE` lines 127 and 146, `THE FORGE IN RANGE` line 52, `BOOK A BUILD` line 152, `LICENSE ICHOR` line 153, `FORGE MY BRIEF` line 195, `THE OFFERING WAS TAKEN` line 210; `ForgePanel.tsx` line 59 for `THE FORGE / PRESET`, `BriefTerminal.tsx` line 259, and the pricing and services routes). The replacement is not approved. Do not strip the Product / Interface / Terrain switches.
12. The in-progress 0.08 join on the implementation branch is not the two-beat yet.
13. Visual QA still needed on pushed slices that had no stills: `wip-summit-neck-look`, `wip-ladder-layout`. The choice timing was simulated, not live captured.
14. Combining branches will conflict on `Middle.tsx`, `strings.ts`, `AltitudeLadder.tsx`, `IchorSurface.tsx`, and `middle.ts`. Merge order and who resolves is open, and nothing is merged.
15. Radar remains excluded unless Tobi later authorizes it.
