// Shared by the build-time GitHub fetchers (scripts/fetch-*.mjs): one GET helper, and offline-safe
// writers. Set GITHUB_TOKEN to avoid the anonymous API rate limit (CI does this).
import { readFile, writeFile } from 'node:fs/promises';

/** The MEDomics application repository, the source of the site's releases and contributors. */
export const REPO = 'MEDomicsLab/MEDomics';

/** GET a GitHub REST API path (`repos/…`, `users/…`) and return its JSON. Throws on any non-2xx status. */
export async function github(path) {
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'medomics-site-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(`https://api.github.com/${path}`, { headers });
  if (!res.ok) throw new Error(`GitHub API ${res.status} on ${path}`);
  return res.json();
}

/** The parsed JSON file, or null when it is missing or unreadable. */
export function readJson(file) {
  return readFile(file, 'utf8')
    .then(JSON.parse)
    .catch(() => null);
}

/**
 * Writes `{ fetchedAt, [key]: items }`, unless the items are unchanged: local builds then keep the
 * working tree clean (fetchedAt only moves when the data does). `items` is a list, or one object.
 */
export async function save(file, key, items) {
  const what = Array.isArray(items) ? `${items.length} ${key}` : key;
  const previous = await readJson(file);
  if (previous && JSON.stringify(previous[key]) === JSON.stringify(items)) {
    console.log(`[${key}] ${what}, unchanged`);
    return;
  }
  await writeFile(file, JSON.stringify({ fetchedAt: new Date().toISOString(), [key]: items }, null, 2) + '\n');
  console.log(`[${key}] ${what} written`);
}

/**
 * When the API cannot be reached: keep the committed copy, or write `empty` (an empty list unless
 * given) so the build still works.
 */
export async function keep(file, key, err, empty = []) {
  try {
    await readFile(file);
    console.warn(`[${key}] fetch failed (${err.message}); keeping committed copy`);
  } catch {
    await writeFile(file, JSON.stringify({ fetchedAt: null, [key]: empty }, null, 2) + '\n');
    console.warn(`[${key}] fetch failed (${err.message}); wrote empty fallback`);
  }
}
