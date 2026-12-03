# Entry 0011 - Engine collection and track plan

- Date: 2026-12-03
- Agent: Codex
- Model: GPT-5
- Session Goal: Inventory the Apotheosis Engine repository and plan its integration into Ichor with founder and engineer tracks.

## Findings

The source repository contains four engines: Prism, Mercury, Radar, and Vault. The current Ichor checkout only defines Ichor and Radar, and both are marked off-path. Radar is mounted in a lazy registry but cannot be reached by normal scrolling. Mercury exists in Ichor as material code but has no interior mount. Prism and Vault are absent from Ichor.

## Plan

The complete plan is recorded in `specs/features/010-engine-collection-and-track-plan.md`. It establishes one canonical order, plain-language founder copy, mechanism-oriented engineer copy, a left Engine Collection rail, and reversible entry and exit for every engine.

## Open implementation work

- Adapt Prism and Vault into the Ichor runtime.
- Normalize engine metadata and track copy.
- Remove the generic interface reveal from the story.
- Add reachability and reverse-transition tests.
- Verify the complete rite in a browser.
