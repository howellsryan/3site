# 3site — free websites, £5/month hosting

A platform for building customer websites for £0 and hosting them at scale on
Cloudflare Pages. Revenue comes from flat £5/month hosting and marked-up
custom domains. See **[BUSINESS_PLAN.md](BUSINESS_PLAN.md)** for the model and
**[OPERATIONS.md](OPERATIONS.md)** for the day-to-day runbook.

## Quick start

```bash
export CLOUDFLARE_API_TOKEN=...   # Pages:Edit, Zone:Edit, DNS:Edit
export CLOUDFLARE_ACCOUNT_ID=...

node scripts/new-site.mjs joes-bakery --name "Joe's Bakery"   # scaffold
node scripts/deploy-site.mjs joes-bakery                      # live at joes-bakery.pages.dev
node scripts/provision-domain.mjs joes-bakery joesbakery.co.uk --create-zone --www
```

Pushing to `main` auto-deploys any changed site via GitHub Actions
(Direct Upload — no Cloudflare build quota consumed).

## Layout

- `prototypes/` — 12 landing-page design prototypes + gallery (`index.html`);
  deployable as its own Pages project: `node scripts/deploy-site.mjs --prototypes`
- `sites/<slug>/` — one folder per customer site (static `public/` + config)
- `sites/_template/` — starter stamped out by `new-site.mjs`
- `scripts/` — zero-dependency Node provisioning/deploy automation
- `wrangler.template.toml` — generic Wrangler config stamped per site
- `AGENTS.md`, `.agents/`, `.claude/` — guidance, skills and checks for AI
  agents, mostly installed by the shared agent kit

## License

Code in this repo: [LICENSE](LICENSE). Vendored skills in `.claude/skills/`
and `.agents/skills/` keep their upstream licenses (Anthropic, Vercel Labs, nextlevelbuilder).
