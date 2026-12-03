# Ichor product cycle plan: shoe, bottle, ring

Status: plan only. No code in this branch. Everything marked RECOMMENDATION is a proposal that still needs Tobi. Nothing here is decided and nothing here is implemented.

Base: local tip `0faeea0a2164fdbd8af2a833dffff0baf4ca3854` (`0faeea0`) on `rite-v2-unified-surface`.
Branch: `plan-product-cycle`. File: `docs/plans/product-cycle.md`.

Radar is excluded. The interface on the climb is the orders screen and is not a fourth cycle product. Terrain is summit-only and is not in this cycle.

## Constraints that hold for every beat

- The word Forge is not used in any proposed UI, copy, or label. It appears below only to describe current code that still has it.
- No offering language. No em dashes. Showcase-first tone. Morphing is the story.
- No invented product names or prices. No selection UI for products or colors: the visitor never picks a product or a color.
- Each description is light blue instrument text near its product moment, revealed on scroll like the quiet-after line and the wall tag in `src/experience/ui/Middle.tsx`. Not in the left menu.
- The visitor scrolls the whole thing. The cycle is a pure function of altitude, so scrolling back plays it in reverse.

## The cycle Tobi asked for, per product

1. Attached: the product form is joined to the column as the visitor scrolls toward it.
2. Detach: further scrolling pulls it off and pushes it out of the column into open space as its own form.
3. Out: it is fully out of the screen (meaning in section 3 below).
4. Manipulate: while it is out, the scroll-driven work happens. Shoe: gold to brown to black. Any other morph or surface work also happens here.
5. Exit: it leaves, and the next product begins the same attached to detached cycle.

## 1. Verified scroll mapping at 0faeea0

There is no page scroll and no scroll container. The experience does not start at the bottom of a document, and no DOM scroller should be invented.

- `src/routes/index.tsx`: `<main className="fixed inset-0 ...">`. A `useEffect` adds class `rite` to `documentElement`.
- `src/styles.css` around 165 to 169: `html.rite, html.rite body { overflow: hidden; }`.
- `src/experience/GoldenRite.tsx` around 97 to 172: a window `wheel` listener calls `e.preventDefault()` and then `input(e.deltaY * 0.00042)` when the pointer is not inside an engine. Touch uses `0.0016`. ArrowDown, s, PageDown and Space call `input` with positive values. Home calls `seek(0)`. End calls `seek(1)`.
- `src/experience/engine.ts`: `shaft.altitude` is `0 bedrock .. 1 zenith`. `input`: positive means scroll down and ascend. The substep does `shaft.target = clamp01(from + shaft.velocity * H)`. `stepShaft` damps altitude toward target and writes `rite.altitude`. `resetShaft` sets altitude and target to 0. `REVEAL_HOLDS = MID_DWELLS`, `REVEAL_BAND = 0.03` (line 63), `REVEAL_DWELL = 4.2` (line 64).
- Void, coalescence and choice do not move shaft altitude. They feed `src/experience/surface/boot.ts`. The ascent starts after choice, and altitude 0 is the climb start.
- `src/experience/gl/Director.tsx`: `targetY = lerp(rite.altitude * SHAFT_HEIGHT, BOOT_CAMERA.position[1], bm)` with `SHAFT_HEIGHT = 46` from `src/experience/core/altitude.ts`. The crane rises as altitude rises.
- `src/experience/ui/AltitudeLadder.tsx`: higher altitude toward the top, bedrock at the bottom of the list, no scrollbar, clicks seek. It is the only spatial index.

Scrolling down increases altitude from the bottom of the shaft upward. The cycle is therefore ordered by increasing altitude: shoe, then bottle, then ring, then the rest of the climb. It is not reversed.

