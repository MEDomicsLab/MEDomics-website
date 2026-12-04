// Build-time: read the contributors of the MEDomics repository into src/content/contributors.json.
// One request for the list (most commits first), then one per person for their profile name; if a
// profile request fails, the name from the committed copy is kept. If the list itself cannot be
// fetched, the committed copy is kept whole, so builds stay offline-safe.
// Set GITHUB_TOKEN to avoid the anonymous API rate limit (CI does this).
import { fileURLToPath } from 'node:url';
import { isPerson, normaliseContributors } from './lib/contributors.mjs';
import { REPO, github, keep, readJson, save } from './lib/github.mjs';

const OUT = fileURLToPath(new URL('../src/content/contributors.json', import.meta.url));

try {
  // 100 per page is the API maximum: enough for this repository (paginate if it ever grows past it)
  const list = await github(`repos/${REPO}/contributors?per_page=100`);
  const known = Object.fromEntries(((await readJson(OUT))?.contributors ?? []).map((c) => [c.login, c.name]));
  const names = Object.fromEntries(
    await Promise.all(
      list.filter(isPerson).map(async (c) => {
        try {
          return [c.login, (await github(`users/${encodeURIComponent(c.login)}`)).name];
        } catch {
          return [c.login, known[c.login] ?? null];
        }
      }),
    ),
  );
  await save(OUT, 'contributors', normaliseContributors(list, names));
} catch (err) {
  await keep(OUT, 'contributors', err);
}
