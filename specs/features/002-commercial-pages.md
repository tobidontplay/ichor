---
id: feat-002
title: "Services and pricing"
status: Done
stage: implemented
target_stage: verified
final_result: "Visitors can open commercial pages that are not the WebGL rite."
acceptance:
  - "src/routes/services.tsx is /services."
  - "src/routes/pricing.tsx is /pricing."
  - "These routes do not import the canvas."
validation:
  tests: unknown
  manual: unknown
  user_opinion: unknown
  verified_by: null
---

# Feature Spec: Services and pricing
- Status: Done
- Owner: Ichor
- Linked ADRs: none yet
- Linked AI Log Entries: [docs/ai-log/entries/0001-2026-09-25-fleet-onboarding.md](../../docs/ai-log/entries/0001-2026-09-25-fleet-onboarding.md)
## 1. Objective
Visitors can open commercial pages that are not the WebGL rite.
## 2. Requirements
### Functional
- src/routes/services.tsx is /services.
- src/routes/pricing.tsx is /pricing.
- These routes do not import the canvas.
### Non-Functional
- They must stay free of the WebGL module so SSR keeps working.
## 3. Technical Plan
- Affected Files: src/routes/services.tsx, src/routes/pricing.tsx, src/components/site/CommercialShell.tsx
- Data Model Changes: None.
- API Changes: None.
- Steps:
  1. Keep commercial UI in file routes.
  2. Do not static-import GoldenRite.
## 4. Verification Plan
Manual: load /services and /pricing with JavaScript disabled enough to see the SSR shell, then with it enabled. Not run in this pass.
## 5. Content Angle
Hook: the demo is a canvas, the price list is a normal page.
## 6. Open Questions
- Copy on those pages was not audited line by line in this pass.
