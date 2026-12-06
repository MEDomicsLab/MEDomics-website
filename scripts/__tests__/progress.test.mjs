import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUERIES, milestoneCounts, normaliseProgress } from '../lib/progress.mjs';

const milestone = (title, state, open_issues, closed_issues) => ({ title, state, open_issues, closed_issues });

test('milestoneCounts splits reached and in-progress milestones', () => {
  const out = milestoneCounts([
    milestone('V1', 'closed', 0, 40),
    milestone('Input Module', 'closed', 0, 27),
    milestone('V2', 'open', 14, 0),
    milestone('UX/UI Improvements', 'open', 11, 5),
  ]);
  assert.deepEqual(out, { reached: 2, active: 2 });
});

test('milestoneCounts leaves out empty milestones and the catch-all bucket', () => {
  const out = milestoneCounts([
    milestone('Milestone to the future', 'open', 0, 0),
    milestone('Old empty goal', 'closed', 0, 0),
    milestone(' No Milestone ', 'open', 2, 1),
    milestone('V2', 'open', 14, 0),
  ]);
  assert.deepEqual(out, { reached: 0, active: 1 });
});

test('normaliseProgress groups the counts by kind', () => {
  const counts = { issuesOpen: 122, issuesClosed: 244, enhancements: 15, bugs: 6, pullsOpen: 2, pullsMerged: 175 };
  assert.deepEqual(normaliseProgress(counts, { reached: 9, active: 6 }), {
    issues: { open: 122, closed: 244, enhancements: 15, bugs: 6 },
    pulls: { open: 2, merged: 175 },
    milestones: { reached: 9, active: 6 },
  });
});

test('every count normaliseProgress reads has a query', () => {
  for (const key of ['issuesOpen', 'issuesClosed', 'enhancements', 'bugs', 'pullsOpen', 'pullsMerged']) {
    assert.equal(typeof QUERIES[key], 'string', key);
  }
});
