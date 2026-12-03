# ADR 003: One altitude timeline for product and summit acts

- Status: Accepted for implementation
- Date: 2026-12-03

## Context

The unified surface currently computes a shoe reveal, but the product is not actually detached from the vein and bottle/ring are disabled. DOM copy, shader state, camera movement, and dwell points can therefore disagree.

## Decision

Use one typed, pure altitude-derived product-cycle model as the source of truth for product presence, separation, position, tint, copy, camera emphasis, and verification checkpoints. Keep the SDF surface as the rendering primitive and expose attachment/separation as explicit shader inputs.

The summit is a separate shot-based act with explicit arrival, cinematic transformation, offer selection, brief, payment handoff, and confirmation states. It remains driven by the same mutable rite state and client-only canvas boundary; payment itself is delegated to a provider-backed checkout rather than simulated in WebGL.

## Consequences

- Product behavior becomes deterministic and unit-testable.
- Reverse scrolling naturally reverses the same cycle.
- Product copy and visual timing cannot drift independently.
- The shader gains more uniforms and needs visual regression coverage.
- Commercial delivery remains environment-backed; missing production configuration must be visible rather than represented as success.
- The summit can change visual treatment without changing the product timeline.
- A conversion state is separate from a payment-confirmed state, preventing false commercial success.
