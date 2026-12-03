# Ichor showcase scroll-arc plan

Status: plan only. No code in this branch. All new on-screen copy in this file is draft until Tobi approves it.

Base: local tip `0faeea0a2164fdbd8af2a833dffff0baf4ca3854` (`0faeea0`) on `rite-v2-unified-surface`.
Branch: `plan-scroll-arc`. File: `docs/plans/scroll-arc.md`.

## The arc

Open by telling the visitor Apotheosis Labs is a creative digital agency. Then use the showcase's visual moments as proof points, with text revealed on scroll. End with the visitor wanting to contract Apotheosis Labs for a build.

Morphing is the story: the same material becomes a product, takes a mess in, and pours an interface that is still joined to the body. The visitor can later try product, interface, and terrain at the summit. This plan does not invent a product name, price, or materials. Existing placeholder product copy stays placeholder.

## Constraints

- The reserved word Forge must not appear in UI, copy, or labels. This plan does not rewrite the current words that still use it. Those words are listed below and are not cleared here.
- No offering language in any proposed on-screen copy.
- No em dashes.
- Showcase-first tone.
- Light blue description text on screen near each product moment, not in the left menu.
- Descriptions reveal on scroll, matching the other on-screen instrument descriptions.
- No user selection UI for products or colors. The summit switches are a known tension, called out below; this plan does not strip them.

## How descriptions should appear

Each description should use the existing instrument light blue style already used by the quiet-after line and the wall tag in `src/experience/ui/Middle.tsx`:

- class `text-instrument`
- font `TYPE.family` (JetBrains Mono, from `src/experience/core/tokens.ts`)
- size `TYPE.hudPx` (9px)
- tracking `TYPE.trackingEm` (0.28em)

Appearance is altitude-driven, the way the quiet-after line (`STRINGS.middle.after`, opacity follows `m.after`) and the wall tag do, not inside the left menu. The left menu that stays is the altitude ladder in `src/experience/ui/AltitudeLadder.tsx`. The dark product page card in `Middle.tsx` is not that menu, and this plan moves its description out of that card.

## Beats, in visit order

Do not invent altitudes other than the ones already on this tip, listed with each beat.

### 1. Clock, before scroll: Void

Existing on-screen text (`src/experience/core/strings.ts` at `0faeea0`):

- `STRINGS.voidPrompt` = `SCROLL TO GATHER`

Visual: dark, a beating thread.

Emotional beat: a first invitation to gather, before any scroll story is told.

A second void line is not required. An optional draft light blue line may be considered later, but only if it is clearly marked draft and approved. This plan does not add one.

### 2. Coalescence

Existing intro etch, keep, and do not add a third pair (`STRINGS.intro`):

- `Apotheosis Labs is a creative digital agency.`
- `Ichor is the liquid gold it uses to shape products and interfaces.`

Also existing, and not expanded as new copy in this plan:

- `STRINGS.wordmark` = `APOTHEOSIS`
- `STRINGS.systemLines`: `APX KERNEL 9.4.1`, `INPUT INTK`, `TELEMETRY LINK`, `ICHOR FLOW STABLE`, `ASCENT CHANNEL OPEN`

Visual: the thread gathers mass, the name and system lines etch, the column condenses.

Emotional beat: the visitor is told who this is, and what Ichor is, before any choice or product.

### 3. Choice

Existing on-screen text, keep:

- FOUNDER / `I COMMISSION ENVIRONMENTS`
- ENGINEER / `I BUILD WITH THE FRAMEWORK`
- `SCROLL TO ASCEND`
- `MOVE TOWARD THE ONE THAT IS YOU`

The engineer label and note must stay. The founder note is existing and commercial; this plan flags it and does not rewrite it, and does not treat a rewrite as done.

Visual: two lenses bud from the column.

Emotional beat: the visitor leans toward a path, then ascends. This is not product or color selection. Draft light blue, if any is later added, must not replace those labels. This plan does not add a draft pair here.

### 4. Ascent, the vein, and the ladder

Visual: one continuous gold column (the vein). The altitude ladder sits on the left, rendered by `AltitudeLadder.tsx`. Labels come from `STRINGS.ladder`, `STRINGS.rungs`, and `STRINGS.ladderNotes`.

Current ladder, top to bottom, as shown on this tip (the approach rung at 0.98 is filtered off because the ladder only includes mid rungs with altitude below 0.9):

- THE FORGE / SUMMIT PLAYGROUND
- IT WORKS / A SCREEN THAT WORKS
- THE WALL / IT ADAPTS
- THE SCREEN / A MESS MADE CLEAN
- PRODUCT / A SHOE THAT CHANGES COLOR
- BEDROCK / INITIALISATION

A separate SUMMIT spur appears above the line when altitude is above about 0.965. A live percent readout sits under the rungs.

The top rung still says THE FORGE. The approach rung string (`STRINGS.rungs.approach`) also still says THE FORGE, even though that rung is filtered off the visible ladder. Both are flagged. A ladder layout fix is a separate slice (`wip-ladder-layout`) and must not rewrite wall words.

