import { expect, test } from '@playwright/test';
import { installers } from '../src/lib/release-utils';
import { releases } from './helpers';

test('the download cells point to the latest release’s installers', async ({ page }) => {
  const { latest } = releases();
  const ins = installers(latest);
  await page.goto('/download/');
  await expect(page.locator('#version')).toHaveValue(latest.tag);
  for (const file of [ins.windows, ins.linux, ins.macPkg, ins.macDmg].filter(Boolean)) {
    const link = page.locator(`a[href="${file!.url}"]`);
    await expect(link, file!.name).toBeVisible();
    await expect(link).toHaveAttribute('download', '');
    await expect(page.getByText(file!.name, { exact: false }).first()).toBeVisible();
  }
});

test('the version picker lists every release and swaps the links', async ({ page }) => {
  const { app } = releases();
  await page.goto('/download/');
  await expect(page.locator('#version option')).toHaveCount(app.length);
  const older = app.find((r, i) => i > 0 && installers(r).windows);
  test.skip(!older, 'no older release with a Windows installer');
  await page.locator('#version').selectOption(older!.tag);
  await expect(page.locator(`a[href="${installers(older!).windows!.url}"]`)).toBeVisible();
});

test.describe('the visitor’s OS', () => {
  test.use({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  });

  test('comes first and stands out; the other installers step back', async ({ page }) => {
    await page.goto('/download/');
    const grid = page.locator('#installers [aria-live]');
    // first: a blue card that tilts (the holder never moves; its face carries the look)
    const mine = grid.locator(':scope > [data-tilt]').first().locator('[data-tilt-face]');
    await expect(grid.locator(':scope > *').first()).toHaveAttribute('data-tilt');
    await expect(mine.locator('h2')).toHaveText('macOS');
    await expect(mine).toHaveClass(/contrib-card/);
    await expect(mine).toHaveClass(/on-blue/);
    await expect(mine).toContainText('Your system');
    // the others: raised cells, ruled together beside it
    const others = grid.locator('.bg-raised');
    await expect(others).toHaveCount(2);
    await expect(others.locator('h2')).toHaveText(['Windows', 'Ubuntu']);
  });
});

test('the release card on the home page names the latest version', async ({ page }) => {
  const { latest } = releases();
  await page.goto('/');
  await expect(page.locator('.hl-dz-card')).toContainText(latest.tag.replace(/^v/, ''));
});
