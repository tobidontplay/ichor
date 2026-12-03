# Current Ichor UI — user point of view and critique

This describes the build currently on the `rite-v2-unified-surface` branch and served from the clean Ichor preview port. It is intentionally written from the visitor's point of view so the next visual plan can respond to the actual experience rather than the implementation vocabulary.

## What a visitor experiences now

### 1. Arrival

The visitor opens on a nearly black screen with a thin vertical gold vein. It pulses gently. A small instruction at the bottom says to scroll to gather.

As the visitor scrolls, dust gathers around the vein, the material thickens, and the word `APOTHEOSIS` forms. The screen then introduces two sentences:

- Apotheosis Labs is a creative digital agency.
- Ichor is the liquid gold it uses to shape products and interfaces.

The visitor is then offered a Founder or Engineer path. The choice determines some later wording, but it does not create a radically different route.

### 2. Product sequence

The gold vein becomes a product. The left-side copy is intended to reveal in three beats:

1. Ichor can be products
2. like…
3. a shoe / a bottle / a ring

The product leaves the vein and changes color as the visitor continues scrolling. The same pattern repeats for the bottle and ring.

The visitor is also surrounded by fixed HUD information and a left-side collection rail. The product copy is supposed to occupy a separate reading column, but the project copy and some of the other narrative blocks have historically shared the rail's space. This has caused visible overlap and is still a high-risk area for visual review.

### 3. Interface and project sequence

After the products, the material becomes an interface. The visitor sees a designed screen-like object emerge from the material, with a working-system metaphor: signals, next moves, charts, rows, and controls.

The intended story is:

- a rough starting point becomes clear;
- the material becomes a useful interface;
- the interface responds when the work changes;
- the system makes the next move visible.

In the current implementation, some spreadsheet and diagnostic project elements remain in the code for timeline compatibility even when hidden. The transition is therefore visually fragile: the product/project copy, interface surface, and engine collection can compete for attention if their altitude bands or opacity gates drift.

### 4. Engine collection

The active collection now contains Mercury, Radar, and Vault. Prism was removed from the active Ichor path.

The visitor sees the left rail labelled `ENGINE COLLECTION`, with the three engine names and matter labels. Approaching an engine brings up explanatory text and an entry action. The intended meanings are:

- **Mercury:** liquid material responds to pressure and changing constraints; useful for operations, logistics, and decision support.
- **Radar:** material opens in layers so hidden structure can be inspected; useful for spatial planning, infrastructure, and risk analysis.
- **Vault:** competing forces gather into a concentration field; useful for strategy, allocation, and prioritization.

Each engine can be entered and exited through the shaft. The engine interiors are distinct in code, but the visual language around their descriptions and entry still contains older technical vocabulary and shell conventions. The active scenes are also simpler than the authored versions in the separate Apotheosis Engine repository.

### 5. Summit and commissioning

At the summit, the current build presents a full-screen dark composition. The vein feeds a structured central plate with:

- a large `APOTHEOSIS LABS` wordmark;
- small commissioning-instrument labels;
- an explanatory line about digital experiences, interfaces, and systems;
- a starting price of `$15,000`;
- a commissioning action.

Selecting the action opens a commissioning state. A geometric shape rotates between four questions, one at a time:

1. What should exist?
2. Who is it for?
3. Who are we speaking with?
4. Where should we reply?

The brief is then delivered and, if configured, the visitor continues to Stripe checkout.

## What is failing against the brief

### The summit is not a climax

The entrance is simple, legible, and material-led: one vein gathers, becomes a word, and introduces the studio. The summit should feel like the maximum expression of that same intelligence. Instead, the current summit still reads as a UI layer placed over the experience:

- the central plate is a constructed SVG composition rather than a convincing material resolution;
- the vein does not feel like it has completed the journey;
- the wordmark feels placed inside the design instead of formed by the material;
- the engine traces do not feel like meaningful accumulated evidence;
- the composition does not yet have the visual authority expected from a $15,000+ commission;
- the commissioning state feels like a form with decoration around it, even though the form is now sequential.

The rotating shape is an interaction detail, not yet a memorable summit idea. It turns, but the visitor does not yet feel that their answers are changing a real system or shaping a real artefact.

### The visual language is inconsistent

The opening and product sequence use a restrained sentence-led rhythm: a lead statement, a pause, a simple continuation, and then the thing itself. Engine descriptions should use that same rhythm.

The current engine threshold still contains remnants of a different design system:

- technical status language;
- engine-entry terminology;
- collection metadata that reads like a dashboard;
- interior HUD treatments inherited from the engine repository;
- copy that explains capability instead of continuing the material story.

The visitor should not feel that the site has switched products when an engine begins.

### The sequence has competing owners

At different points, the left rail, product copy, project copy, interface object, engine threshold, and HUD can all claim the same visual territory. The visitor should always know which story owns the screen.

The desired ownership is:

| Sequence band | Sole owner |
| --- | --- |
| Arrival and explanation | Apotheosis / Ichor copy and the vein |
| Product reveal | Product form and three-beat product copy |
| Project/interface reveal | Interface object and project explanation |
| Engine introduction | One plain-language engine description |
| Engine interior | The engine scene itself |
| Summit | The resolved Apotheosis Labs artwork and commission |

The collection rail may index the experience, but it must never sit on top of the active story.

### The offer is not yet expressed with enough confidence

The visitor needs to understand, without decoding anything:

- Apotheosis Labs designs and builds digital experiences;
- Ichor is the studio's material language;
- the engines are examples of systems the studio can build;
- a commission starts at $15,000;
- the next step is a serious brief and then a clear Stripe handoff.

The current copy is closer than the old “begin a world” language, but the visual system still does not make the offer feel as valuable as the price.

## Requirements carried forward from the user's critique

- The summit must be the strongest visual moment, not merely the last screen.
- The summit must match the opening's material intelligence and typographic restraint.
- No generic form, dashboard, random shapes, or decorative UI should appear in the conclusion.
- The product sequence must remain intact: shoe, bottle, ring, gradual descriptions, separation from the vein, and color change.
- Product and project descriptions must never overlap the left collection rail.
- Interface and Mercury must occupy separate sequence bands.
- Engine explanations must come before engine interaction and use simple language.
- Engine explanations must inherit the opening/product text style rather than the old Apotheosis Engine shell.
- Prism must remain removed from the active Ichor path.
- Forward and reverse scrolling must work through every band.
- The commissioning interaction should visibly respond to each answer, not merely rotate a decorative shape.
- The public UI must communicate competent, premium digital craft before a visitor is asked to spend money.

## What is still not proven

- A fresh-browser visual review of the complete sequence at desktop and mobile sizes.
- A no-overlap review of every product and project copy block against the rail.
- A visual comparison of the active engine scenes against the authored Apotheosis Engine scenes.
- A summit review that passes the “would I trust this team with $15,000+?” test.
- Executed unit tests, because Bun is not installed in the current environment.
- Production Stripe, lead delivery, analytics, domain, and legal configuration.
