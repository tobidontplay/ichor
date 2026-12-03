# Ichor plan: products come out of the vein, and the left copy sequence

Status: plan only. No code in this branch. Everything marked RECOMMENDATION or DRAFT is a proposal that still needs Tobi. Nothing here is decided and nothing here is implemented.

Base: `0faeea0a2164fdbd8af2a833dffff0baf4ca3854` (`0faeea0`) on `rite-v2-unified-surface`, which is what `http://localhost:5173` serves from `/Users/sunless/repos/ichor-v2`. (The box copy of the same tree is `328a24d`; `git rev-parse HEAD:src` is `ebc7351` on both, so every line number below holds on both.)
Branch: `plan-product-vein-and-left-copy`. File: `docs/plans/product-vein-and-left-copy.md`.

Tobi's ask, 8:01 AM CT, in substance:

> On my running localhost:5173 I only see the shoe. It does not come out of the vein like I asked. It should come out of the vein, and as the user continues to scroll it not only moves out of the vein but changes colors as well. This should be for all products. Also on the left, like for the shoe, change those placeholders to what it is. Before that we can have a description like "ichor can be products", scroll, "like....", and then "a shoe", and then we have that, and it follows like that.

Constraints that hold for the whole plan: no em dashes. The reserved word is not used in any proposed UI, copy or label (this document avoids it entirely). No sales or pitch language. No invented product name, price or material. No color picker and no product picker. Radar, the neck, terrain and MiniScan are not touched. The interface on the climb is the orders screen and is not a fourth product here. Terrain is summit-only and is not in this sequence. The spreadsheet beat (`WHAT MOST TEAMS START WITH`) is not replaced, and this plan does not claim the spreadsheet look was fixed.

## 0. What 5173 is running, and what it is not

5173 is `0faeea0` on `rite-v2-unified-surface`. It is not `wip-product-desc-off-left` (`6b96447`, on GitHub). It is not `wip-morph-reveal-texts` (`a4bea86`), `wip-text-readability` or `wip-summit-overhaul`. Nothing Tobi has asked for in the last day is visible on 5173 except what was already committed on this tip. Every "what he sees now" fact below is read from `0faeea0`.

## 1. Why 5173 only shows the shoe

`src/experience/surface/drive.ts` lines 81 to 89:

```
s.forms[0] = 1;   // line 84  shoe
s.forms[1] = 0;   // line 85  bottle, locked off
s.forms[2] = 0;   // line 86  ring, locked off
s.productGrow = ascent ? m.shoe : 0;   // line 87
```

The shader still has all three products: `fSneaker` (`IchorSurface.tsx` line 658), `fBottle` (695), `fGemRing` (719), and `fProducts` (736) blends them by `uForm.x/y/z` (lines 748 to 753). So this is a code path that was shut, not a missing asset. The lock entered `drive.ts` in `cd4e951` ("middle: the climb in visit order ..."), the climb rewrite. It is the same commit as `aba4f5d` on the box copy. The comment above it says the bottle and ring "stay for the summit playground only". The other half of the story: `middle.ts` `midAt` (line 68) only has `shoe`, no per-product scalar, so nothing in the climb could turn bottle or ring on even if the lock were lifted.

Also dead on this tip: `PRODUCT_FORMS = [0.285, 0.33, 0.375]` and `PRODUCT_FORM_BAND = 0.0225` (`core/altitude.ts` lines 68 to 70), and `productWeights`, `productPresence`, `productIndex`, `REVEAL_DWELLS` in `surface/reveals.ts`. Nothing on the climb calls them.

## 2. Why the shoe does not come out of the vein on 5173

All in `src/experience/surface/IchorSurface.tsx` and `middle.ts` at `0faeea0`.

