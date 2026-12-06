// Build-time: count the MEDomics repository's issues, pull requests and milestones into
// src/content/progress.json, for the progress cards of the Ongoing page. One search per count (six,
// under the anonymous search limit of ten a minute) and one request for the milestones. If any of
// them fails, the committed copy is kept whole, so builds stay offline-safe.
// Set GITHUB_TOKEN to avoid the anonymous API rate limit (CI does this).
import { fileURLToPath } from 'node:url';
import { QUERIES, milestoneCounts, normaliseProgress } from './lib/progress.mjs';
import { REPO, github, keep, save } from './lib/github.mjs';

const OUT = fileURLToPath(new URL('../src/content/progress.json', import.meta.url));

/** The number of issues or pull requests a search matches (per_page=1: only the total is read). */
const count = async (q) => (await github(`search/issues?q=${encodeURIComponent(`repo:${REPO} ${q}`)}&per_page=1`)).total_count;

try {
  const counts = {};
  // one after the other: the search API frowns on bursts
  for (const [key, q] of Object.entries(QUERIES)) counts[key] = await count(q);
  // 100 per page is the API maximum: enough for this repository (paginate if it ever grows past it)
  const milestones = await github(`repos/${REPO}/milestones?state=all&per_page=100`);
  await save(OUT, 'progress', normaliseProgress(counts, milestoneCounts(milestones)));
} catch (err) {
  // no committed copy: null, and the page leaves the progress cards out
  await keep(OUT, 'progress', err, null);
}
