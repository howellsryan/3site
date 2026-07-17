#!/usr/bin/env node
// CI entry point: figure out which sites changed since the last deploy and
// deploy only those. Also redeploys the prototype gallery when prototypes/
// change.
//
//   node scripts/deploy-changed.mjs            # diff against BASE_SHA or HEAD~1
//   node scripts/deploy-changed.mjs --all      # force-deploy every site
//
// Env: BASE_SHA (optional) — commit to diff against, e.g. the push event's
// "before" SHA. Falls back to HEAD~1.

import { execFileSync, spawnSync } from "node:child_process";
import { readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const all = process.argv.includes("--all");

function listAllSites() {
  return readdirSync(join(root, "sites")).filter(
    (d) => !d.startsWith("_") && existsSync(join(root, "sites", d, "public"))
  );
}

let sites = new Set();
let prototypesChanged = false;

if (all) {
  listAllSites().forEach((s) => sites.add(s));
  prototypesChanged = existsSync(join(root, "prototypes"));
} else {
  const base = process.env.BASE_SHA || "HEAD~1";
  let diff;
  try {
    diff = execFileSync("git", ["diff", "--name-only", `${base}...HEAD`], { cwd: root, encoding: "utf8" });
  } catch {
    // Shallow clone or unknown base: be safe and deploy everything.
    console.log(`Could not diff against ${base}; deploying all sites.`);
    listAllSites().forEach((s) => sites.add(s));
    diff = "";
    prototypesChanged = existsSync(join(root, "prototypes"));
  }
  for (const file of diff.split("\n")) {
    const m = file.match(/^sites\/([^/_][^/]*)\//);
    if (m) sites.add(m[1]);
    if (file.startsWith("prototypes/")) prototypesChanged = true;
    // A template or tooling change should roll out everywhere on request,
    // not implicitly — rerun with --all for that.
  }
}

const targets = [...sites].filter((s) => existsSync(join(root, "sites", s, "public")));
if (targets.length === 0 && !prototypesChanged) {
  console.log("Nothing to deploy.");
  process.exit(0);
}

let failed = [];
for (const slug of targets) {
  console.log(`\n=== Deploying site: ${slug} ===`);
  const res = spawnSync("node", [join(root, "scripts", "deploy-site.mjs"), slug], { stdio: "inherit" });
  if (res.status !== 0) failed.push(slug);
}
if (prototypesChanged) {
  console.log(`\n=== Deploying prototype gallery ===`);
  const res = spawnSync("node", [join(root, "scripts", "deploy-site.mjs"), "--prototypes"], { stdio: "inherit" });
  if (res.status !== 0) failed.push("(prototypes)");
}

if (failed.length) {
  console.error(`\n✖ Failed deploys: ${failed.join(", ")}`);
  process.exit(1);
}
console.log(`\n✔ Deployed ${targets.length} site(s)${prototypesChanged ? " + prototype gallery" : ""}.`);
