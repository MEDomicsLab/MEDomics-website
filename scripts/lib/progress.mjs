// Turns the GitHub API answers into the project progress stored in src/content/progress.json.
// Kept free of I/O so it can be unit-tested (scripts/__tests__/progress.test.mjs).

/** The issue searches behind each count (GitHub search syntax, the repository added by the fetcher). */
export const QUERIES = {
  issuesOpen: 'is:issue is:open',
  issuesClosed: 'is:issue is:closed',
  enhancements: 'is:issue is:open label:enhancement',
  bugs: 'is:issue is:open label:bug',
  pullsOpen: 'is:pr is:open',
  pullsMerged: 'is:pr is:merged',
};

/** A milestone used as a catch-all bucket rather than a goal: not counted. */
const PLACEHOLDER = /^no milestone$/i;

/**
 * Milestones reached (closed) and in progress (open), counting only real ones: a milestone with no
 * issue at all, or a placeholder bucket, is left out.
 */
export function milestoneCounts(list) {
  const real = list.filter((m) => m.open_issues + m.closed_issues > 0 && !PLACEHOLDER.test(m.title.trim()));
  return {
    reached: real.filter((m) => m.state === 'closed').length,
    active: real.filter((m) => m.state === 'open').length,
  };
}

/** The stored shape, from the search counts (keys of QUERIES) and the milestone counts. */
export function normaliseProgress(counts, milestones) {
  return {
    issues: { open: counts.issuesOpen, closed: counts.issuesClosed, enhancements: counts.enhancements, bugs: counts.bugs },
    pulls: { open: counts.pullsOpen, merged: counts.pullsMerged },
    milestones,
  };
}
