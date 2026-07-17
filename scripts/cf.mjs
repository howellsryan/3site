// Shared Cloudflare API helpers for the provisioning scripts.
// Requires: CLOUDFLARE_API_TOKEN, CLOUDFLARE_ACCOUNT_ID (env).
// Node 18+, zero dependencies.

const API = "https://api.cloudflare.com/client/v4";

export function env(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return v;
}

export async function cf(method, path, body) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${env("CLOUDFLARE_API_TOKEN")}`,
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok && json.success !== false, json };
}

export function accountPath(rest) {
  return `/accounts/${env("CLOUDFLARE_ACCOUNT_ID")}${rest}`;
}

export function fail(msg, detail) {
  console.error(`✖ ${msg}`);
  if (detail) console.error(JSON.stringify(detail, null, 2));
  process.exit(1);
}

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,54}[a-z0-9])?$/;

export function assertSlug(slug) {
  if (!SLUG_RE.test(slug)) {
    fail(
      `Invalid slug "${slug}". Use 1-56 lowercase letters, digits or hyphens, ` +
        `starting and ending with a letter or digit (it becomes the Pages project name).`
    );
  }
}

// Ensure a Pages project exists; create it via the API if not.
export async function ensurePagesProject(project) {
  const get = await cf("GET", accountPath(`/pages/projects/${project}`));
  if (get.ok) return false; // already existed
  if (get.status !== 404) fail(`Could not check Pages project "${project}"`, get.json);
  const create = await cf("POST", accountPath(`/pages/projects`), {
    name: project,
    production_branch: "main",
  });
  if (!create.ok) fail(`Could not create Pages project "${project}"`, create.json);
  return true; // newly created
}
