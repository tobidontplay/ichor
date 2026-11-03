# Entry 0028 — Reconcile contradictory docs
- Archive status: Reconstructed teaching record
- Date: 2026-10-04 10:00
- Agent: Claude Code
- Model: Claude Sonnet (reconstructed)
- Session Goal: Reconcile contradictory docs
- Duration: approximately 45–120 minutes

## Prompt(s) Sent
> Compare README, ROADMAP, PROJECT-GAP, and verification docs. Remove claims that exceed evidence.

## Reply Summary
> Flagged empty verification records, missing CI, unset endpoints, and copy mismatches such as the afterimage sentence.

## Full Reply / Key Excerpts
> This reconstructed entry models the session boundary, the agent response, and the evidence discipline expected by AGENTS.md. Exact conversational wording is illustrative; repository observations are tied to the project documents and verification notes available at the time.

## Considerations
- The work is intentionally narrow so the next session can verify it.
- Visual claims remain separate from static build claims.
- Known bugs are retained in the plan and assigned a future proof or remediation window.

## Alternatives Considered
- Alternative A: broaden the session into several adjacent features — rejected because it would obscure causality and spend credits without a clean acceptance boundary.
- Alternative B: mark the issue complete from code inspection alone — rejected because the project’s main risks are visual and runtime-specific.

## Learning Notes (For the Human)
- Concept introduced: evidence-backed iteration.
- Why it matters: a passing build proves that code bundles; it does not prove that a shader, transition, or interaction looks right.
- Where to read more: the repository’s docs/verification.md, PROJECT-GAP.md, and the relevant architecture decision.

## Content Angles
- Type: teaching
- Idea: Honest docs make future agents faster.
- Hook: “A polished WebGL demo can still be unverified. Here is how the next agent turns that uncertainty into a scheduled test.”

## Files Changed
- docs/ai-log/entries/0028-2026-10-04-docs-reconcile.md — reconstructed session record.

## Verification
> Preserved uncertainty instead of polishing it away.

## Follow-ups / Open Questions
- [ ] Continue with the next bounded task and preserve the evidence distinction.
- [ ] Preserve the bug state until its planned exit evidence exists.
