# Scroll overlap audit

## What owns each surface

| Surface | Primary owner | Controller rule |
| --- | --- | --- |
| Left rail | `rail` | Visible only before engine introduction/interior and summit. Hidden or non-interactive when its owner is not active. |
| Product copy | `product-copy` | Driven by the product beat in `Middle.tsx`. It stays in the reading column. |
| Project/interface copy | `interface`, `project-copy` | The interface is gated by the `interface` band and has a quiet handoff before engine introduction. The legacy spreadsheet is disabled. |
| Engine explanation | `engine-intro` | Uses the exclusive `engine-intro` band and is placed in the reading column, to the right of the rail gutter. |
| Engine interior | `engine-interior` | Uses the exclusive `engine-interior` band. It is hidden until the interior owns the frame. |
| HUD | `hud` | Telemetry is tagged for inspection; it is not treated as an independent narrative surface during the ascent handoffs. |
| Summit | `summit-copy` | Preserved as approved. No summit or commissioning changes were made in this pass. |

## Local visibility math found

| File | Element | Previous local rule | Current ownership |
| --- | --- | --- | --- |
| `src/experience/ui/Middle.tsx` | Interface screen | `m.screen` plus local fade/altitude checks | `interface` band visibility plus a dead gap before engine introduction |
| `src/experience/ui/EngineThreshold.tsx` | Engine intro | Distance to engine plus plunge fade | `engine-intro` band; hidden when an interior is locked |
| `src/experience/EngineInterior.tsx` | Engine interior layer | Plunge alone | `engine-interior` band multiplied with plunge |
| `src/experience/ui/AltitudeLadder.tsx` | Left rail | Phase/plunge/altitude checks | Explicitly hidden for engine-intro, engine-interior, and summit ownership |
| `src/experience/debug/overlap.ts` | Debug traversal | — | Forward and reverse 1% traversal, effective ancestor visibility, primary-surface intersections |

## Important limitation

The in-page checker ran successfully on the authoritative fresh preview and printed zero failures. The Playwright Chromium binary available in this environment aborts with SIGABRT before opening a page, so the three requested Playwright viewport runs could not be executed here. No deployment is called complete on the basis of that unavailable runner.
