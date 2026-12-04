// Build-time: read public GitHub releases into src/content/releases.json.
// If the network is unavailable, the committed copy is kept, so builds stay offline-safe.
// Set GITHUB_TOKEN to avoid the anonymous API rate limit (CI does this).
import { fileURLToPath } from 'node:url';
import { normalise } from './lib/releases.mjs';
import { REPO, github, keep, save } from './lib/github.mjs';

const OUT = fileURLToPath(new URL('../src/content/releases.json', import.meta.url));

try {
  await save(OUT, 'releases', normalise(await github(`repos/${REPO}/releases?per_page=100`)));
} catch (err) {
  await keep(OUT, 'releases', err);
}
