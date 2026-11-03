# Entry 0027 — Choose a package-manager policy
- Archive status: Reconstructed teaching record
- Date: 2026-10-03 10:00
- Agent: Claude Code
- Model: Claude Sonnet (reconstructed)
- Session Goal: Choose a package-manager policy
- Duration: approximately 45–120 minutes

## Prompt(s) Sent
> The repo has npm and Bun lockfiles while project.yaml names npm. Propose a policy and record the trade-off.

## Reply Summary
> Recommended one supported install path, with a follow-up to confirm whether Bun is intentionally retained.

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
- Idea: Dependency reproducibility is part of build reliability.
- Hook: “A polished WebGL demo can still be unverified. Here is how the next agent turns that uncertainty into a scheduled test.”

## Files Changed
- docs/ai-log/entries/0027-2026-10-03-lockfile-decision.md — reconstructed session record.

## Verification
> Did not delete a lockfile without owner confirmation.

## Follow-ups / Open Questions
- [ ] Continue with the next bounded task and preserve the evidence distinction.
- [ ] Preserve the bug state until its planned exit evidence exists.
