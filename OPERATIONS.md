# Operations Runbook

End-to-end process for onboarding, deploying and managing customer sites.

## One-time setup (already done once, kept for disaster recovery)

1. Cloudflare account (free plan is fine to start).
2. Create an API token — **My Profile → API Tokens → Create Token** with:
   - Account → Cloudflare Pages → Edit
   - Zone → Zone → Edit (all zones)
   - Zone → DNS → Edit (all zones)
3. Add GitHub repo secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
   (account ID is on the Cloudflare dashboard right-hand sidebar).
4. Locally: Node 18+ and the same two variables exported in your shell.

No wrangler install is needed — scripts run it via `npx wrangler@4`.

## Onboard a new customer (~10 minutes + build time)

```bash
# 1. Scaffold (local only, nothing goes live)
node scripts/new-site.mjs joes-bakery --name "Joe's Bakery"

# 2. Build their actual site in sites/joes-bakery/public/
#    (agents: apply the design skills in .claude/skills/ — see CLAUDE.md)

# 3. First deploy — creates the Pages project automatically
node scripts/deploy-site.mjs joes-bakery
#    → live at https://joes-bakery.pages.dev

# 4. Custom domain (if the customer pays for one)
#    a. Buy the domain at cost via Cloudflare Registrar (dashboard), or take
#       over an existing domain by moving its nameservers to us.
#    b. Attach + wire DNS in one shot:
node scripts/provision-domain.mjs joes-bakery joesbakery.co.uk --create-zone --www

# 5. Record billing in sites/joes-bakery/site.config.json
#    (hosting £5/mo + agreed domain price), commit, push.
git add sites/joes-bakery && git commit -m "sites: onboard joes-bakery" && git push
```

After the first manual deploy, every push to `main` that touches
`sites/joes-bakery/**` redeploys it automatically via GitHub Actions
(`.github/workflows/deploy-sites.yml`). Only changed sites are redeployed;
run the workflow manually with "deploy all" to force a full rollout.

## Updating a site

Edit `sites/<slug>/public/`, commit, push to `main`. CI does the rest.
For a local out-of-band deploy: `node scripts/deploy-site.mjs <slug>`.

## Offboarding a customer

1. Remove the custom domain in Cloudflare dashboard (Pages project → Custom
   domains), or leave the `.pages.dev` running until the billing period ends.
2. Delete the Pages project (dashboard or
   `npx wrangler@4 pages project delete <slug>`).
3. If we registered their domain, offer a transfer-out (they own it — see
   BUSINESS_PLAN.md, "Domain policy").
4. `git rm -r sites/<slug>` and commit. History preserves the site if they return.

## Capacity limits to watch (facts as of mid-2026)

| Limit | Value | What to do when near it |
|---|---|---|
| Pages projects per account | **100 (soft)** | Submit Cloudflare's Limit Increase Request Form well before ~80 customers; fallback is a second account or Workers for Platforms (see BUSINESS_PLAN.md phase 3). |
| Custom domains per project | 100 (free plan) | Irrelevant — we use ~2 per project (apex + www). |
| Files per deployment | 20,000 (free) | Fine for static small-business sites. |
| Max file size | 25 MiB | Compress video; serve big media from R2 if ever needed. |
| Builds per month | 500 (git-integrated only) | Does **not** apply to us — Direct Upload deploys are not builds. |
| Requests/bandwidth for static assets | Unlimited on free | Nothing. |

## Troubleshooting

- **`wrangler pages deploy` 401/403** — token missing the Pages:Edit permission
  or `CLOUDFLARE_ACCOUNT_ID` wrong.
- **Custom domain stuck on "Verifying"** — nameservers not yet propagated, or
  the CNAME record is missing/unproxied. Re-run `provision-domain.mjs`
  (idempotent) and check `dig NS <domain>`.
- **Apex domain won't CNAME at an external DNS host** — that host lacks CNAME
  flattening. Move the zone to Cloudflare (`--create-zone`) — that is the
  standard, supported path anyway.
- **CI deployed nothing** — the push didn't touch `sites/**` or `prototypes/**`,
  or the diff base was unusual (force-push); use workflow_dispatch "deploy all".
