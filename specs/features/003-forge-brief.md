---
id: feat-003
title: "Forge brief"
status: Done
stage: implemented
target_stage: verified
final_result: "The Forge can submit a brief to VITE_LEAD_ENDPOINT, and it stays a stub when that variable is unset."
acceptance:
  - "src/lib/leads.ts reads VITE_LEAD_ENDPOINT."
  - "Unset means the dev stub, not a thrown error."
  - "Analytics is a separate optional beacon."
validation:
  tests: unknown
  manual: unknown
  user_opinion: unknown
  verified_by: null
---

# Feature Spec: Forge brief
- Status: Done
- Owner: Ichor
- Linked ADRs: none yet
- Linked AI Log Entries: [docs/ai-log/entries/0001-2026-09-25-fleet-onboarding.md](../../docs/ai-log/entries/0001-2026-09-25-fleet-onboarding.md)
## 1. Objective
The Forge can submit a brief to VITE_LEAD_ENDPOINT, and it stays a stub when that variable is unset.
## 2. Requirements
### Functional
- src/lib/leads.ts reads VITE_LEAD_ENDPOINT.
- Unset means the dev stub, not a thrown error.
- Analytics is a separate optional beacon.
### Non-Functional
- The endpoint URL is public. No secret in the client.
## 3. Technical Plan
- Affected Files: src/lib/leads.ts, src/lib/analytics.ts
- Data Model Changes: Not stored in this repo.
- API Changes: POST to the configured lead URL when set.
- Steps:
  1. Read the env var.
  2. POST or resolve the stub.
  3. Do not log a secret.
## 4. Verification Plan
Manual: submit once with the var unset and once with a test URL. Not run in this pass.
## 5. Content Angle
Hook: the same button is a stub or a real lead depending on one env var.
## 6. Open Questions
- Is VITE_LEAD_ENDPOINT set in the environment you call production?
