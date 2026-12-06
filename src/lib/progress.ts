import data from '@/content/progress.json';

/** As stored by scripts/fetch-progress.mjs (validated by scripts/check/progress.mjs). */
type Progress = {
  issues: { open: number; closed: number; enhancements: number; bugs: number };
  pulls: { open: number; merged: number };
  milestones: { reached: number; active: number };
};

const stored = data as { fetchedAt: string | null; progress: Progress | null };

/** The MEDomics repository's issue, pull request and milestone counts; null if never fetched. */
export const progress = stored.progress;

/** When the counts last changed (they are re-read at every build), or null. */
export const progressDate = stored.fetchedAt ? new Date(stored.fetchedAt) : null;
