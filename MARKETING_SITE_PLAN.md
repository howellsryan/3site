# Plan — Build the FREE Marketing Site

*Instructions for the implementing agent. This is the production marketing
site for the FREE business itself: the page a prospective customer lands on,
learns the offer is genuinely £0, browses the twelve prototype designs as
proof, and gets in touch.*

---

## 1. Objective

Build and deploy one distinctive, production-quality static marketing site that:

1. **Sells the offer**: website build = **£0**, hosting = **£5/month flat**,
   optional custom domain at a small monthly markup (see `BUSINESS_PLAN.md`
   price card). "FREE" is the headline message — lead with it everywhere.
2. **Uses the 12 prototypes as the proof and the product**: they are live,
   radically different designs a customer can open, play with, and choose
   from ("pick a style, we build yours in it — free").
3. **Advertises how deployment works**: built and live on Cloudflare's global
   network in days, free SSL, no build fees, updates included — and the site
   itself is deployed through the exact same pipeline it advertises.

## 2. Read before writing any code

- `CLAUDE.md` — repo conventions (static/single-file, British English, GBP,
  pricing facts, reduced-motion, keyboard nav).
- `.claude/skills/frontend-design/` — apply it; this page must not look like
  templated AI output.
- `.claude/skills/ui-ux-pro-max/` — query it to pick the design direction,
  e.g. `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "conversion landing page" --design`
  and again for palette/font pairing.
- `prototypes/index.html` + skim each `prototypes/NN-*/index.html` — you need
  their names, one-line descriptions, and vibes to present them well.
- `BUSINESS_PLAN.md` §1–2 and `OPERATIONS.md` — the only sources of truth for
  pricing and deployment claims. Do not invent numbers.

## 3. Where the site lives and how it deploys (dogfood the pipeline)

The marketing site is **customer zero**. Build it exactly like a customer site
so the existing tooling and CI work with zero changes:

```bash
# 1. Scaffold
node scripts/new-site.mjs free --name "FREE"
# If the Pages project name "free" is taken on first deploy, use the slug
# "getfree" (or "free-websites") instead — same steps throughout.

# 2. Build the site in sites/free/public/  (single index.html, inline CSS/JS)

# 3. First deploy — creates the Pages project, goes live at https://free.pages.dev
node scripts/deploy-site.mjs free

# 4. Deploy the prototype gallery too, so the showcase links resolve:
node scripts/deploy-site.mjs --prototypes   # → https://free-prototypes.pages.dev
```

