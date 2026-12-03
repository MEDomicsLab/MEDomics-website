import { expect, test } from '@playwright/test';
import { installers } from '../src/lib/release-utils';
import { releases } from './helpers';

test('the download cells point to the latest release’s installers', async ({ page }) => {
  const { latest } = releases();
  const ins = installers(latest);
  await page.goto('/en/download/');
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
  await page.goto('/en/download/');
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
    await page.goto('/en/download/');
    const cells = page.locator('#installers [aria-live] > div');
    await expect(cells.first().locator('h2')).toHaveText('macOS');
    await expect(cells.first()).toHaveClass(/on-blue/);
    await expect(cells.first()).toContainText('Your system');
    await expect(cells.nth(1)).toHaveClass(/bg-raised/);
    await expect(cells.nth(2)).toHaveClass(/bg-raised/);
  });
});

test('the release card on the home page names the latest version', async ({ page }) => {
  const { latest } = releases();
  await page.goto('/en/');
  await expect(page.locator('.hl-dz-card')).toContainText(latest.tag.replace(/^v/, ''));
});
