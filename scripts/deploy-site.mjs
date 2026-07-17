#!/usr/bin/env node
// Deploy one customer site (or the prototype gallery) to Cloudflare Pages
// via Direct Upload. Creates the Pages project on first deploy.
//
//   node scripts/deploy-site.mjs <slug>          # deploys sites/<slug>/public
//   node scripts/deploy-site.mjs --prototypes    # deploys prototypes/ gallery
//
// Requires: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID. Uses npx wrangler,
// so no global install is needed. Direct Upload deploys do NOT consume the
// Pages CI build quota — only git-integrated builds do.

import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { assertSlug, ensurePagesProject, fail } from "./cf.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PROTOTYPES_PROJECT = process.env.PROTOTYPES_PROJECT || "3site-prototypes";

const arg = process.argv[2];
if (!arg) {
  console.error("Usage: node scripts/deploy-site.mjs <slug> | --prototypes");
  process.exit(1);
}

let project, dir;
if (arg === "--prototypes") {
  project = PROTOTYPES_PROJECT;
  dir = join(root, "prototypes");
} else {
  assertSlug(arg);
  project = arg;
  dir = join(root, "sites", arg, "public");
}

if (!existsSync(dir)) fail(`Nothing to deploy: ${dir} does not exist.`);

const created = await ensurePagesProject(project);
if (created) console.log(`✔ Created Pages project "${project}".`);

const res = spawnSync(
  "npx",
  ["--yes", "wrangler@4", "pages", "deploy", dir, "--project-name", project, "--branch", "main", "--commit-dirty=true"],
  { stdio: "inherit", cwd: root, env: process.env }
);
if (res.status !== 0) fail(`wrangler pages deploy failed for "${project}".`);

console.log(`✔ Deployed "${project}" → https://${project}.pages.dev`);