After that, any push to `main` touching `sites/free/**` or `prototypes/**`
redeploys automatically via `.github/workflows/deploy-sites.yml`. Record the
site in `sites/free/site.config.json` (hosting £0 — it's our own). A custom
domain comes later via `scripts/provision-domain.mjs`; don't block on it —
note the command in your handoff summary instead.

**Deploys need `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`.** If they
aren't available in your environment, still complete steps 1–2, commit, and
state clearly in your summary that deploy is pending credentials — do not
claim the site is live.

## 4. Design direction

- **Must be visually distinct from all twelve prototypes.** It is the
  thirteenth design and the shop window for the other twelve — if it could be
  mistaken for any of them, redo it. Check each prototype's palette,
  typography and layout system before committing to yours.
- It should feel **calm, confident and trustworthy** next to the loud
  showcase pieces: the prototypes provide the fireworks; this page frames
  them. Think gallery wall, not another exhibit.
- Real design decisions required: a deliberate palette (not default blues), a
  distinctive display/body font pairing (Google Fonts is fine), a clear
  typographic scale, and one memorable signature moment (e.g. an oversized
  "£0" hero treatment, or a style-picker interaction) — not a generic hero +
  three-cards template.
- Fictional testimonials/brands only, clearly plausible but never real
  companies. British English. Prices always in £.

## 5. Page structure (single `index.html`, in this order)

1. **Hero** — the headline is the offer: we build your website **free**; you
   pay £5/month to keep it online, nothing else. One primary CTA ("See the
   designs" → gallery section) and one secondary ("Get your free site" →
   contact). Put "£0" in the visual centre of gravity.
2. **How it works** — three steps, each one sentence:
   ① Tell us about your business → ② we design and build it, free, in one of
   twelve styles (or something new) → ③ we deploy it to Cloudflare's global
   network — live in days with free SSL, updates included in your £5/month.
   This is where "how to deploy" is advertised: the customer does nothing;
   we handle hosting, deployment, and changes.
3. **The style gallery — the centrepiece.** All 12 prototypes, presented as
   "twelve ways we could build yours". For each: name, number, one-line
   description, style tags (reuse the copy from `prototypes/index.html`),
   and a **live link** to `https://free-prototypes.pages.dev/NN-slug/`
   (opens in a new tab). Presentation options, in order of preference:
   - **Live thumbnails**: lazy-loaded, `pointer-events:none`, scaled-down
     `<iframe>` previews that only load when scrolled into view **and** are
     capped (never eagerly load all 12 — several run Three.js/canvas). A
     click-to-activate cover is required; honour `prefers-reduced-motion` by
     never auto-loading animated previews.
   - Fallback: styled CSS "poster" cards that evoke each design's palette and
     type (no screenshots needed, keeps the page zero-build).
   Include a line making the pitch explicit: *"Every one of these is a real,
   working site. Pick a favourite — yours is free."*
4. **Pricing** — a simple table straight from `BUSINESS_PLAN.md`:
   build £0 · hosting £5/month flat · custom domain from £2/month
   (.co.uk/.uk £2, .com £3, .org/.net £3 — "quoted per TLD"). One honest
   comparison line: undercuts typical site builders (£10–£30/month). No
   asterisks, no hidden-fee smallprint — the absence of catches is the brand.
5. **Why it's free / trust section** — brief, plain-English answer to "what's
   the catch?": we profit on the £5 hosting because our infrastructure costs
   are near zero; you can leave any time and keep your domain (you own it).
6. **FAQ** — 5–7 questions: What do I actually pay? How long does it take?
   Can I get changes made? What about my domain? What if I cancel? Use
   `<details>`/`<summary>` (keyboard-accessible for free).
7. **Contact / CTA** — a `mailto:` link and/or simple contact prompt (no
   backend exists — do not build a form that posts nowhere), restating the
   offer once more.
8. **Footer** — pricing one-liner, link to the full prototype gallery
   (`free-prototypes.pages.dev`).

## 6. Technical requirements

- Static, single-file, zero-build: one `index.html` with inline CSS/JS in
  `sites/free/public/`. CDN `<script>` tags allowed but likely unnecessary.
- Responsive from 320 px to ultrawide; no horizontal scroll anywhere.
- Fully keyboard-navigable; visible focus states; skip-link if nav is long.
- `prefers-reduced-motion` honoured for every animation and any live iframe.
- Semantic HTML, one `<h1>`, meta description, Open Graph tags, `lang="en-GB"`.
- Lighthouse-class performance: system-font fallbacks, `font-display:swap`,
  no layout shift from lazy iframes (reserve aspect-ratio boxes).
- Finish by running the `web-design-guidelines` skill checklist against the
  page and fixing what it flags.

## 7. Acceptance checklist

- [ ] Lives at `sites/free/public/index.html` with `site.config.json` filled in.
- [ ] Headline communicates £0 build + £5/month within the first screen.
- [ ] All 12 prototypes showcased with working live links; gallery deployed.
- [ ] Deployment story ("live in days on Cloudflare, we handle everything")
      appears in the How-it-works section.
- [ ] Pricing matches `BUSINESS_PLAN.md` exactly; British English throughout.
- [ ] Distinct from all 12 prototypes; reduced-motion, keyboard, responsive
      checks pass; `web-design-guidelines` review done.
- [ ] Deployed via `node scripts/deploy-site.mjs free` (or deploy noted as
      pending credentials), plus `--prototypes` for the gallery.
- [ ] Committed to `claude/marketing-site-free-builder-a4alnp` with scoped
      messages (e.g. `sites: add FREE marketing site (customer zero)`) and
      pushed with `git push -u origin claude/marketing-site-free-builder-a4alnp`.
