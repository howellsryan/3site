#!/usr/bin/env node
// Scaffold a new customer site from sites/_template.
//
//   node scripts/new-site.mjs <slug> --name "Display Name"
//
// Creates sites/<slug>/ with a stamped wrangler.toml, site.config.json and
// starter public/ directory. Purely local — nothing touches Cloudflare until
// you deploy (scripts/deploy-site.mjs) — so it is safe to run offline and
// review the result before anything goes live.

import { cpSync, existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { assertSlug } from "./cf.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const args = process.argv.slice(2);
const slug = args[0];
const nameIdx = args.indexOf("--name");
const displayName = nameIdx !== -1 ? args[nameIdx + 1] : undefined;

if (!slug || !displayName) {
  console.error('Usage: node scripts/new-site.mjs <slug> --name "Display Name"');
  process.exit(1);
}
assertSlug(slug);
if (slug.startsWith("_")) {
  console.error("Slugs must not start with an underscore.");
  process.exit(1);
}

const src = join(root, "sites", "_template");
const dest = join(root, "sites", slug);
if (existsSync(dest)) {
  console.error(`sites/${slug} already exists — refusing to overwrite.`);
  process.exit(1);
}

cpSync(src, dest, { recursive: true });

const replacements = {
  "{{SLUG}}": slug,
  "{{DISPLAY_NAME}}": displayName,
  "{{CREATED_AT}}": new Date().toISOString(),
  "{{YEAR}}": String(new Date().getFullYear()),
};

function stampDir(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) {
      stampDir(p);
    } else {
      let text = readFileSync(p, "utf8");
      for (const [k, v] of Object.entries(replacements)) text = text.replaceAll(k, v);
      writeFileSync(p, text);
    }
  }
}
stampDir(dest);

// Stamp the generic wrangler template into the site folder.
let wrangler = readFileSync(join(root, "wrangler.template.toml"), "utf8")
  .split("\n")
  .filter((l) => !l.startsWith("#"))
  .join("\n")
  .replace(/^\n+/, "");
for (const [k, v] of Object.entries(replacements)) wrangler = wrangler.replaceAll(k, v);
writeFileSync(join(dest, "wrangler.toml"), `# Wrangler config for customer site "${slug}" (generated).\n${wrangler}`);

console.log(`✔ Scaffolded sites/${slug} for "${displayName}".`);
console.log(`  Next steps:`);
console.log(`    1. Edit sites/${slug}/public/ with the customer's content.`);
console.log(`    2. Deploy:            node scripts/deploy-site.mjs ${slug}`);
console.log(`    3. Custom domain:     node scripts/provision-domain.mjs ${slug} <domain> --create-zone --www`);