- `map()` line 831: `if (uForm.x + uForm.y + uForm.z > 0.001) d = smin(d, fProducts(p), 0.22);`. A fixed smooth union of radius 0.22 with the column, for the whole life of the shoe.
- `driveForms` lines 76 to 81: `gp = ease(productGrow)`, then `uFormC = (0.95 * gp, camera.y + 0.3, 0.45 * gp, 1.1 * (0.22 + 0.78 * gp))`. The shoe grows from the axis to x = 0.95, z = 0.45 and stops there. Its resting offset never changes after that. Nothing in the scroll after 0.19 moves it further from the column.
- The column radius is `0.45 * uRadius` (line 326). The shoe's half length in world units is about 0.88 (shoe field half length 0.78 plus rounding, times scale 1.1). Centered at x = 0.95 its heel is at about x = 0.07, which is inside the column. So at rest the shoe physically overlaps the vein; the 0.22 smooth union only makes that overlap look liquid.
- Color: `isF = smoothstep(0.05, 0.0, fForms(p))` (line 1008). Only points within 0.05 of the shoe's own surface count as the shoe. The 0.22 fillet is outside that, so the joined part stays gold. `drive.ts` lines 94 to 99 set `formTint = leatherTint(mid.leather)` while `m.shoe > 0.001`, and the tint mix is `metal = mix(metal, recol, uFormTint.w * isF)` (lines 1147 to 1153). So leather reads on the free parts of the shoe and not on the joined part.
- The color walk is `colorAuto = smooth(0.2, 0.255, a) + smooth(0.255, 0.31, a)` (`middle.ts` line 73), eased into `mid.leather` (line 108). `MID.shoe = [0.07, 0.19]` (line 18), `MID.color = [0.2, 0.31]` (19), `MID.shoeOut = [0.33, 0.37]` (20), `MID_DWELLS = [0.14, 0.255, 0.42, 0.49, 0.585, 0.63, 0.71]` (31). The shoe is fully grown by 0.19 and the walk starts at 0.2, so the shoe finishes growing, then sits still, then changes color while sitting. The first dwell (0.14) is before the walk starts, so a pause there is a gold shoe still growing out of the vein.
- Camera: `Director.tsx` lines 236 to 239 hold the camera close (`revealPush = reveal * 1.4`) while the shoe is on, and the form's y is `camera.y + 0.3`, so it rides the crane. The shoe cannot be left behind by scrolling. The only things that can make "moves out of the vein" read are a lateral and depth offset from the column, which is x and z in `uFormC`. The vein is fixed at x = 0 in world space and the camera sits near x = 0 (`Director.tsx` line 253: `targetX = rite.px * 0.34 + screen * 0.55`).

What Tobi sees, by altitude, on 5173:

| altitude | what is on screen |
|---|---|
| 0 to 0.07 | the vein and the ladder. No product, no product copy. |
| 0.07 to 0.19 | the shoe grows out of the column, smoothly blended. Left card fades in from 0.1 to 0.2 (`midAt.card`). |
| 0.14 | first dwell: shoe still growing, still gold. |
| 0.2 to 0.31 | shoe changes gold to brown to black, still in the same place, still blended. |
| 0.255 | second dwell: brown. |
| 0.33 to 0.37 | shoe shrinks back into the column (`shoeOut`). |
| 0.37 on | spreadsheet beat. Bottle and ring never appear. |

## 3. What the left UI actually is on 5173

Not the altitude ladder. It is the dark card in `src/experience/ui/Middle.tsx` lines 260 to 297: `left: inset (32)`, `top: 50%`, `width: 248`, blurred dark background, with:

- `STRINGS.middle.product.tag` = `PRODUCT PAGE` (`strings.ts` line 82), instrument style
- `name` = `Dress shoe` (83), 22px
- `line` = `Placeholder product. Copy to come.` (84), 12px
- `price` = `""` (85, not drawn)
- `colorLabel` = `Color`, `colors` = `Gold`, `Brown`, `Black` (86 to 87), drawn as three buttons that set `mid.pick`

The card's opacity is `midAt.card = smooth(0.1, 0.2, a) * (1 - shoeOut)` (`middle.ts` line 88). The same left column also holds the altitude ladder's labels, which give way while a card reads: `AltitudeLadder.tsx` line 47 `give = smooth(0.05, 0.6, revealPresence.v)`, and `Middle.tsx` line 92 sets `revealPresence.v` from `m.card`, the wall and the quiet-after line.

