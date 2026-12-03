# Feature Spec: Apotheosis integration pass

- Status: In Progress
- Owner: Tobi / Codex
- Linked ADRs: [ADR 003](../../docs/architecture/decisions/003-apotheosis-integration.md)
- Linked AI Log Entries: [entry 0003](../../docs/ai-log/entries/0003-2026-12-03-apotheosis-integration.md)

## 1. Objective

Turn the unified-surface prototype into a coherent, testable Apotheosis Labs film: products detach from the Ichor vein, transform while detached, receive synchronized cinematic copy, and resolve into a summit climax that leads into a truthful commercial decision and real payment handoff.

## 2. Requirements

### Functional

- Shoe, bottle, and ring each attach, detach, hold, transform, and exit in a scroll-driven sequence.
- Product timing, shader state, camera, DOM copy, and dwell points share one altitude-derived timeline.
- Left-side copy explains the capability before naming each product.
- Summit arrival, interaction, and brief submission have distinct readable states.
- The summit is a cinematic climax rather than a generic dashboard: arrival, product reveal, interface transition, offer selection, brief, and payment are one continuous visual grammar.
- The interface transition is continuous: material silhouette -> light/contour collapse -> bespoke offer surface; no abrupt dashboard or card-grid swap.
- `SCROLL TO ASCEND` uses red type with a black underglow.
- Product copy reveals progressively: `Ichor can be products` -> `like....` -> `a shoe` / `a bottle` / `a ring`.
- Lead submission reports success, failure, or unconfigured delivery truthfully.
- Pricing and services CTAs have a real, explicit commercial outcome rather than looping back ambiguously: fixed offers may open payment, scoped work collects a brief before deposit checkout, and retainers request qualification.
- Payment confirmation is provider-backed; the client never claims success before confirmation.
- Tests and visual checkpoints cover the journey.

### Non-Functional

- Preserve the one-surface SDF architecture and client-only WebGL boundary.
- Maintain reduced-motion behavior and responsive readability.
- Shader cache invalidation must be automatic.
- Replace deprecated `THREE.Clock` usage with `THREE.Timer`.
- Keep secrets and provider configuration out of source control.

## 3. Technical Plan

- Affected Files: `src/experience/surface/*`, `src/experience/ui/*`, `src/experience/gl/*`, `src/lib/*`, `tests/*`, `tools/visual/*`, CI/configuration, and project documentation.
- Data Model Changes: Add a typed product-cycle registry and derived per-altitude product state.
- API Changes: Make lead delivery and commercial routing explicit; provider-specific credentials remain environment configuration.
- Steps:
  1. Integrate the unified-surface, product-cycle, copy/readability, summit, and test slices on one working line.
  2. Make product separation and color progression generic.
  3. Replace placeholder copy and redesign the summit as a shot-based cinematic sequence.
  4. Replace the generic interface with a bespoke offer/payment surface and explicit commercial routing.
  5. Add deterministic unit and visual verification for the film frames and conversion states.
  6. Complete cache, timer, CI, endpoint, payment-provider, and deployment readiness work.

## 4. Verification Plan

- `npm run test` or the repository's selected test runner passes.
- `npx tsc --noEmit`, `npm run lint`, and `npm run build` pass.
- Visual harness captures void, vein, each product attach/detach/color/exit, cinematic interface transition, offer selection, brief, payment handoff, radar, summit, and reduced-motion states.
- Manual browser check confirms reverse scrolling and responsive copy.
- `docs/verification.md` records evidence for each shipped capability.

## 5. Content Angle

- Type: refactor / visual systems
- Hook: A product does not “appear” in the scene; one signed-distance field detaches it from the vein, carries its material change, and releases it back to scroll.

## 6. Open Questions

- Stripe (or selected provider) account, price IDs, webhook secret, production lead endpoint, analytics endpoint, and domain deployment remain owner configuration tasks.
- Final commercial copy, prices, deposits, tax/receipt policy, and legal terms require owner approval.
