# Project profile

## Commands

- `node scripts/new-site.mjs <slug> --name "Display Name"` creates a customer site locally. Nothing goes live.
- View a site with any static server, for example `python3 -m http.server -d sites/<slug>/public`.
- The scripts have no dependencies and need Node 18. They run Wrangler through `npx`.

## Proof

There are no automated tests; the gate checks only that scripts and site settings parse. So the proof is the page itself. Open it in a browser at 390, 768 and 1280 px, look at the screenshots, use it with the keyboard alone and with reduced motion, and check the console for errors.

## High-risk areas

- **Merging to `main` publishes.** Every changed folder under `sites/` and `prototypes/` deploys at once.
- **`scripts/deploy-*.mjs` and `scripts/provision-domain.mjs`** change live customer sites and DNS. They need the owner's approval.
- **`sites/_template/`** is copied into every new site, but fixing it does not fix the existing ones.

## Where things live

`OPERATIONS.md` is the runbook from sign-up to closing an account. `BUSINESS_PLAN.md` has the model. Each customer has one Cloudflare Pages project, named after the site's folder. Deployment is a direct upload from CI, because one repository feeds many projects.

## Delivery

Branch, then a pull request against `main`. Start commit messages with the area, such as `sites:` or `prototypes:`.
