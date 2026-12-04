// Turns the GitHub contributors API payload into the shape stored in src/content/contributors.json.
// Kept free of I/O so it can be unit-tested (scripts/__tests__/contributors.test.mjs).

/** People only: GitHub Apps and bot accounts (dependabot[bot], github-actions[bot]…) are not credited. */
export function isPerson(c) {
  return c.type === 'User' && !/\[bot\]$/i.test(c.login);
}

/** A display name, or null when the profile has none (blank names included). */
export function displayName(name) {
  const n = typeof name === 'string' ? name.trim() : '';
  return n || null;
}

/**
 * Keeps the API order (most contributions first). `names` maps logins to the profile names fetched
 * separately (`users/{login}`); a login with no entry gets null, and the page shows the login then.
 */
export function normaliseContributors(raw, names = {}) {
  return raw.filter(isPerson).map((c) => ({
    login: c.login,
    name: displayName(names[c.login]),
    contributions: c.contributions,
  }));
}
