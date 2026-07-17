# Business Plan — "3site" Websites

*A UK web business selling professionally built websites for £0, monetised
through flat-rate hosting and marked-up custom domains.*

---

## 1. The offer

> **"We build your website for free. You only pay £5 a month to keep it online."**

| Line item | Customer pays | Our cost | Margin |
|---|---|---|---|
| Website build | **£0** | Our time (AI-assisted, ~1–3 h/site) | — |
| Hosting | **£5/month flat** | ~£0 (Cloudflare Pages free tier) | ~100% |
| Custom domain (optional) | **£2–£4/month** by TLD | £4–£10/**year** at cost (Cloudflare Registrar) | 70–85% |

The "free" build removes the single biggest objection small businesses have
(upfront cost) while the recurring items are priced so low that churn pressure
is minimal — £5/month undercuts Wix/Squarespace (£10–£30/month) by 50–80%
while we still run at near-100% gross margin.

### Suggested domain price card (monthly, includes renewal + management)

| TLD | Typical at-cost/yr | We charge/mo | We charge/yr | Gross margin/yr |
|---|---|---|---|---|
| .co.uk | ~£4.50 | £2 | £24 | ~£19.50 |
| .uk | ~£4.50 | £2 | £24 | ~£19.50 |
| .com | ~£8.50 | £3 | £36 | ~£27.50 |
| .org / .net | ~£9 | £3 | £36 | ~£27 |
| Premium/other TLDs | varies | cost×1.5 ÷ 12 + £1/mo, rounded to 50p | — | ≥50% |

Cloudflare Registrar sells domains **at wholesale cost with no markup**, which
maximises our spread. Quote anything unusual manually before committing.

## 2. Why the economics work: the Cloudflare stack

Verified against Cloudflare's published limits (mid-2026):

- **Static Pages hosting is genuinely free**: unlimited requests and bandwidth
  for static assets, free SSL, global CDN — the entire hosting cost of a
  customer site is £0.
- **Direct Upload deploys don't count as "builds"** — the 500 builds/month
  quota only applies to Cloudflare's git-integrated CI, which we deliberately
  don't use. Our GitHub Actions + `wrangler pages deploy` pipeline can deploy
  any number of times.
- **100 Pages projects per account (soft limit)** → our first hard-ish
  capacity wall is ~100 customers ≈ **£500+/month recurring revenue on a £0
  infrastructure bill**. The limit can be raised via Cloudflare's Limit
  Increase Request Form (do this at ~80 customers).
- **100 custom domains per project (free plan)** — we only ever need 2.
- 20,000 files / 25 MiB per file — far beyond a small-business brochure site.

**Marginal cost per additional customer: ≈ £0 hosting + domain wholesale.**
The only real costs are our time, Stripe fees (~1.5% + 20p UK cards), and the
domain wholesale price.

## 3. Revenue model & projections

Assumptions: solo operator, AI-assisted builds (~2 h/site), 60% of customers
take a custom domain at an average £2.50/month.

| Milestone | Customers | MRR | Infra cost/mo | Notes |
|---|---|---|---|---|
| Month 3 | 10 | £65 | £0 | Friends/local businesses, portfolio forming |
| Month 6 | 30 | £195 | £0 | Referral flywheel starts |
| Month 12 | 80 | £520 | £0 | Request Pages limit increase now |
| Month 18 | 150 | £975 | ~£4 (Workers Paid) | Phase-3 architecture (below) |
| Month 24 | 300 | £1,950 | ~£20 | Part-time income, fully automated ops |

Lifetime value at £6.50 average MRR and (conservative) 3-year average tenure:
**~£234/customer** against a one-off ~2 h build cost. Ten sign-ups a month is
a sustainable side business; forty is a full-time one.

## 4. Automation & scaling roadmap

### Phase 1 — now, 0→100 customers (this repo)
- One **Pages project per customer**, one folder per customer in `sites/`.
- `scripts/new-site.mjs` scaffolds; first `deploy-site.mjs` auto-creates the
  Pages project; `provision-domain.mjs` creates the zone, attaches the domain
  and writes DNS in one command. **Manual steps per customer: buying the
  domain (~5 min) and running two commands.**
- GitHub Actions redeploys only changed sites on every push to `main`.
- Billing: Stripe Payment Links / subscriptions managed by hand (a £5
  "Hosting" product + per-TLD "Domain" prices). No code needed yet.

### Phase 2 — 100→500 customers (automation deepens)
- Pages **limit increase** from Cloudflare (submit at ~80).
- Stripe webhooks → a small Worker that runs provisioning automatically:
  checkout completed → create site from template → deploy → email the
  customer their `.pages.dev` preview. Failed payment → grace period →
  automated "site paused" page.
- Domain purchase automation via a registrar API (Cloudflare Registrar's API
  surface is limited — evaluate Porkbun/Namecheap reseller APIs if
  registration itself must be hands-off).
- Customer intake form (itself a free Pages site) feeding a queue.

### Phase 3 — 500+ customers (re-platform without re-building)
Two proven options, decided when we get there:
1. **Workers for Platforms / Cloudflare for SaaS** — one multi-tenant Worker
   serving all sites from R2/KV keyed by hostname, custom hostnames managed by
   Cloudflare for SaaS. Removes the projects-per-account ceiling entirely;
   this is the architecture site-builders (e.g. Shopify-style platforms) use
   on Cloudflare.
2. **Multiple Cloudflare accounts** sharded by cohort — cruder but zero code
   changes; the scripts already take account ID from the environment.

Because every site is just a static folder in `sites/`, either migration is a
redeploy, not a rebuild. Also note Cloudflare's strategic direction is
**Workers + Static Assets** (Pages remains supported); phase 3 option 1
aligns us with that direction.

## 5. Go-to-market

- **Wedge**: local service businesses with no site or an embarrassing one
  (trades, salons, cafés, clubs). "Free build, £5/month, live this week."
- **Proof**: the `prototypes/` gallery doubles as a sales tool — 12 radically
  different live designs to flick through on a phone mid-conversation.
- **Channels**: local Facebook groups, walking the high street with the
  gallery, referral credit (one free month per referral — costs us £0),
  every customer footer links "Website by 3site" (negotiable for a discount).
- **Positioning against DIY builders**: "You could spend evenings fighting
  Wix for £15/month — or pay £5 and never touch it. We make changes for you."
  (Include N small content edits/month; price larger work separately.)

## 6. Domain policy (trust + retention)

- Domains are registered **in the customer's name where possible** (or with a
  written agreement that they own it and may transfer out at any time). This
  is both an ICANN-friendly posture and a sales point against agencies that
  hold domains hostage.
- Renewal, DNS, SSL are bundled in the monthly domain fee — that's the
  service being marked up, not the string itself.

## 7. Legal & admin (UK)

- Start as **sole trader** (register for Self Assessment); move to Ltd when
  revenue justifies it. VAT only at £90k+ turnover — not a near-term concern.
- Terms of service: we host and maintain; customer owns content and domain;
  either side may cancel monthly; on cancellation we hand over a zip of the
  static site (it's their site — also a sales point).
- Stripe for billing (subscriptions, automatic retries, no card data touches us).
- Keep customer PII out of this repo — `site.config.json` holds slug, agreed
  pricing and domain only. Payment details live solely in Stripe.
- Cloudflare ToS: static-site hosting is exactly Pages' intended use; note the
  free plan is for reasonable use — we are the customer of record for the
  account and responsible for content hosted (add an acceptable-use clause to
  our own ToS mirroring Cloudflare's).

## 8. Risks & mitigations

| Risk | Likelihood | Mitigation |
|---|---|---|
| Cloudflare changes free-tier terms | Low/med | Margins survive even a £1–2/site/mo cost; sites are portable static folders (Netlify/S3/anywhere). |
| 100-project ceiling hit before limit raise | Med | Ask at 80; second account ready; phase-3 plan documented. |
| "Free" attracts low-quality/no-pay customers | Med | Take first month's £5 upfront at sign-up; site goes live on payment. |
| Support load creeps ("free edits") | High | Defined allowance (e.g. 2 content edits/mo), price list for extras. |
| Single-operator bus factor | High | This repo *is* the runbook: OPERATIONS.md + scripts mean any competent operator (or agent) can run it. |
| Churn | Low | £5 is below the cancellation-effort threshold; annual-prepay discount (£50/yr) locks in the best customers. |

## 9. KPIs to track from day one

Sign-ups/month · churn % · domain attach rate · MRR · time-to-live per site ·
support minutes per customer per month (the margin killer) · referral share
of new sign-ups.

## 10. Immediate next actions

1. Pick the winning landing-page design from `prototypes/` (or A/B two).
2. Create the Cloudflare account + API token; add the two GitHub secrets
   (OPERATIONS.md §one-time setup).
3. Deploy the gallery: `node scripts/deploy-site.mjs --prototypes`.
4. Set up Stripe: "Hosting £5/mo" product + per-TLD domain prices.
5. Onboard 3 pilot customers (free domain for year one) to shake out the
   pipeline and generate testimonials.