One consequence matters for this plan. In `IchorSurface.tsx` `driveForms` (around lines 74 to 83), the product center is `uFormC = (0.95*gp, camera.position.y + 0.3, 0.45*gp, 1.1*(0.22+0.78*gp))`. The form is locked to the camera's own height and it grows out of the axis as `gp` rises. The comment above it says the forms ride the crane. So the form cannot be left behind by scrolling. It leaves only by shrinking (`gp` falling) or by an explicit new offset. This drives the "exits the screen" decision below.

## 2. The live climb at 0faeea0

From `src/experience/surface/middle.ts` (`MID`, lines 4 to 27 region):

| beat | window |
|---|---|
| shoe grows (ramp) | 0.07 to 0.19 |
| leather walk (`colorAuto`, smooth 0.2 to 0.255, then 0.255 to 0.31) | 0.2 to 0.31 |
| shoe out (ramp down, `shoeOut`) | 0.33 to 0.37 |
| mess | 0.37 to 0.41 |
| swallow | 0.435 to 0.485 |
| clean | 0.47 to 0.51 |
| wall hit, wall flow | 0.545 to 0.57, 0.56 to 0.61 |
| work | 0.645 to 0.685 |
| screen out | 0.8 to 0.86 |

`MID_DWELLS = [0.14, 0.255, 0.42, 0.49, 0.585, 0.63, 0.71]`. The windows are smooth ramps (`on = smooth(w[0], w[1], a)`), so `m.shoe` is 1 from 0.19 until `shoeOut` pulls it down from 0.33 to 0.37.

`src/experience/surface/drive.ts` lines 84 to 89: `forms[0] = 1`, `forms[1] = 0`, `forms[2] = 0`, `productGrow = ascent ? m.shoe : 0`. Bottle and ring are locked off. The shader still has `fSneaker` (about line 658), `fBottle` (695) and `fGemRing` (719), so this is a code path, not a missing asset. `git log -S"s.forms[1] = 0;"` points the drive.ts lock at `cd4e951` (the middle commit). `6f4cb61` removed the SHOE / BOTTLE / RING cycle from the Forge panel and `products.ts`, which is the playground, not the climb.

Uncommitted on the product branch (`wip-product-desc-off-left`): the first dwell moved from 0.14 to 0.22, `uFormJoin` introduced at 0.08 on the climb, still a smooth union, and the leather mask widened. None of that is committed. This plan does not assume it. Where it matters, it is called out.

### Why the old three windows cannot host the cycle

`src/experience/core/altitude.ts` has `PRODUCT_FORMS = [0.285, 0.33, 0.375]` and `PRODUCT_FORM_BAND = 0.0225`. `src/experience/surface/reveals.ts` `productWeights` gives each product full weight inside about 0.55 of a band (a flat top of about 0.025) and crossfades out by 1.25 of a band. Nothing outside reveals.ts uses `productWeights`, `productIndex`, `productPresence` or `REVEAL_DWELLS`, so they are dead code today.

- All three together cover roughly 0.26 to 0.40, about 0.045 each. Five beats in 0.045 is about 0.009 per beat.
- 0.285 sits inside the leather walk. 0.33 is exactly where `shoeOut` starts. 0.375 is inside `shoeOut` and at the start of `mess`.
- The shader averages the product distances by weight (`fProducts`, around lines 748 to 753, `d /= max(ws, 1e-4)`), so a crossfade between two products would warp one shape into the other, which is not a clean cycle.

They are not a safe sequence and are not used here.

## 3. Meaning of "fully out of the screen" and "exits the screen"

Tobi's phrase has three plausible readings. Code gives the first two a meaning. The third is my inference from the wording.

- A. Out of the column, in the close frame. Current code's nearby meaning: the form is out of the body and fills the close camera frame (`Director.tsx` around line 238, `revealPush = reveal * 1.4`). "Exits" nearest maps to `MID.shoeOut`, which shrinks and fades the shoe back toward the column (`gp` to 0, so `x = 0.95*gp` collapses to the axis).
- B. Out of the viewport. The product flies off the edge of the screen while the camera stays. Under B, step 4 cannot be seen if the form is already outside the viewport, so B only works if step 4 happens just before it leaves. It conflicts with the color walk as written.
- C. Out of the screen toward the viewer. A pop-out in depth, in front of the column plane, still in frame. This fits step 4 (manipulation visible while out) and it is the natural reading of "comes out of the screen". Not code-verified. Needs Tobi.