Direction for this plan, and what it overrides. Tobi now wants that left treatment kept and the placeholders changed to what the product is, with a lead-in sequence. This overrides, for this ask only, the earlier "move descriptions off the left, no selection" direction in `product-restoration.md`, `product-separation.md` and `scroll-arc.md`. It does not restore the color buttons. There is no picker. Color change is driven by scroll. The altitude ladder stays. The visitor never chooses a product or a color. On the left card: no `Color` label, no Gold / Brown / Black buttons, no `PRODUCT PAGE`, no `Dress shoe`, no `Placeholder product. Copy to come.`

## 4. The experience, per product, in scroll order

Altitude runs 0 to 1. There is no DOM scroll: the wheel raises altitude (`GoldenRite.tsx` line 127, `input(e.deltaY * 0.00042)`, impulse integrated in `engine.ts`). Scrolling back plays everything in reverse because every beat is a pure function of altitude.

Once, before the first product: the left card appears with the lead-in line.

Then, for each of shoe, bottle, ring, in this order:

1. "like...." arrives on the left.
2. The product name arrives ("a shoe", "a bottle", "a ring").
3. The product grows out of the vein, still joined to it by a liquid neck.
4. As the visitor keeps scrolling, the neck stretches, the product moves further from the vein, and it changes color at the same time. It does not wait for the move to finish before the color starts, and the color does not start before it has begun to leave. The liquid neck lets go partway through. After that it keeps drifting out while the color finishes.
5. It leaves, and the next product's "like...." arrives. One product at a time, no crossfade.

Not a static tighter join. Not color-only while blended into the vein.

## 5. Left copy (DRAFT, preserves Tobi's sketch, needs Tobi)

Where it lives: the left card in `Middle.tsx` (lines 260 to 297), same slot, same instrument and sans styling. Not the ladder. The card's chrome (the dark blurred box) is kept in this plan as the default, and whether it stays is a decision (section 10). The content of the card changes to three lines, top to bottom:

| line | style (existing) | draft text |
|---|---|---|
| lead-in | small instrument line (the slot `PRODUCT PAGE` used) | `Ichor can be products` |
| connector | 12px, 55 percent white (the slot `line` used) | `like....` |
| product | 22px, near white (the slot `name` used) | `a shoe`, then `a bottle`, then `a ring` |

Note the DOM order changes: the card today reads tag, name, line. The new order is lead-in, connector, product, so the sentence reads top to bottom as Tobi sketched it.

Draft choices to flag, not silent rewrites of his idea: (a) casing. He typed lowercase. The draft uses `Ichor can be products` with a capital I to match the two intro lines (`strings.ts` lines 73 to 74) and `like....` and `a shoe` as he typed them. (b) `like....` is kept literally with four dots. (c) The words are the plain nouns, because no product name exists in the repo to cite. The only product name in `strings.ts` is the placeholder `Dress shoe` (line 83), which is exactly what he asked to replace. (`Dress shoe` also appears as the sample order in the orders form, `Middle.tsx` line 47 `FILL`, which belongs to the orders screen and is not touched.) Shader comments describe the forms as a cap-toe oxford, a cut perfume bottle and a solitaire ring; those are code comments, not copy, and are not used.

How the card reveals: lines etch in on altitude the way the morph etches and the wall tag do (clip and opacity from altitude, a plain fade when reduced motion is on). Nothing is click-driven. While the card reads, it should feed `revealPresence.v` so the ladder labels give way as they do for the card today.

Altitude order for the left copy, with the windows from section 6:

1. Card and lead-in `Ichor can be products` in, before any product.
2. `like....` in. The previous product's name goes out.
3. `a shoe` in. The shoe starts growing as the name arrives.
4. The shoe leaves the vein and changes color. The words hold, unchanged.
5. The shoe goes. `like....` re-arrives, then `a bottle`. Then the same for `a ring`.
6. The card gives way before the spreadsheet beat starts at 0.37.

Optional, off by default (decision): a passive, non-clickable color readout under the product line that names the current stop. It is not a picker. For the shoe the names already exist (`Gold`, `Brown`, `Black`). For bottle and ring there are no names, and inventing them is not done here.

Existing copy that stays as is: the two intro lines, the orders screen strings, `WHAT MOST TEAMS START WITH`, the wall strings. The ladder note `A SHOE THAT CHANGES COLOR` (`strings.ts` line 133) becomes wrong once there are three products. A draft replacement is `PRODUCTS THAT CHANGE COLOR`. That one is a decision, because the rung's label and altitude (`RUNGS` product at 0.255, `altitude.ts` line 101, `rungs.product` line 142) both move.

