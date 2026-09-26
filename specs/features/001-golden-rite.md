---
id: feat-001
title: "Golden rite"
status: Done
stage: implemented
target_stage: verified
final_result: "One client-only canvas plays void, coalescence, the vein, product and interface morphs, the radar, and the Forge."
acceptance:
  - "GoldenRite is lazy-loaded from src/routes/index.tsx behind ClientOnly."
  - "Phase state lives in src/experience/rite.ts, not React state."
  - "Altitudes come from src/experience/engines.ts."
validation:
  tests: unknown
  manual: unknown
  user_opinion: unknown
  verified_by: null
---

# Feature Spec: Golden rite
- Status: Done
- Owner: Ichor
- Linked ADRs: docs/architecture/decisions/001-client-only-webgl.md
- Linked AI Log Entries: [docs/ai-log/entries/0001-2026-09-25-fleet-onboarding.md](../../docs/ai-log/entries/0001-2026-09-25-fleet-onboarding.md)
## 1. Objective
One client-only canvas plays void, coalescence, the vein, product and interface morphs, the radar, and the Forge.
## 2. Requirements
### Functional
- GoldenRite is lazy-loaded from src/routes/index.tsx behind ClientOnly.
- Phase state lives in src/experience/rite.ts, not React state.
- Altitudes come from src/experience/engines.ts.
### Non-Functional
- Gold is the only warm light. No em dashes in product copy, per CLAUDE.md.
## 3. Technical Plan
- Affected Files: src/experience/, src/routes/index.tsx
- Data Model Changes: In-memory rite store.
- API Changes: None.
- Steps:
  1. Gate the import.
  2. Drive phases from Director and the shaft stepper.
  3. Read altitudes from engines.ts.
## 4. Verification Plan
No test script. README names tsc, lint, build, and a manual pixel pass. Record any pass in docs/verification.md. This onboard did not run them.
## 5. Content Angle
Hook: the canvas pauses inside the radar, so the scroll integrator lives outside the canvas.
## 6. Open Questions
- Dev port is undocumented in vite.config.ts.