Draft light blue near the vein, not in the ladder (draft, not approved):

- `The same material climbs as one body.`

Emotional beat: the body of the climb is one material, still a column, before it becomes a product.

### 5. Shoe product

Windows on this tip, from `src/experience/surface/middle.ts`: `MID.shoe` [0.07, 0.19], `MID.color` [0.2, 0.31], `MID.shoeOut` [0.33, 0.37]. Dwells include 0.14 and 0.255.

Morph-reveal direction (already given; use this, do not rewrite). These two lines are not in `strings.ts` at `0faeea0`. They are draft until approved, and belong to the morph-reveal plan:

- `The same material does not stay a column.`
- `Next it becomes a product.`

Relocate the existing placeholder product copy from the left product card into light blue instrument text near the shoe, revealed on scroll, not in the left menu and not in a dark product card:

- `PRODUCT PAGE` (`STRINGS.middle.product.tag`)
- `Dress shoe` (`STRINGS.middle.product.name`)
- `Placeholder product. Copy to come.` (`STRINGS.middle.product.line`)

Keep that copy as placeholder. Do not invent a name, price, or materials. `STRINGS.middle.product.price` is already empty.

Remove the Color / Gold / Brown / Black selector (`colorLabel` and `colors` in the product card, which currently set `mid.pick`). The auto leather walk in `middle.ts` may remain as a visual, not a picker.

Emotional beat: proof that the material becomes a product.

### 6. Bottle and ring (held)

The bottle and ring forms are still defined in code (`fBottle`, `fGemRing`, `PRODUCT_FORMS` [0.285, 0.33, 0.375] in `src/experience/core/altitude.ts`, and `productWeights` in `src/experience/surface/reveals.ts`), but `src/experience/surface/drive.ts` locks the climb to the shoe only (`s.forms[1] = 0`, `s.forms[2] = 0`) since commit `6f4cb61`.

Those old windows overlap the current color walk [0.2, 0.31], shoe-out [0.33, 0.37], and mess [0.37, 0.41]. This plan does not restore bottle or ring at those windows. Do not invent names for them. Hold until Tobi picks windows that do not erase the color walk, shoe-out, or orders pour.

### 7. Orders pour / interface

Windows on this tip: `MID.mess` [0.37, 0.41], swallow [0.435, 0.485], then clean and screen. On the swallow draft (`rite-v2-swallow-clean`), the swallow window was moved (take-in around 0.425; that branch currently uses [0.425, 0.458]). Screen eases back at `MID.screenOut` [0.80, 0.86].

Morph-reveal direction (draft, not in `strings.ts` at `0faeea0`; do not rewrite):

- `Ichor can take this in.`
- `What comes out is an interface, still joined to the body.`

Keep the existing tag `WHAT MOST TEAMS START WITH` (`STRINGS.middle.mess.tag`). Keep the existing placeholder file name `Example spreadsheet (placeholder)`. Do not claim a spreadsheet was fixed.

Unapproved swallow copy, including `From sheet` (`STRINGS.middle.screen.fromSheet` on the swallow draft, not present on `0faeea0`), must be flagged and is not treated as approved.

Visual: a messy sheet is swallowed, and a clean orders screen is poured from the column, still joined to the body. This is the interface product on the climb (the panel / screen slab, `forms[3]` / `panelGrow = m.screen`). It is not missing.

Emotional beat: the same material can take a mess in and become an interface, still one body.

### 8. Wall, quiet after, and work

Keep the existing wall strings exactly. Do not rewrite them:

- `THE WALL`
- `Brand rule: the primary color is not gold.`
- `And 14 rows of orders, with room for 6.`
- `Adapted. The brand color holds, and every order still fits.`
- `Try another brand color`
- `14 rows. Room for 6.`
- brands `Cobalt`, `Emerald`, `Crimson`

Visual: the brand rule lands, 14 rows arrive with room for 6, and the screen adapts.

Quiet after, already existing (`STRINGS.middle.after`), keep:

- `It adapted. Now what can it do?`

(The current DOM shows this line uppercased.)

Work: the screen works (numbers, form, chart). Existing screen copy in `STRINGS.middle.screen` stays; this plan does not expand it as new story copy.

Emotional beat: the interface can take a hard rule and still work.

The wall still has a brand-color nudge (selection UI). This plan keeps those existing strings exactly and does not strip that nudge.

### 9. Summit switches

Morph-reveal direction: one pair before the Product / Interface / Terrain switches, not five pairs unless later clearly required. These lines are not in `strings.ts` at `0faeea0`. They are draft until approved. Do not use the word preset. Do not name Scan. Do not use the reserved word Forge.

- `You can try the material here.`
- `The same Ichor can be a product, an interface, or a place.`

Terrain is summit-only (`fTerrain` when the TERRAIN switch is on). It is not a climb product. Draft light blue near terrain only as description, not as a menu item (draft, not approved):

- `The same material can be a place.`

Current `ForgePanel` (`src/experience/ui/ForgePanel.tsx`) still shows:

