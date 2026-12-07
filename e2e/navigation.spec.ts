import { expect, test, type Page } from '@playwright/test';
import { scrollToY, settle } from './helpers';

const header = (page: Page) => page.locator('header');

test.describe('desktop header', () => {
  test('the Platform menu lists the page top and every section, and closes with Escape', async ({ page }) => {
    await page.goto('/about/');
    await settle(page);
    await header(page).getByRole('link', { name: 'Platform', exact: true }).hover();
    const panel = page.locator('.nm-viewport');
    for (const anchor of ['overview', 'design', 'development', 'collaborate', 'deployment', 'files', 'tools']) {
      await expect(panel.locator(`a[href="/platform/#${anchor}"]`)).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(panel.locator('a[href="/platform/#design"]')).toBeHidden();
  });

  test('clicking Platform or Ecosystem in the bar opens its page', async ({ page }) => {
    for (const [name, path] of [
      ['Platform', /\/platform\/$/],
      ['Ecosystem', /\/ecosystem\/$/],
    ] as const) {
      await page.goto('/about/');
      await settle(page);
      await header(page).getByRole('link', { name, exact: true }).click();
      await expect(page).toHaveURL(path);
    }
  });

  test('every menu link leads to an existing page and section', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const targets = new Set<string>();
    for (const [name, first] of [
      ['Platform', '/platform/#design'],
      ['Ecosystem', '/ecosystem/#packages'],
    ]) {
      // the menu opens on hover after a short delay: wait for it before reading its links
      await header(page).getByRole('link', { name, exact: true }).hover();
      await expect(page.locator(`.nm-viewport a[href="${first}"]`)).toBeVisible();
      for (const h of await page.locator('.nm-viewport a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) targets.add(h);
      await page.keyboard.press('Escape');
    }
    expect(targets.size).toBeGreaterThan(10);
    for (const t of targets) {
      const [path, hash] = t.split('#');
      await page.goto(path);
      if (hash) await expect(page.locator(`[id="${hash}"]`), t).toHaveCount(1);
    }
  });

  test('the Resources menu only holds external links, each opening in a new tab', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await header(page).getByRole('button', { name: 'Resources' }).click();
    const panel = page.locator('.nm-viewport');
    await expect(panel.getByRole('link', { name: /Discord/ })).toBeVisible();
    await expect(panel.getByRole('link', { name: /Project board/ })).toBeVisible();
    for (const a of await panel.locator('a').all()) {
      await expect(a).toHaveAttribute('target', '_blank');
      await expect(a).toHaveAttribute('href', /^https:/);
    }
  });

  test('a #hash link from another page lands on its section', async ({ page }) => {
    await page.goto('/about/');
    await settle(page);
    await header(page).getByRole('link', { name: 'Platform', exact: true }).hover();
    await page
      .locator('.nm-viewport')
      .getByRole('link', { name: /^File types/ })
      .click();
    await expect(page).toHaveURL(/\/platform\/#files$/);
    await expect
      .poll(() => page.evaluate(() => Math.round(document.getElementById('files')!.getBoundingClientRect().top)), { timeout: 8_000 })
      .toBeLessThan(120);
  });

  test('the Ecosystem menu leads to the page and to each of its sections', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await header(page).getByRole('link', { name: 'Ecosystem', exact: true }).hover();
    const panel = page.locator('.nm-viewport');
    await expect(panel.locator('a[href="/ecosystem/"]')).toBeVisible();
    for (const anchor of ['packages', 'plugins', 'tools']) {
      await expect(panel.locator(`a[href="/ecosystem/#${anchor}"]`)).toBeVisible();
    }
    await panel.locator('a[href="/ecosystem/#plugins"]').click();
    await expect(page).toHaveURL(/\/ecosystem\/#plugins$/);
    await expect
      .poll(() => page.evaluate(() => Math.round(document.getElementById('plugins')!.getBoundingClientRect().top)), { timeout: 8_000 })
      .toBeLessThan(120);
  });

  test('the home page table of contents follows the scroll and leads to each section', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const toc = page.getByRole('navigation', { name: 'Home page sections' });
    await expect(page.locator('.hl')).toHaveClass(/is-pinned/);
    await toc.hover();
    await toc.getByRole('link', { name: 'Layers' }).click();
    await expect.poll(() => page.locator('.hl').getAttribute('data-in'), { timeout: 10_000 }).toBe('true');
    await toc.hover();
    await toc.getByRole('link', { name: 'FAQ' }).click();
    await expect
      .poll(() => page.evaluate(() => Math.round(document.getElementById('faq')!.getBoundingClientRect().top)), { timeout: 8_000 })
      .toBeLessThan(120);
    await expect(toc.getByRole('link', { name: 'FAQ' })).toHaveAttribute('aria-current', 'location');
  });

  test('header links navigate and the new page opens at the top', async ({ page }) => {
    await page.goto('/platform/');
    await settle(page);
    await scrollToY(page, 1500);
    await header(page).getByRole('link', { name: 'About', exact: true }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(header(page).getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page');

    await header(page)
      .getByRole('link', { name: /^Ongoing/ })
      .click();
    await expect(page).toHaveURL(/\/ongoing\/$/);

    await header(page).locator('a.nav-cta').click();
    await expect(page).toHaveURL(/\/download\/$/);
    await expect(page.locator('main h1')).toBeVisible();
  });

  test('footer links open their page at the top', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.locator('footer').getByRole('link', { name: 'Platform', exact: true }).click();
    await expect(page).toHaveURL(/\/platform\/$/);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('the header switches to its blue palette over blue sections', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    // the pinned hero adds its scroll length once it has set up: measure after that
    await expect(page.locator('.hl')).toHaveClass(/is-pinned/);
    const html = page.locator('html');
    /** Puts the top of a section 40px under the header's bottom edge. */
    const under = async (selector: string) => {
      const target = () =>
        page.evaluate((sel) => {
          const top = document.querySelector(sel)!.getBoundingClientRect().top + window.scrollY;
          return Math.round(top - document.querySelector('header')!.offsetHeight + 40);
        }, selector);
      await scrollToY(page, await target());
      // re-measure once scrolled (images and reveals above can still shift the section)
      await scrollToY(page, await target());
    };
    await under('#contribute');
    await expect(html).toHaveAttribute('data-nav-on-blue', '');
    await under('#faq');
    await expect(html).not.toHaveAttribute('data-nav-on-blue', '');
  });

  test('the skip link is the first focusable element and targets the main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute('href', '#main');
    await expect(page.locator('#main')).toHaveCount(1);
  });
});

test.describe('phone menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens a sheet with every destination and closes back onto its trigger', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const trigger = page.getByRole('button', { name: 'Open menu' });
    await trigger.click();
    const sheet = page.getByRole('dialog');
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Platform' }).click();
    await expect(sheet.locator('a[href="/platform/#design"]')).toBeVisible();
    await sheet.getByRole('button', { name: 'About' }).click();
    await expect(sheet.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about/');
    await sheet.getByRole('button', { name: 'Ecosystem' }).click();
    await expect(sheet.locator('a[href="/ecosystem/"]')).toBeVisible();
    await expect(sheet.locator('a[href="/ecosystem/#plugins"]')).toBeVisible();
    await expect(sheet.getByRole('link', { name: 'Download' }).last()).toBeVisible();
    for (const name of [/^GitHub/, /^Documentation/]) {
      await expect(sheet.getByRole('link', { name })).toHaveAttribute('target', '_blank');
    }
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('following a link closes the sheet', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('dialog').getByRole('link', { name: 'Download', exact: true }).last().click();
    await expect(page).toHaveURL(/\/download\/$/);
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
