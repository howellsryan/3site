#!/usr/bin/env node
// Attach a custom domain to a customer's Pages project, optionally creating
// the DNS zone in our Cloudflare account first.
//
//   node scripts/provision-domain.mjs <slug> <domain> [--create-zone] [--www]
//
//   --create-zone  Add the domain as a (free-plan) zone in our account and
//                  print the nameservers the customer/registrar must be set to.
//                  Skip this if the zone is already in the account.
//   --www          Also attach and point www.<domain>.
//
// When the zone lives in our account, this script also creates the proxied
// CNAME records pointing at <slug>.pages.dev, so the domain goes live as soon
// as nameservers propagate. Requires an API token with Pages:Edit, Zone:Edit,
// DNS:Edit.

import { cf, accountPath, env, fail, assertSlug } from "./cf.mjs";

const [slug, domain] = process.argv.slice(2);
const flags = new Set(process.argv.slice(4));
if (!slug || !domain) {
  console.error("Usage: node scripts/provision-domain.mjs <slug> <domain> [--create-zone] [--www]");
  process.exit(1);
}
assertSlug(slug);
if (!/^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z0-9-]{1,63})+$/i.test(domain) || domain.startsWith("www.")) {
  fail(`"${domain}" does not look like an apex domain (pass the bare domain; use --www for the www host).`);
}

const project = slug;
const hosts = flags.has("--www") ? [domain, `www.${domain}`] : [domain];

// 1. Zone: create if requested, else look it up.
let zone = null;
if (flags.has("--create-zone")) {
  const create = await cf("POST", "/zones", {
    name: domain,
    account: { id: env("CLOUDFLARE_ACCOUNT_ID") },
    type: "full",
  });
  if (create.ok) {
    zone = create.json.result;
    console.log(`✔ Created zone ${domain}.`);
  } else if (JSON.stringify(create.json).includes("already exists")) {
    console.log(`• Zone ${domain} already exists — continuing.`);
  } else {
    fail(`Could not create zone ${domain}`, create.json);
  }
}
if (!zone) {
  const list = await cf("GET", `/zones?name=${encodeURIComponent(domain)}`);
  zone = list.ok ? list.json.result?.[0] ?? null : null;
}

// 2. Attach custom domain(s) to the Pages project.
for (const host of hosts) {
  const add = await cf("POST", accountPath(`/pages/projects/${project}/domains`), { name: host });
  if (add.ok) {
    console.log(`✔ Attached ${host} to Pages project "${project}".`);
  } else if (add.status === 409 || JSON.stringify(add.json).includes("already")) {
    console.log(`• ${host} already attached to "${project}".`);
  } else {
    fail(`Could not attach ${host} to "${project}"`, add.json);
  }
}

// 3. DNS records (only possible when the zone is in our account).
if (zone) {
  for (const host of hosts) {
    const rec = await cf("POST", `/zones/${zone.id}/dns_records`, {
      type: "CNAME",
      name: host,
      content: `${project}.pages.dev`,
      proxied: true,
      comment: `3site hosting -> Pages project ${project}`,
    });
    if (rec.ok) {
      console.log(`✔ DNS: ${host} CNAME → ${project}.pages.dev (proxied).`);
    } else if (JSON.stringify(rec.json).includes("already exists")) {
      console.log(`• DNS record for ${host} already exists — left untouched.`);
    } else {
      fail(`Could not create DNS record for ${host}`, rec.json);
    }
  }
  if (zone.name_servers?.length) {
    console.log(`\nIf the domain's registrar is not already using these nameservers, set them to:`);
    for (const ns of zone.name_servers) console.log(`  ${ns}`);
  }
  console.log(`\nDone. The site will be live at https://${domain} once nameservers/DNS propagate.`);
} else {
  console.log(`\nZone for ${domain} is not in this Cloudflare account.`);
  console.log(`Ask the customer to add a CNAME: ${hosts.join(", ")} → ${project}.pages.dev`);
  console.log(`(Apex CNAMEs need a provider with CNAME flattening; otherwise move the zone to Cloudflare with --create-zone.)`);
}

console.log(`\nReminder: record the domain and agreed monthly price in sites/${slug}/site.config.json.`);
