# Entry 0011 - Engine collection and track plan

- Date: 2026-12-03
- Agent: Codex
- Model: GPT-5
- Session Goal: Inventory the Apotheosis Engine repository and plan its integration into Ichor with founder and engineer tracks.

## Findings

The source repository contains four engines: Prism, Mercury, Radar, and Vault. The current Ichor checkout only defines Ichor and Radar, and both are marked off-path. Radar is mounted in a lazy registry but cannot be reached by normal scrolling. Mercury exists in Ichor as material code but has no interior mount. Prism and Vault are absent from Ichor.

## Plan

The complete plan is recorded in `specs/features/010-engine-collection-and-track-plan.md`. It establishes one canonical order, plain-language founder copy, mechanism-oriented engineer copy, a left Engine Collection rail, and reversible entry and exit for every engine.

## Implementation status

The first implementation pass is now in progress: Prism and Vault have been added as real interactive R3F surfaces, Mercury and Radar are mounted through the same registry, the four entries are on the scroll path, the left rail is an Engine Collection index, and threshold copy follows the selected track.

Remaining:

- Remove the generic interface reveal from the story.
- Add deeper reachability and reverse-transition tests.
- Verify the complete rite in a browser.

Visual refinement in the same pass: the summit vein now traces into a pulsing `APOTHEOSIS LABS` SVG wordmark, and the engine shell uses distinct Prism, Mercury, Radar, and Vault atmospheres with persistent identity copy.
