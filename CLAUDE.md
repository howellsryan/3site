# 3site — "Free Websites" Business Platform

This repository powers a business that builds **free websites** for customers and
profits on recurring **hosting (£5/month flat)** and **marked-up custom domains**.
Hosting runs on **Cloudflare Pages** (near-zero marginal cost per site), so the
repo is designed to hold and deploy **many customer sites at scale** from one place.

## Repository layout

| Path | Purpose |
|---|---|
| `prototypes/` | 10+ standalone landing-page design prototypes for OUR OWN marketing site. Each is a self-contained static `index.html` in its own numbered folder. `prototypes/index.html` is the gallery that links them all. |
| `sites/` | One folder per **customer site** (`sites/<customer-slug>/`). Each contains the static site plus a `site.config.json`. |
| `sites/_template/` | The generic starter used when provisioning a new customer. Copied by the provisioning script. |
| `scripts/` | Provisioning + deployment automation (`new-site.mjs`, `deploy-site.mjs`, `provision-domain.mjs`). Node 18+, no dependencies beyond `wrangler`. |
| `.github/workflows/` | CI that detects changed sites and deploys only those to Cloudflare Pages. |
| `wrangler.template.toml` | Generic Wrangler config stamped out per customer site. |
| `BUSINESS_PLAN.md` | The business model, pricing, unit economics, and scaling plan. |
| `OPERATIONS.md` | Runbook: how to onboard a customer end-to-end. |

## Design skills — USE THESE

Five design/engineering skills are vendored in `.claude/skills/` and load
automatically. **Any agent building UI in this repo must apply them:**

- **`frontend-design`** (Anthropic) — distinctive, intentional visual design;
  avoid templated AI-slop aesthetics. Read before starting any new page.
- **`web-design-guidelines`** (Vercel) — accessibility/UX compliance review.
  Run its checklist against finished UI.
- **`react-best-practices`** (Vercel) — React/Next.js performance rules.
  Applies only if/when we introduce React; prototypes are plain HTML/CSS/JS.
- **`composition-patterns`** (Vercel) — React composition over configuration.
  Same applicability note as above.
- **`ui-ux-pro-max`** (nextlevelbuilder) — searchable database of styles,
  palettes, font pairings, UX guidelines. Query it via its `scripts/search.py`
  (Python 3, stdlib only) when choosing a design direction, e.g.
  `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "glassmorphism" --design`.

Attribution: `frontend-design` © Anthropic, `web-design-guidelines` /
`react-best-practices` / `composition-patterns` © Vercel (vercel-labs/agent-skills),
`ui-ux-pro-max` © nextlevelbuilder. Each keeps its upstream license file.

## Conventions

- **Prototypes are static, single-file, zero-build.** One `index.html` per
  design, inline CSS/JS. CDN `<script>` tags (e.g. Three.js) are allowed.
  Every prototype must be responsive, keyboard-navigable, and honor
  `prefers-reduced-motion`. Use fictional business data — never real brands.
- **Customer sites are static output only.** Whatever generates them, the
  deployable unit is a folder of static files (`sites/<slug>/public/`).
- **Each design must be visually distinct.** Different palette, typography, and
  layout system per prototype — if two could be mistaken for each other, redo one.
- **Pricing facts** (use consistently in all copy): website build = £0;
  hosting = £5/month flat; custom domain = cost + markup, quoted per TLD.
- **British English** in customer-facing copy; prices in GBP (£).

## Deployment model (Cloudflare)

- One Cloudflare **Pages project per customer site**, named after the customer
  slug. Deploys happen via **Direct Upload** (`wrangler pages deploy`) from CI —
  the Git integration is NOT used, because one monorepo → many Pages projects
  requires programmatic deploys.
- Secrets in CI: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`.
- Custom domains are attached to a Pages project via the Cloudflare API
  (`scripts/provision-domain.mjs`).
- Never hardcode account IDs or tokens in the repo.

## Git

- Work on branch `claude/free-website-business-platform-bw9iiu` unless told otherwise.
- Commit messages: imperative mood, scoped prefix when useful
  (`prototypes: add brutalist design 04`).