RECOMMENDATION (needs Tobi):
- Step 3 = fully clear of the column, in the close frame, pushed out sideways and forward (A plus C). The column is visible behind it as a separate body with open space between them.
- Step 5 = the form leaves as altitude continues, then the next product attaches. Two ways to do that, to be chosen by looking at stills:
  - 5a, reabsorb: shrink and fade as now (`shoeOut`). Cheapest. Reads as the form being taken back, which is a different meaning from "exits".
  - 5b, release the camera lock: at the start of step 5, ease the form's y from `camera.position.y + 0.3` to a pinned world height, so continued scroll carries the crane up and the form slides out of frame behind it. Reads as scrolled away. Cost: a new y-pin uniform and a short eased handoff.
  - Recommended 5b with a short fade at the end, 5a as the fallback.
- If Tobi meant B (flying off the viewport with the camera held), step 4 moves before the exit and the color walk window shrinks.

## 4. Altitude windows

Principle: strictly one product at a time (one-hot `forms[]`), a short column-only gap between cycles so there is no crossfade, and each beat on its own window.

### 4a. Shoe: stays on its live windows (RECOMMENDATION)

The live shoe already almost fits the cycle once a detach is added. No change to the color walk or `shoeOut`.

| beat | altitude | what moves |
|---|---|---|
| 1 attach | 0.07 to 0.14 | form grows out of the column, still joined (smooth union stays) |
| 2 detach | 0.14 to 0.19 | join radius goes to 0, form is pushed off the column (offset grows) |
| 3 out | 0.19 to 0.20 | settled: clear of the column, close frame |
| 4 manipulate | 0.20 to 0.31, hold to 0.33 | gold to brown to black (`colorAuto`) |
| 5 exit | 0.33 to 0.37 | form leaves (5a or 5b above) |

The live dwell at 0.14 lands on the seam between beat 1 and beat 2: the last frame of "still attached" just before it lets go. The live dwell at 0.255 lands on brown. Black has no dwell of its own (it reads at 0.31 to 0.33 before `shoeOut`). Whether to move the first dwell to 0.22 (uncommitted product branch idea) is a decision: 0.22 lands in the out-of-column gold start of the walk and shows nothing of the detach. This plan prefers keeping 0.14 for the detach seam and adding nothing, but that is Tobi's call.

### 4b. Bottle and ring: do not fit without moving later beats

Between 0.37 and 0.41 the live climb already starts `mess`. A bottle cycle and a ring cycle need room that the current climb does not have. Free tail after `screenOut` (0.86) to the approach rung (0.98) is only 0.12.

RECOMMENDATION A (needs Tobi, not decided): two cycles of 0.09 each, a 0.02 clear gap before and after each, and the later climb time-compressed to fit.

| beat | bottle | ring |
|---|---|---|
| gap (column only) | 0.37 to 0.39 | 0.48 to 0.50 |
| 1 attach | 0.39 to 0.42 | 0.50 to 0.53 |
| 2 detach | 0.42 to 0.445 | 0.53 to 0.555 |
| 3 out | 0.445 to 0.455 | 0.555 to 0.565 |
| 4 manipulate | 0.455 to 0.47 | 0.565 to 0.58 |
| 5 exit | 0.47 to 0.48 | 0.58 to 0.59 |
| gap | 0.48 to 0.50 | 0.59 to 0.61 |

Dwells for these: 0.42 and 0.53 (attached seam), and one inside each beat 4 (about 0.463 and 0.573). Dwells use `REVEAL_BAND = 0.03`, which is wider than the 0.01 beats, so each dwell will cover more than one beat. Needs a feel check.

Then the live mess and everything after is mapped by `new = 0.61 + 0.70 * (old - 0.37)`:

| beat | old | new |
|---|---|---|
| mess | 0.37 to 0.41 | 0.610 to 0.638 |
| swallow | 0.435 to 0.485 | 0.656 to 0.691 |
| clean | 0.47 to 0.51 | 0.680 to 0.708 |
| wall hit | 0.545 to 0.57 | 0.733 to 0.750 |
| wall flow | 0.56 to 0.61 | 0.743 to 0.778 |
| work | 0.645 to 0.685 | 0.803 to 0.831 |
| screen out | 0.8 to 0.86 | 0.911 to 0.953 |
| dwells 0.42, 0.49, 0.585, 0.63, 0.71 | | 0.645, 0.694, 0.761, 0.792, 0.848 |

The hard-coded smooth calls in `middle.ts` (the quiet-after line, 0.615 to 0.635, and the loud-wall fade, 0.6 to 0.64) map the same way (about 0.782 to 0.796, and 0.771 to 0.799). The 0.70 factor is a 30 percent squeeze of the mess, swallow, wall and work beats, which are the loudest part of the showcase. That is the real cost of this layout.

ALTERNATIVE B (needs Tobi): give each product 0.11 instead of 0.09. Later climb factor drops to about 0.62, a 38 percent squeeze. Better cycle, worse wall.

ALTERNATIVE C: keep the later climb untouched and run bottle and ring cycles only as short as the tail allows. Not enough room: the tail is 0.12 for two cycles plus gaps. It would also put bottle and ring after the orders screen, breaking shoe, bottle, ring adjacency.

ALTERNATIVE D (independent, can be combined): altitude is only a 0 to 1 coordinate, so beat width is not scroll length. The wheel gain is `0.00042` per deltaY (GoldenRite.tsx line 127) and dwells are set by `REVEAL_DWELL`. If compressed windows feel too short, lower the input gain or raise the dwell strength so the whole climb takes more scrolling. The gain from deltaY to altitude was not measured in this plan. Measure before choosing any window width.

None of the windows above change any code, and no code in this branch shifts anything. The layout also touches rungs and markers that are not in middle.ts: `ALT.ichorGate = 0.42` and `ALT.interface = 0.5` (core/altitude.ts lines 33 to 40) would land inside the bottle and ring cycles, and the `AltitudeLadder` rungs and `THRESHOLDS` need a read-through. The radar rung at 0.7 is excluded and stays as is.

## 5. Shader staging of attach and detach

All references are `src/experience/surface/IchorSurface.tsx` at 0faeea0.

Current behavior:
- Line 831: `if (uForm.x + uForm.y + uForm.z > 0.001) d = smin(d, fProducts(p), 0.22);` The column and the product field are always smooth-unioned with a fixed blend radius of 0.22. This is why the shoe merges into the column. There is no separate shoe mesh.
- `smin` (lines 308 to 311) divides by `k`, so `k = 0` gives NaN. Any animated radius needs a floor (around 0.001) or a branch to plain `min` below it.
- `fProducts` (line 736) has a cheap early-out at line 743: `if (bound * S > 0.28) return bound * S;` where 0.28 is the blend radius plus margin. The comment at 740 to 742 says this is only safe beyond the blend radius, otherwise the union draws a seam along the bounding sphere. If the radius becomes a uniform, this constant must follow it.
- `driveForms` (lines 74 to 83): `gp = ease(productGrow)`. `uFormC = (0.95*gp, camera.y + 0.3, 0.45*gp, 1.1*(0.22+0.78*gp))`. The form grows out of the axis, camera-height locked. `uFormSpin` is a slow yaw and pitch (`-0.3 + 0.5*sin(t*0.42) + px*0.35, 0.16`).
- `isF` (line 1008): `isF = smoothstep(0.05, 0.0, fForms(p))`. Only points within 0.05 of the form's own surface count as the form. The fillet of a 0.22 union is outside that, so it stays gold. That is why a leather tint would not read on the vein-joined portion.
- Tint (lines 1147 to 1153): `recol = hue*(0.18+1.9*lum) + ...`, then `metal = mix(metal, recol, uFormTint.w * isF)`. `drive.ts` sets `s.formTint = leatherTint(mid.leather)` while `m.shoe > 0.001`.

