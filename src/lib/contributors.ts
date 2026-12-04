import data from '@/content/contributors.json';
import { en } from '@/content/en';

/** As stored by scripts/fetch-contributors.mjs (validated by scripts/check/contributors.mjs). */
type Fetched = { login: string; name: string | null; contributions: number };

const { names, hidden } = en.about.contributorOverrides;

/**
 * The MEDomics repository's contributors, most commits first, as the About page shows them: the
 * override name if there is one, else the GitHub profile name, else the login. Hidden logins are left out.
 */
export const contributors = (data as { contributors: Fetched[] }).contributors
  .filter((c) => !hidden.includes(c.login))
  .map((c) => ({ login: c.login, name: names[c.login] ?? c.name ?? c.login }));