## 6. Windows

### 6a. Why the old windows are not safe

`PRODUCT_FORMS = [0.285, 0.33, 0.375]` with `BAND = 0.0225` would put the three products where the live beats already are:

| old product center | what is already there |
|---|---|
| shoe 0.285 | inside the color walk `[0.2, 0.31]` and the 0.255 dwell |
| bottle 0.33 | exactly at the start of `shoeOut [0.33, 0.37]`, which shrinks the shoe |
| ring 0.375 | inside `shoeOut` and the start of `mess [0.37, 0.41]` |

Total width is about 0.045 per product, which cannot hold a grow, a leave, a color change and an exit. They are not used. The existing `productWeights` also averages product distances by weight (`fProducts` line 753), so a seam crossfade would warp one product into the other. Not used.

### 6b. Where the three cycles can fit

Free altitude on 5173: nothing happens from 0 to 0.07, and the shoe's own windows hold 0.07 to 0.37 (the shoe plus its color walk plus its exit) before the spreadsheet beat begins at `mess = 0.37`. Everything after 0.37 is a set of beats that Tobi has not asked to move: `mess [0.37, 0.41]`, `swallow [0.435, 0.485]`, `clean [0.47, 0.51]`, `wallHit [0.545, 0.57]`, `wallFlow [0.56, 0.61]`, `work [0.645, 0.685]`, `screenOut [0.8, 0.86]`, dwells 0.42 to 0.71, rungs, and `ALT.interface` 0.5.

RECOMMENDATION, Layout A (needs Tobi): do not move any later beat. Fit all three products inside the span the shoe already owns, 0.075 to 0.36, at 0.095 each. The shoe's 0.30 of altitude is split three ways. The cost is that each product gets about a third of the altitude the shoe has today; section 6d covers making that feel right with dwells and gain, not with moving later beats.

Per-block structure (offsets from the block start `b`, block width 0.095):

| step | offset from b | what moves |
|---|---|---|
| connector | 0.000 to 0.006 | `like....` arrives |
| name | 0.006 to 0.012 | product name arrives |
| grow, joined | 0.010 to 0.032 | form grows from the axis, liquid neck at the full blend (0.22) |
| leave and color | 0.032 to 0.076 | one scalar `out` runs 0 to 1: offset grows, neck stretches then lets go, color walks |
| exit | 0.076 to 0.090 | form shrinks to nothing while still drifting out; words go |
| gap | 0.090 to 0.095 | column only |

Absolute altitudes, Layout A:

| item | start | grow | leave and color | exit | gap |
|---|---|---|---|---|---|
| lead-in and card | 0.020 to 0.044 (card in) | | | | |
| shoe, b = 0.075 | connector 0.075, name 0.081 | 0.085 to 0.107 | 0.107 to 0.151 | 0.151 to 0.165 | 0.165 to 0.170 |
| bottle, b = 0.170 | connector 0.170, name 0.176 | 0.180 to 0.202 | 0.202 to 0.246 | 0.246 to 0.260 | 0.260 to 0.265 |
| ring, b = 0.265 | connector 0.265, name 0.271 | 0.275 to 0.297 | 0.297 to 0.341 | 0.341 to 0.355 | 0.355 to 0.360 |
| card out | 0.352 to 0.364 | | | | |

The last exit ends at 0.355 and the card is gone by 0.364, before `mess` begins at 0.37. No later window changes. The camera must not pump in the 0.005 gaps, so its close hold should be driven by a single product-zone presence, about 0.07 to 0.36 with soft ends, instead of per-product growth (see section 7).