Proposed staging, per product (RECOMMENDATION, plan only; this extends the direction already given to the live-shoe branch, which is: beat one keep the smooth union, beat two animate the join to 0 and offset `uFormC` off the column. The product branch's current `uFormJoin = 0.08` is neither of those and is not this cycle):

New driver scalars from one pure function `cycleAt(a)` (new file, no GL): `product index`, `attach` 0..1 (beat 1), `detach` 0..1 (beat 2), `out` 0..1 (beat 3 settle), `exit` 0..1 (beat 5), and `manipulate` 0..1 (beat 4).

| beat | join radius (`uFormJoin`) | form offset on `uFormC` | tint |
|---|---|---|---|
| 1 attach | 0.22 (live value, still a smooth union) | grows from the axis to a near-attached offset | gold, alpha 0 |
| 2 detach | 0.22 down to about 0.001 (animated, floored) | pushed out in x and z, past the point where the surface gap exceeds the radius | gold, alpha 0 |
| 3 out | floor (hard separation) | final out position, clear of the column | gold, alpha 0 |
| 4 manipulate | floor | held, spin continues | shoe: leather walk. Bottle, ring: none (see below) |
| 5 exit | floor | 5a shrink back or 5b release y-lock | tint holds, then fades with the form |

Notes:
- Order inside beat 2: radius down first, then offset up. If the offset grows first with the radius still 0.22, the union stretches into a neck, which is the merge look Tobi dislikes. If the radius drops first with no offset, the form pops out of the fillet. The sequence is the first 40 percent of the beat for the radius, the rest for the offset, with overlap to be tuned from stills.
- The separation distance needed. A smooth union stops affecting the shapes when the surface gap is larger than its radius. The detached offset must be measured against the column's radius at the form's height, plus the shoe's half extent, plus 0.22 at the worst frame of the slow yaw. The column radius at the form height was not measured here. Measure it first.
- The operator. Animated `smin` radius toward the floor is the cheapest and is what this plan stages. A hard `min`, a thresholded lerp, or a separate depth pass are other operators, covered in the separate product-separation plan being written on `plan-product-separation`. This plan does not choose among them and does not depend on that file. Whichever is chosen must expose the same two scalars (`join`, `offset`).
- Mask. While any join remains (beats 1 and 2, and when scrolling back), `isF` must cover the fillet: widen its 0.05 band by the current `uFormJoin`. Once the radius is at the floor the 0.05 band is enough.
- Fine print about reverse scroll. The leather position `mid.leather` is eased (`middle.ts` line 107, rate 2.6 per second), so it lags the altitude. Scrolling back from beat 4 into beat 2 can have brown on a form that is joined again. The widened mask handles this, and the tint alpha should also be gated by the detach scalar so it reaches 0 before the join returns.
- The wide `bound` early-out at line 743, the ring's specular at lines 1139 to 1143 (`rq = (p - uFormC.xyz) / uFormC.w`) and the spin at lines 744 to 747 are all relative to `uFormC`, so an offset form works with them unchanged.
- `uForm` must be one-hot (`s.forms[i] = 1` only for the active product, `on` gating at line 79). Never overlap weights, because of the distance averaging at lines 748 to 753.
- Near-clip. With the form forward in z the camera limit is the close frame. `ascentZ` has a floor of 2.4 (`Director.tsx`) and `revealPush` can reach about 1.4 plus the wall push. A form scale of about 1.1 gives a radius near 1.05 (the bound at line 739). Push z far enough to clear the column but not past the near plane. Measure with the real fov and aspect, and check a narrow portrait aspect too.

## 6. Color walk timing relative to the out-of-screen phase

- The walk belongs in beat 4, while the shoe is out. It does not run during attach or detach.
- Live code already agrees: `colorAuto` starts at 0.2 and the shoe is gold until then. With the beats in section 4a, beat 3 ends at 0.20 and the walk starts at 0.20, so gold is the clean separated shoe, then brown at 0.255 (the live dwell), then black at 0.31.
- Black is reached at 0.31 and the live `shoeOut` starts at 0.33. That 0.02 is the only time black is shown still. It is short. Decision: extend the black hold (move `shoeOut` later) or accept it.
- The tint is gated by the active product. Today `drive.ts` sets leather whenever `m.shoe > 0.001`. In the cycle it must be gated by "product index is shoe", otherwise leather would carry into the bottle.
- Bottle and ring have no defined color walk and no defined morph for beat 4. This plan does not invent one. They stay gold. For them beat 4 is a hold in which the existing slow yaw and pitch (`uFormSpin`) turns the form in the round, and the light blue description is read. Whether they should get any manipulation is a decision for Tobi.
- No color picker. The `mid.pick` path and the `Gold`, `Brown`, `Black` buttons stay gone.

## 7. How the three products sequence without colliding

- One product at a time. One-hot `forms[]`, one `uFormC`. A 0.02 gap of plain column between cycles in the recommended layout, so there is never a crossfade between two product shapes.
- Order: shoe, bottle, ring, by increasing altitude. Bottle and ring are the shader's existing `fBottle` and `fGemRing`.
- Camera. `Director.tsx` sets `reveal = Math.max(ms.shoe, ms.mess, ms.screen)` and `revealPush = reveal*1.4 + wallLoud*0.35`. During a gap between products `reveal` would fall and the camera would pull back and push in again, a pump. Decision: add the product presence to `reveal` and hold a floor through the gaps, or let the pull-back be a breath between products. Not chosen here.
- The column swell in `drive.ts` (`sw.amount = formOn*0.3 + ...`, the collar the form grows out of) should follow `attach` and fade through `detach` so no collar is left under a separated form. It should include the active product, not only `m.shoe`.
- `m.shoe` remains the shoe's gp until it is replaced by `cycleAt`. The screen path (`panelGrow`, `forms[3]`, `m.screen`) is not touched.
- Reversible. Every weight is a function of altitude, except the eased leather. Scrolling up through any beat replays it backward.
- Reduced motion should still land on a readable state at each dwell. Not specified in this plan.
- The pushed `wip-unit-tests` branch (e4120fc, on the swallow branch) asserts the middle windows and dwells. Moving any window means updating those tests with the same change.

## 8. Descriptions and the morph lines

- One light blue description per product, appearing at beat 3 (once it is clear of the column), held through beat 4, fading in beat 5. Same reveal pattern as the quiet-after line.
- Shoe: the existing placeholder (`PRODUCT PAGE`, `Dress shoe`, `Placeholder product. Copy to come.`) relocated near the shoe, as the product branch already does. No name or price is invented.
- Bottle and ring: there is no approved copy. Placeholder structure only. Words are for Tobi.
- Morph line. The directed pair `The same material does not stay a column.` and `Next it becomes a product.` belongs to the shoe, at beat 1 and beat 2. Any matching lines for the bottle and the ring are not written here. Wording past the directed two-line pairs is a decision.
- Nothing on screen may say Forge or use offering language. Current code that still has such words (the ladder top rung, the summit switches and brief) is not changed by this plan.

## 9. Implementation order (plan only)

1. Measure, no code in the repo: column radius at the form height, camera fov and frustum at the push values, the wheel-to-altitude gain, near-clip distance, portrait aspect.
2. Pure `cycleAt(a)` module with the window table above and unit tests: one-hot, monotone, reversible, gap has zero weight, shoe windows equal the live ones.
3. Wire `drive.ts` (lines 84 to 89) from `cycleAt` in place of the shoe-only lock. Gate leather tint by product index.
4. Add `uFormJoin` and an offset to `driveForms` and the uniform block (lines 74 to 83, 279 to 293).
5. Shader: line 831 uses `uFormJoin` with a floor, line 743 early-out follows it, line 1008 mask widens by the join.
6. `Director.tsx`: product presence in `reveal`, the gap floor decision, the exit mode.
7. Only after Tobi picks the layout: move later beats and dwells in `middle.ts`, the unit tests, and check `ALT.ichorGate`, `ALT.interface` and the ladder rungs.
8. Descriptions: relocate and reveal for each product.
9. Stills at every beat boundary of each of the three products, in both scroll directions, before anything is merged.

Files that would change: `src/experience/surface/drive.ts`, `src/experience/surface/IchorSurface.tsx`, `src/experience/surface/middle.ts`, `src/experience/surface/reveals.ts` (replace or retire the dead `productWeights`), `src/experience/core/altitude.ts` (retire `PRODUCT_FORMS` or repurpose), `src/experience/gl/Director.tsx`, `src/experience/ui/Middle.tsx` (descriptions), and the unit tests for the windows. Not touched: radar, the interface (orders screen) path, terrain.

## 10. Decisions Tobi still owes

From the project:
1. Bottle and ring altitude windows, and whether a full three-product cycle may move the color walk, `shoeOut`, `mess`, or the later climb beats.
2. Whether the live shoe cycle stays on `MID.shoe` 0.07 to 0.19, color 0.2 to 0.31 and `shoeOut` 0.33 to 0.37, or moves to 0.285.
3. What "fully out of the screen" and "exits the screen" mean: clear of the column in the close frame, a pop-out toward the viewer, or leaving the viewport.
4. How far the detached form sits from the column, and the operator: animate smin to 0, hard min, thresholded lerp, or a separate depth pass.
5. Morph line wording past the directed two-line pairs. Whether other dwells may move, including the uncommitted 0.14 to 0.22 move.
6. Choice lens target time. Pushed `wip-choice-lens-timing` (69bcf51) chose about 0.52 s at rest, from about 0.70 s. Not agreed. Alternatives about 0.58 s or 0.42 s.
7. Domain attachment for apotheosislabs.xyz. Vercel has no Ichor project. Nothing has been created, linked, connected, or added.
8. The six-file deletion if `rite-v2-swallow-clean` (a644184) is merged toward main. Not merged.
9. The seventeen conflicts on Ariadne `wip-live-scan-oct13` (e020aaa) versus `origin/main`. Not merged.
10. The summit still has Forge and offering copy. A replacement is not approved. The summit switches are not stripped.
11. Visual QA still needed on `wip-summit-neck-look` and `wip-ladder-layout` (no stills). Choice timing was simulated, not captured.
12. Whether to push local `rite-v2-unified-surface` (0faeea0, 35 ahead of origin f500e12). Not pushed.

New from this plan:
13. Layout: Recommendation A (0.09 per product, later climb scaled 0.70), Alternative B (0.11 per product, scaled 0.62), or some other. Accepting a 30 to 38 percent squeeze of mess, swallow, wall and work.
14. Whether scroll gain or dwell strength may change so a squeezed climb still takes enough scrolling (Alternative D).
15. Exit style for beat 5: reabsorb (5a) or release the camera lock and scroll away (5b).
16. Whether bottle and ring get any beat 4 manipulation beyond the slow turn, and if so which. Currently none is defined. They stay gold.
17. Whether the camera holds close through the gaps between products or is allowed to pull back as a breath.
18. Whether the black hold may be longer than 0.02 before the shoe leaves.
19. Copy for the bottle and the ring descriptions and any morph lines for them. No names or prices exist.
20. Whether the `ALT.ichorGate` (0.42) and `ALT.interface` (0.5) markers and the ladder rungs may move with the new layout.
21. Whether the dead `PRODUCT_FORMS` and `productWeights` code is deleted or kept.

## Out of scope and untouched

Radar. The interface and orders screen beats as products. Terrain. The summit UI. Deploys, merges, Vercel, and any change to the Mac checkout at `0faeea0`.
