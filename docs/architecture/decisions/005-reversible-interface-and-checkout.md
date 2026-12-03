# ADR 005: Reversible film state and hosted commission checkout

- Status: Proposed for implementation
- Date: 2026-12-03

## Context

The current experience advances through one-way boot phases and shows separate product, spreadsheet, dashboard, and summit layers. The product-to-interface transition therefore reads as a swap, and the commercial UI is disconnected from the experience.

## Decision

Treat the experience as a reversible film reel. Scroll input is bidirectional in every phase; boot time can unwind, ascent can retreat, and engine locks release in the direction of travel. Use one altitude-derived interface transition for visual continuity.

Use a commission-first summit with a displayed starting price of $15,000. The site collects only the minimum commission context, then redirects to a Stripe-hosted checkout URL configured at deployment. No secret Stripe key is used in the browser. The site reports only that it handed off to checkout; payment confirmation belongs to Stripe and the eventual server/webhook workflow.

## Consequences

- Visitors can always reverse their journey.
- The interface transition has one source of truth.
- The summit has a clear commercial action without pretending a brief is payment.
- The $15,000 amount remains an owner-approved business decision, not an invented fulfillment promise.