Proposed dwells (the shaft's soft holds, `engine.ts` lines 62 to 64 and 185 to 189): replace `0.14` and `0.255` in `MID_DWELLS` with, per product, the attach seam (`b + 0.032`: still attached, about to leave) and a color-mid-leave hold (`b + 0.060`), plus one at the lead-in. That is 0.050, then 0.107, 0.135, 0.202, 0.230, 0.297, 0.325. Keep 0.42, 0.49, 0.585, 0.63, 0.71 unchanged. Each hold's reach is `REVEAL_BAND = 0.03`, which is wider than the 0.028 spacing within a block, so each block becomes one long slow region. That is intended, and it needs a feel check.

### 6c. Alternatives, and the collision each one causes

- Layout B (needs Tobi): give each product 0.13 so the cycle breathes. The products then run 0.075 to 0.465, and `mess` (0.37) through `work` (0.685) and `screenOut` (0.8) would have to shift later or be squeezed. Squeezing `mess`, `swallow`, the wall and `work` is the cost, the same problem `product-cycle.md` Recommendation A had. Mess begins at 0.37 and would collide with the ring's block (0.335 to 0.465), so this layout cannot be adopted without moving later beats.
- Layout C: keep the shoe on its live windows (0.07 to 0.37) and put the bottle and ring after it. They would land on `mess`, `swallow` and `clean` (0.37 to 0.51). Not possible without moving the spreadsheet, the swallow and the orders screen. Rejected.

This is a decision Tobi still owes (section 10, item 1). Layout A is recommended because it is the only one that fits without moving any later beat.

### 6d. Making a shorter block still feel like a long scroll

Altitude width is not scroll length. Rough numbers from the code: one 100px wheel notch is an impulse of `100 * 0.00042 = 0.042`, times `GAIN = 4.4` gives velocity about 0.185, and friction 5.2 per second (`engine.ts` lines 52 to 54) gives travel of about 0.036 altitude per notch in open shaft. So a 0.095 block is about 2.7 notches in open shaft before dwells, versus about 8 for the shoe's whole 0.30 today. Dwells (`REVEAL_DWELL = 4.2`) slow the shaft further inside each band. These are estimates and are not measured. Before choosing final windows: measure notches per block on a trackpad and a wheel, and if a block still passes too fast, raise `REVEAL_DWELL` or lower the gain for this zone before touching any later beat.

### 6e. Other markers that the new layout touches

`RUNGS` product at 0.255 (`altitude.ts` line 101) lands in the bottle block. `ALT.product = 0.3` with band 0.06 (line 35, 47) and `PRODUCT_REVEAL` (`engines.ts` line 62) are stale markers. `ALT.ichorGate = 0.42` and `ALT.interface = 0.5` are not touched by Layout A. None of this is changed by this plan. It is listed so it is not forgotten (decision 11).

## 7. Shader and drive: how each beat is driven

### 7a. The recommended approach (one approach)

One scalar per product, `out` (0 to 1), that moves the product away from the vein, shrinks the blend, and walks the color, together. Plus the existing grow `gp` for the product emerging.

Pure function, new, no GL: `cycleAt(a)` returns `{ product: 0|1|2|-1, grow, out, exit, copy... }` from the table in 6b. It replaces `shoe` in `midAt` for the product beats and is the single source for drive, Director and the card, the same way `midAt` is today.

What changes per frame, in `driveForms` (IchorSurface.tsx lines 74 to 83) and `drive.ts` (lines 84 to 99):

- Selection. `forms` becomes one-hot by `cycleAt.product` (`[1,0,0]`, `[0,1,0]`, `[0,0,1]`). Between products `gp` is 0, so `on = 0` (line 78) and nothing is drawn. No crossfade, because a crossfade averages two distance fields and warps one product into the other, and because each product should come out of the vein fresh. This replaces the lock at drive.ts lines 84 to 87.
- Grow. `gp = ease(grow)` as today, from the axis, joined, smooth union radius 0.22 (same as line 831). That is the "comes out of the vein" beat: it grows through its liquid neck.
- Offset. Center becomes `x = (0.95 + dx[p] * s) * gp`, `z = (0.45 + dz[p] * s) * gp`, with `s = smooth(0, 1, out)`. `dx` and `dz` are per product so the form clears the column: the column radius is 0.45, so the form's nearest surface needs to be past about 0.65. Estimated centers at `out = 1`: shoe about x = 1.7 (matches the 0.75 push the `6b96447` branch already uses), bottle and ring about x = 1.1 to 1.25 (their half extents are about 0.45 to 0.5 world). All are estimates to be verified in stills, not measured.
- Blend radius `k`, new uniform `uFormJoin`. Held at 0.22 through the grow and the first part of `out`, so the product visibly stays attached by a liquid neck while it is pulled away: with a smooth union the neck bridges a gap smaller than about `k`, so as the offset grows the neck stretches and thins. Then `k` falls to 0 as `out` goes from about 0.35 to about 0.6, so the neck lets go and the form stands free. This is the "comes out of the vein" read: it is pulled out, not faded in at a distance.
- Hard min at the end. `smin` divides by `k` (line 308: `(b - a) / k`), so `k = 0` is a divide by zero. Use a branch, as `6b96447` does: `d = uFormJoin > 0.001 ? smin(d, fp, uFormJoin) : min(d, fp)`. The early-out at line 743 must follow `k`: `if (bound * S > uFormJoin + 0.06) return bound * S;`, because the comment above it says a cheap bound smaller than the blend radius draws a seam along the bounding sphere.
- Color and the mask, new uniform `uFormMask`. `isF` (line 1008) is `smoothstep(0.05, 0.0, fForms(p))`. Make the mask `max(0.05, 0.6 * uFormJoin)` on the climb, so the tint also covers the neck while `k` is still wide, and the walk can start before the neck lets go without leaving a gold fillet. The summit keeps 0.05 when no climb product is on. Couple the walk start to `k` so the tint does not stain the column: start the walk after `k` has dropped below about 0.15 (about `out = 0.15`). The tint is applied with the existing recolor law at lines 1147 to 1153 (`hue * (0.18 + 1.9 * lum)` plus the highlight term).
- Color walk per product: `walk(out) = smooth(0.15, 0.55, out) + smooth(0.55, 1.0, out)`, giving stops 0, 1, 2 across `out`. Stop 0 is plain gold (tint weight 0). The palette per product is a three-entry table (stop 0 gold, stops 1 and 2 per product), replacing the single `LEATHER` table and `leatherTint` (`middle.ts` lines 36 to 40 and 124 to 135). For the shoe the table is the existing gold, brown, black. Because `mid.leather` is eased (line 108, rate 2.6 per second), reset it to 0 whenever `gp` is at 0, so the next product does not start with the last product's color unwinding.
- Column swell. `drive.ts` lines 73 to 79 bulge the column at `camera.y + 0.3` by `formOn * 0.3` while a form is out. Fade this swell with `(1 - smooth(0, 0.6, out))` so no collar is left on the column after the product has left it.
- Exit. Continue the same outward drift while `gp` falls from 1 to 0 over the exit window. It is the least new concept (the product keeps going the way it was already going). The alternatives from `product-cycle.md` are reabsorb (reverse back into the vein) and release the y-lock so the crane carries it away; both stay available as decision 10.
- Camera. The form's y is `camera.y + 0.3`, so it is crane-locked; "moves out" is lateral and depth only. A shoe centered near x = 1.7 with half length about 0.88 can reach x = 2.6, which is past the right edge of a 16:9 frame at the close camera (roughly 1.4 to 2.1 half width at the form's depth, from fov 42 and `ascentZ` at `Director.tsx` lines 240 to 248). So the Director should lean the crane right by a small amount while a product is out, the way it already does for the screen (`targetX = ... + ms.screen * 0.55`, line 253), and the look target should follow (line 273). The Director holds close for the whole product zone (line 237 `reveal`): drive `reveal` from the product-zone presence, not from each product's `gp`, so the camera does not pump in the gaps. Neck, terrain, radar and MiniScan are untouched.

