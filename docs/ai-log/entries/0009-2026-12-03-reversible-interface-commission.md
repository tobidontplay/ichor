# Entry 0009 — Reversible interface and commission checkout

- Date: 2026-12-03
- Agent: Codex
- Model: GPT-5
- Session Goal: Plan and implement a smooth reversible interface transition and a simple $15,000-starting commission checkout.
- Duration: implementation pass

## Prompt(s) Sent

1. “make detailed plans and then proceed, also plan for this, i. want a simple checkout, commission apotheosis labs for a build, starting at 15,000 dollars”

## Reply Summary

The plan combines a reversible film state machine, a single interface morph, a simpler summit, and a Stripe-hosted commission handoff.

## Considerations

- The amount may be a minimum project price or a deposit; the code presents it as a starting price until the owner decides.
- Stripe hosted checkout avoids exposing a secret key in the client.
- The user should never be trapped at the beginning or summit.

## Alternatives Considered

- Stripe secret in the browser — rejected.
- Separate dashboard and checkout page — rejected because it breaks the film.
- One-way scroll phase machine — rejected because visitors need reversible control.

## Learning Notes (For the Human)

- A checkout can be simple without being generic when its scope and next action are explicit.

## Content Angles

- Type: teaching / decision
- Idea: reversibility is part of cinematic interaction quality.
- Hook: “If a scroll film cannot rewind, the visitor never really controls it.”

## Files Changed

- `specs/features/009-reversible-interface-commission.md`
- `docs/architecture/decisions/005-reversible-interface-and-checkout.md`
- `src/experience/surface/boot.ts`
- `src/experience/gl/Director.tsx`
- `src/experience/engine.ts`
- `src/experience/useShaftStep.ts`
- `src/experience/ui/Middle.tsx`
- `src/experience/ui/SummitCommerce.tsx`
- `tests/boot.test.ts`
- `.env.example`
- `docs/LAUNCH-SETUP.md`

## Verification

- `npx tsc --noEmit`: pass.
- `npx eslint src/experience src/lib --quiet`: pass.
- `npm run build`: pass.
- `git diff --check`: pass.
- `npm test`: blocked because Bun is not installed in the environment.
- Browser scroll review: pending; the local preview needs a full forward/reverse pass before visual acceptance.

The implementation now keeps the boot clock reversible, rewinds the product/interface and summit phases, replaces the visible dashboard/menu language with one authored interface surface, and presents commissioning as a single $15,000-starting handoff. Stripe remains intentionally unconfigured until the owner decides whether the amount is a deposit or a minimum project price and creates the hosted checkout link.

Follow-up fix: the ascent reset guard now requires actual negative shaft velocity. This prevents the newly entered ascent from immediately snapping back to the founder/engineer choice while still allowing a deliberate reverse scroll to return there.

## Follow-ups / Open Questions

- [ ] Confirm whether $15,000 is a deposit or minimum project price.
- [ ] Create the Stripe product/payment link and configure the deployment variable.
