import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { releases } from './helpers';

type Progress = {
  issues: { open: number; closed: number };
  pulls: { merged: number };
  milestones: { reached: number };
} | null;

/** Same data as src/lib/progress.ts. */
const progress = (JSON.parse(readFileSync('src/content/progress.json', 'utf8')) as { progress: Progress }).progress;

test('the project progress cards show the GitHub counts, and open the matching lists', async ({ page }) => {
  test.skip(!progress, 'no progress fetched: the cards are left out');
  const { app } = releases();
  await page.goto('/ongoing/');
  const cards = page.locator('main [data-tilt-face][data-cc]');
  await expect(cards).toHaveCount(5);
  // each number is read once, as plain text (the rolling digits are hidden from screen readers)
  const values = [progress!.issues.closed, progress!.issues.open, progress!.pulls.merged, progress!.milestones.reached, app.length];
  for (const [i, v] of values.entries()) {
    await expect(cards.nth(i).locator('.sr-only').first()).toHaveText(v.toLocaleString('en-US'));
  }
  // the numbers roll once in view, then settle
  await expect(cards.first().locator('.roll')).toHaveAttribute('data-state', 'done', { timeout: 5000 });
  // every card is a link to GitHub, opening in a new tab
  const links = page.locator('main a[data-tilt]').filter({ has: page.locator('[data-cc]') });
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', /^https:\/\/github\.com\/MEDomicsLab\/MEDomics\//);
    await expect(link).toHaveAttribute('target', '_blank');
  }
});