- `THE FORGE / PRESET`
- PRODUCT, INTERFACE, TERRAIN
- `SCAN / DEPTH`
- `WHAT WOULD YOU BUILD WITH THIS?`
- `FORGE MY BRIEF`

This plan does not clear those words and does not implement the summit replacement.

Tension, flagged, not resolved in this plan: Tobi also asked for no user selection UI, but the current summit switches are selection. Do not strip them in this plan's implementation. The morph-reveal pair is meant to etch before those three switches.

Emotional beat: the visitor can try the same material as a product, an interface, or a place, and should leave wanting to contract Apotheosis Labs for a build.

### 10. Close

Current close and brief copy still on this tip (not rewritten by this plan):

- CTA: `BOOK A BUILD`, `LICENSE ICHOR`, `CONTACT`
- Brief still asks `WHO IS MAKING THE OFFERING?` and submits `FORGE MY BRIEF`
- Afterimage still says `THE OFFERING WAS TAKEN`

Plan a close that makes the visitor want to contract Apotheosis Labs for a build, without offering language and without the reserved word Forge. Draft, marked draft, for example a light blue line near the close:

- `Apotheosis Labs builds this kind of work.`

Do not present the existing CTA, brief, or afterimage as already rewritten. Do not implement the close rewrite in this file or on this branch.

Emotional beat: the visitor wants to contract Apotheosis Labs for a build.

## Current on-screen words this plan does not clear

This plan does not pretend these are gone. They still violate the constraints, or they are commercial copy this plan only flags. They remain until a later, approved rewrite.

Reserved word Forge, still on screen or in visitor-facing chrome at `0faeea0`:

- Ladder top rung: `THE FORGE` / `SUMMIT PLAYGROUND`
- Approach rung string: `THE FORGE` (`STRINGS.rungs.approach`; filtered off the visible ladder, but the string remains)
- Channel line: `THE FORGE IN RANGE` (`STRINGS.channel.forgeInRange`, used in `Instrument.tsx`)
- Summit panel heading: `THE FORGE / PRESET` (`ForgePanel.tsx`)
- Summit button: `FORGE MY BRIEF` (`ForgePanel.tsx`, also `STRINGS.brief.submit`)
- Brief terminal heading, hardcoded in `BriefTerminal.tsx`: `APX GOLDEN BRIEF / THE FORGE`
- Document meta description in `STRINGS.meta.description`: "forge your brief at the summit"
- Act title `FORGE` in `src/experience/core/altitude.ts` (`ACTS` id `forge`)

Offering or commercial language still on screen at `0faeea0`:

- HUD phase name: `OFFERING`
- Brief question: `WHO IS MAKING THE OFFERING?`
- Brief terminal readout, hardcoded: `OFFERING WEIGHT`
- Afterimage: `THE OFFERING WAS TAKEN`
- CTA: `BOOK A BUILD`, `LICENSE ICHOR` (and the existing `CONTACT` sits with them)
- Choice founder note: `I COMMISSION ENVIRONMENTS` (existing and commercial; flagged, not rewritten here)

Other current words that sit in tension with the constraints and are also not cleared here:

- Summit `PRESET` and `SCAN / DEPTH`
- Summit question `WHAT WOULD YOU BUILD WITH THIS?`
- Afterimage coda: `You have not filled out a form. You have fed a singularity.`
- Unapproved swallow copy `From sheet` on the swallow draft (not on `0faeea0`)

The Color / Gold / Brown / Black selector is current on this tip. Removing it, and relocating the shoe description, is decided work for `wip-product-desc-off-left`, not for this plan branch.

## Folding this plan alongside other work

This scroll-arc plan sits beside, and does not replace:

- Morph-reveal texts, recorded in `docs/plans/morph-reveal-texts.md` on `plan-morph-reveal-texts`. Implementation is in progress on `wip-morph-reveal-texts` off the swallow branch, not on this plan branch.
- Menu relocation of the product description and color selector, decided on `wip-product-desc-off-left`: keep the altitude ladder, strip description and color UI from the left product card, move that copy into light blue scroll-reveal text near the shoe.
- Product restoration (bottle, ring, color-variant visibility, vein-join fix), planned in `docs/plans/product-restoration.md` on `plan-product-restoration`. Bottle and ring stay held until Tobi picks windows. Interface and terrain are not missing climb products in the sense of the dropped cycle.
- The nine slices: `wip-morph-reveal-texts`, `wip-text-readability`, `wip-choice-lens-timing`, `wip-summit-neck-look`, `wip-shoe-sole-underside`, `wip-ladder-layout`, `wip-unit-tests`, `wip-framerate`, and the production build (which made no branch). Radar remains excluded.

Combining branches will likely conflict on `Middle.tsx`, `strings.ts`, `AltitudeLadder.tsx`, and `IchorSurface.tsx`.

## Implementation scope of this document

This file is the plan only. It does not implement the close rewrite, the summit panel replacement, bottle and ring restoration, or a ladder-label rewrite. Copy stays draft until Tobi approves it.
