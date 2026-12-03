# Apotheosis Labs launch setup

This is the owner handoff for taking the current Ichor branch from a verified build to a live, commercially usable site.

The repository already contains the application wiring. The remaining steps require access to external accounts, business decisions, or production credentials and should not be committed to Git.

## 1. Email / brief delivery

Current implementation: Web3Forms.

1. Create or open the Web3Forms account at [web3forms.com](https://web3forms.com).
2. Create an access key for the inbox that should receive Apotheosis briefs.
3. Confirm the receiving inbox and sender/notification settings.
4. In Vercel, add these production environment variables:

```text
VITE_WEB3FORMS_KEY=<public form access key>
VITE_LEAD_ENDPOINT=https://api.web3forms.com/submit
```

5. Submit a real test brief after deployment and confirm receipt.

Do not put a private email password, SMTP credential, or API secret in a `VITE_*` variable. `VITE_WEB3FORMS_KEY` is a form-scoped public key; if the provider changes, the lead adapter should be replaced with a server-side mail service.

## 2. Payment / commercial setup

The summit supports three paths:

- License: direct hosted checkout.
- Commission: brief first, then a deposit checkout.
- Retain: qualification first, or a checkout link if the owner decides to sell a fixed retainer.

Before adding links, decide:

- exact price or deposit for each path;
- currency, taxes, refund policy, and receipt wording;
- what is delivered after payment;
- legal business name and customer-support address.

Recommended low-complexity setup: create provider-hosted Stripe Payment Links for the approved fixed offers. Then set these Vercel production variables:

```text
VITE_CHECKOUT_LICENSE_URL=<license payment link>
VITE_CHECKOUT_COMMISSION_URL=<commission deposit link>
VITE_CHECKOUT_RETAINER_URL=<optional retainer link>
```

For the commission path, create a Stripe product whose approved starting price or deposit is `$15,000`, configure the hosted payment page with the legal business details, receipt email, tax behavior, refund policy, and a success/cancel destination, then place the resulting hosted URL in `VITE_CHECKOUT_COMMISSION_URL`. Stripe should remain the source of truth for payment completion; do not mark an engagement paid solely because the browser returned to the site.

If commission scope must be reviewed before payment, leave its URL unset. The summit will remain qualification-first instead of pretending a transaction occurred.

## 3. Domain and deployment

The repository already has a Vercel deployment workflow. To activate it:

1. Create or select the Vercel project for Apotheosis Labs.
2. Connect the project to this GitHub repository.
3. Add the production domain and complete the DNS records Vercel provides.
4. Add these GitHub Actions repository secrets:

```text
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
```

5. Merge the reviewed branch into `main`.
6. Confirm the `build` job passes; the deploy job runs only for `main` after the build succeeds.
7. Verify the production domain, HTTPS, canonical metadata, and the three commercial paths.

The current feature branch is intentionally not merged by Codex.

## 4. Optional analytics

If analytics is desired, configure a JSON beacon endpoint:

```text
VITE_ANALYTICS_ENDPOINT=<approved analytics endpoint>
```

Leave it empty for a silent no-op. Do not add a third-party tracker until privacy copy and consent requirements are approved.

## 5. Business and legal decisions

Before launch, provide or approve:

- final offer names and prices;
- deposit and refund policy;
- privacy policy and terms link;
- legal entity and contact address;
- customer-support inbox;
- payment-provider receipt and tax settings;
- whether the summit should collect a brief before every purchase.

## 6. Final verification

Run after credentials and URLs are configured:

```text
npm ci
npx tsc --noEmit
npx eslint src --quiet
bun test
npm run build
```

Then manually verify:

- the red `SCROLL TO ASCEND` prompt;
- progressive product copy: lead, connector, then product name;
- shoe, bottle, and ring transitions;
- summit arrival and offer selection;
- lead email receipt;
- checkout redirect and payment-provider confirmation;
- failed/unconfigured states;
- mobile and reduced-motion behavior.

Only after those checks should the branch be merged into `main` and deployed.
