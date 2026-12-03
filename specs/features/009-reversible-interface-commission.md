# Feature Spec: Reversible interface transition and commission checkout

- Status: In Progress
- Owner: Tobi / Codex
- Linked ADRs: [ADR 005](../../docs/architecture/decisions/005-reversible-interface-and-checkout.md)
- Linked AI Log Entries: [entry 0009](../../docs/ai-log/entries/0009-2026-12-03-reversible-interface-commission.md)

## 1. Objective

Make the middle-to-summit sequence feel like one polished film and make the summit a simple, premium commissioning action. The visitor can reverse the film at any point, including the opening, without being trapped in a phase.

## 2. Requirements

### Functional

- Product copy progresses plainly: products, examples, then interface.
- The spreadsheet, diagnostic wall card, altitude menu, and rung tags are not visitor-facing.
- The product-to-interface transition uses one shared morph scalar for the material, camera, copy, and UI surface.
- The interface is one authored operating surface rather than a generic orders dashboard.
- Summit commission starts at $15,000 and hands off to a Stripe-hosted checkout URL.
- The checkout handoff shows scope, starting price, what happens next, and a truthful unconfigured state.
- Scrolling backward reverses every phase, including void/coalescence/choice, ascent, summit, and engine exits.

### Non-Functional

- No Stripe secret is compiled into the client.
- Hosted checkout is the transaction boundary; completion is not claimed before provider confirmation.
- Reduced motion and keyboard controls remain usable.
- The existing radar engine remains available as an engine; it is not forced into a checkout menu.

## 3. Technical Plan

- Affected Files: `src/experience/engine.ts`, `src/experience/surface/boot.ts`, `src/experience/gl/Director.tsx`, `src/experience/surface/middle.ts`, `src/experience/ui/Middle.tsx`, `src/experience/ui/SummitCommerce.tsx`, `src/experience/core/strings.ts`, `src/lib/commerce.ts`, tests, docs, and environment/workflow configuration.
- Data Model Changes: Add a reversible boot clock and one interface transition state derived from altitude.
- API Changes: Add a public Stripe hosted checkout URL for the commission offer; server secrets remain outside the client.
- Steps:
  1. Make boot and ascent input bidirectional and add reverse phase transitions.
  2. Collapse the interface reveal onto one altitude-derived transition.
  3. Remove diagnostic navigation and the spreadsheet/wall visuals.
  4. Replace the summit offer surface with one commission-first commissioning state.
  5. Add Stripe handoff configuration with a $15,000 starting-price presentation.
  6. Verify forward/reverse motion, build, lint, and checkout configuration states.

## 4. Verification Plan

- `npx tsc --noEmit`, targeted ESLint, and `npm run build` pass.
- Unit tests assert negative input decreases boot time from void and reverses ascent/summit.
- Browser check confirms no menu overlap, no shoe at summit, and no spreadsheet/dashboard collision.
- Browser check confirms checkout button is disabled/truthful until `VITE_STRIPE_COMMISSION_URL` is configured.

## 5. Content Angle

- Type: interaction design / teaching
- Hook: A cinematic scroll experience is only trustworthy when every frame can be reversed.

## 6. Open Questions

- Stripe product, tax, refund, legal, and receipt settings require owner approval.
- Whether $15,000 is a deposit or minimum project price must be confirmed before production launch.