### 7b. Why this approach and not the others

- Compared with the `6b96447` approach (join `0.08 * (1 - det)` then a hard min, `MID.detach [0.22, 0.255]`, center pushed by `0.75 * det`, `uFormMask`): same uniforms and same hard-min branch, which this plan reuses. The differences are the start value (0.22, so there is a real stretching neck, not a 0.08 tight join), the span (the detach is spread across the leave-and-color window, about 0.044 wide, not 0.035), the color walk starting inside the leave instead of after it, and it being one-hot for three products instead of the live shoe only.
- Option, a pure tint with no offset: rejected. This is what 5173 does. It reads as color-only while blended.
- Option, a separate render pass for the product (own raymarch, depth composite): cleanest separation, but a new pass, a depth composite and a new cost on a body that already renders at high resolution. Not worth it for one pushed form. Only reconsider if stills show the hard min popping.
- Option, keep a small smooth floor (k = 0.001) instead of a branch: cheaper to write, but it keeps a faint bridge and still divides by a tiny number. The branch is simpler and exact.
- Tradeoffs of the recommendation: the neck needs the offset and `k` to move together, so the product must be pulled out faster than `k` shrinks, or the neck turns into a visible bar between two bodies. Large `k` near a pushed form also costs a little more per pixel near the join. The tint mask over the neck can stain the column if the walk starts too early, which is why the walk is coupled to `k`. Black against the dark background loses its silhouette (it was the risk named in `product-separation.md`), so the highlight term in the recolor law may need strengthening for the detached case only.

## 8. Color change for bottle and ring (needs Tobi)

Today only the shoe has a color walk. The tint law (`recol`, lines 1147 to 1153) is a lacquer or leather read for any hue, so any palette is technically possible. The shoe's palette is leather; no palette exists for the bottle or ring, and none is invented as fact here. Options:

- Option A, RECOMMENDED for planning, needs Tobi: each product gets its own three-stop walk using colors that already exist in the repo. Shoe: gold, brown, black (existing). Bottle: gold, then cobalt, then emerald. Ring: gold, then crimson, then a cool platinum white. Cobalt, emerald and crimson are the wall's brand colors (`BRANDS`, `middle.ts` lines 43 to 47), reusing known values. The cost: the wall beat later says "the brand is not gold", and using the same three colors earlier on the bottle and ring takes some of that payoff away. The platinum white is a draft value, not an existing token.
- Option B: all three products walk gold, brown, black. One law, one palette, no new colors. A black ring and a black bottle may read as flat silhouettes against the dark background.
- Option C: only the shoe changes color, bottle and ring move out and keep gold. This is the smallest change, but it does not do what he asked ("this should be for all products").
- Option D: a metal change, not a hue change, for the ring only: gold to platinum using the existing temperature ramp (`gold(t)`, line 303, `uPlat` to `uAmber` to `uHot`). Honest to a ring, and no new hue.

## 9. How this relates to the existing plans and to `6b96447`

- `product-cycle.md` (`plan-product-cycle`, `ecf148b`): agrees with the five-beat shape per product (attach, detach, out, change, exit), the one-hot selection, the need for a hard-min branch and the early-out following `k`, the reading that the form is crane-locked and leaves by offset, and the dead `productWeights`. This plan replaces its layout: it kept the shoe on 0.07 to 0.37 and added bottle and ring after 0.37 (squeezing the later climb by about 30 percent, Recommendation A). This plan instead splits the shoe's span three ways and moves nothing later. It also replaces its "bottle and ring stay gold".
- `product-restoration.md` (`plan-product-restoration`, `d3f1db4`): agrees with no color buttons, no selection, and that leather must read on the joined part. This plan replaces "hold bottle and ring off" and "do not bring the description back to the left menu": Tobi's new ask overrides both for this plan.
- `product-separation.md` (`plan-product-separation`, `d85aea0`): agrees with beat one attached, beat two detached, and tint reading in both. This plan replaces its shoe-only scope, its stated windows 0.285, 0.33 and 0.375 (not safe, section 6a), and its tight 0.22 join plan with a stretching neck and a longer, concurrent leave and color window.
- `scroll-arc.md` (`plan-scroll-arc`, `a97b442`): agrees with the constraints and the morph voice. This plan replaces its "move the shoe description off the left card". The rest of its arc is untouched.
- `wip-morph-reveal-texts` (`a4bea86`, not run on 5173): its first pair, `The same material does not stay a column.` and `Next it becomes a product.`, etches at 0.022 to 0.046 and gives way at 0.056 to 0.080, left of the body, with a dwell at 0.045. That is the same slot and the same side as this plan's lead-in (decision 9).
- `wip-product-desc-off-left` (`6b96447`, on GitHub, not run on 5173): it does a two-beat on the live shoe only. Join `0.08 * (1 - det)` then a hard min, `MID.detach [0.22, 0.255]`, the form pushed off the column, the first dwell moved from 0.14 to 0.22, the dark card and color buttons removed, and the placeholder text moved to the right. It does not match what Tobi just asked: (a) 5173 does not run it, so he cannot see it; (b) it removed the left card instead of changing the placeholders and adding the `Ichor can be products` / `like....` / `a shoe` sequence; (c) bottle and ring are still locked off; (d) the color walk is the existing auto walk at 0.2 to 0.31 and the detach is a 0.035 window, not clearly "keeps moving out and changes color" for every product. It is not treated as the solution. Its uniforms (`uFormJoin`, `uFormMask`) and its hard-min branch are reusable.

## 10. Decisions Tobi still owes

1. Layout. Layout A (all three products inside 0.075 to 0.36, no later beat moves), or Layout B (more room per product, later beats move or squeeze), or something else. Layout C is rejected. This is the main one.
2. Color change for the bottle and ring: Option A, B, C or D in section 8, and the actual colors.
3. Exact casing of the lead-in: `Ichor can be products` (draft) or `ichor can be products` as typed.
4. Whether `like....` is literally those four dots, and whether it repeats before every product or appears once.
5. Whether the lead-in `Ichor can be products` stays on the card as a header through all three products (draft) or appears once and goes.
6. Whether the left card's dark chrome stays (draft: yes), and whether to add the optional passive color readout.
7. Whether 5173 should later run a new branch. This plan does not switch the running app, does not touch Vite or Ariadne, and does not touch the Mac checkout at `0faeea0`.
8. Whether the first dwell may move: this plan replaces `0.14` and `0.255` with the per-product dwells in 6b.
9. Whether the morph pair `The same material does not stay a column. / Next it becomes a product.` (`a4bea86`) still appears, or whether the new left sequence replaces that moment. The draft recommendation is that the new sequence replaces it, because both sit on the left in the same altitude range and say nearly the same thing. If both stay, the lead-in has to start after 0.080 and the blocks shrink to about 0.09.
10. Exit style for each product: keep drifting out while shrinking (draft), reabsorb into the vein, or release the camera lock and let the crane carry it away.
11. The ladder: whether the `product` rung (0.255) moves, and whether `A SHOE THAT CHANGES COLOR` changes (draft: `PRODUCTS THAT CHANGE COLOR`).
12. Whether the Director may lean the crane right while a product is out so a far offset stays in frame.
13. Whether scroll gain or the dwell strength may change for the product zone so a 0.095 block still takes enough scrolling (section 6d).
14. Whether the dead `PRODUCT_FORMS`, `productWeights` and `ALT.product` markers are deleted or kept.
15. Whether the work builds on `6b96447` (reuse its uniforms) or starts fresh from `0faeea0`.

## 11. Implementation order (plan only, nothing started)

1. Measure, no repo code: notches per 0.095 block on trackpad and wheel; the shoe, bottle and ring half extents and the column clearance at the close camera; the frame half width at the form's depth in 16:9 and in portrait.
2. Pure `cycleAt(a)` module with the window table in 6b and unit tests: one-hot, monotone, reversible, gaps have zero weight, nothing after 0.37 changes.
3. Wire `drive.ts` lines 84 to 99 from it: one-hot forms, `productGrow`, per-product palette, reset `mid.leather` at zero growth, fade the column swell.
4. Add `uFormJoin` and `uFormMask`, the offset in `driveForms`, the branch at line 831, the early-out at line 743, the mask at line 1008.
5. Director: product-zone `reveal`, optional crane lean (`Director.tsx` lines 237 to 253).
6. Left card: reorder to lead-in, connector, product; strings for the three products; feed `revealPresence.v`; remove the Color label, the buttons and `mid.pick` writes.
7. Dwells and the ladder rung and note, only after Tobi picks the layout.
8. Stills at every block boundary of all three products, both scroll directions, brown or black and platinum detached, before anything is merged or pushed to a deploy. No merge and no deploy as part of this plan.

Files that would change: `src/experience/surface/drive.ts`, `middle.ts`, `IchorSurface.tsx`, `reveals.ts` (replace or retire), `src/experience/core/altitude.ts`, `src/experience/core/strings.ts`, `src/experience/gl/Director.tsx`, `src/experience/ui/Middle.tsx`, `src/experience/ui/AltitudeLadder.tsx` only if the rung moves. Not touched: radar, the neck, terrain, MiniScan, the orders screen beats, the wall, the spreadsheet beat.
