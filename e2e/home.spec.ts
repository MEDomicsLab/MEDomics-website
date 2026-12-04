import { expect, test, type Page } from '@playwright/test';
import { scrollToY, settle } from './helpers';

/**
 * Scroll budget of the pinned hero, in viewport heights (src/components/sections/home/HeroLayers.tsx):
 * the hero exits over 0 → 1, the layers play in at 1, and the pin releases at 1.3.
 */
const LANDED = 1.15;

async function pinStart(page: Page) {
  return page.evaluate(() => {
    const pin = document.querySelector('.hl')!;
    return pin.getBoundingClientRect().top + window.scrollY - document.querySelector('header')!.offsetHeight;
  });
}

const states = (page: Page) => page.locator('.layer-item').evaluateAll((items) => items.map((li) => li.getAttribute('data-state')));
const plates = (page: Page) => page.locator('.hl-stack .iso-plate').evaluateAll((els) => els.map((g) => g.getAttribute('data-state')));
const CLOSED = ['closed', 'closed', 'closed', 'closed'];

test.describe('pinned hero → layers accordion (desktop, full motion)', () => {
  test('the hero exit hands over to the layers, all closed, and scrolling back reverses it', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await expect(page.locator('.hl')).toHaveClass(/is-pinned/);
    const start = await pinStart(page);
    const vh = await page.evaluate(() => window.innerHeight);

    await scrollToY(page, start + LANDED * vh);
    await expect(page.locator('.hl')).toHaveAttribute('data-in', 'true');
    // scrolling never opens a layer
    await expect.poll(() => states(page)).toEqual(CLOSED);
    await expect.poll(() => plates(page)).toEqual(['top', 'out', 'out', 'out']);
    await scrollToY(page, start);
    await expect(page.locator('.hl')).toHaveAttribute('data-in', 'false');
  });

  test('hovering a layer opens it and stacks its plate; it stays open until another is hovered', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await scrollToY(page, (await pinStart(page)) + LANDED * (await page.evaluate(() => window.innerHeight)));
    await expect(page.locator('.hl')).toHaveAttribute('data-in', 'true');
    const items = page.locator('.layer-item');

    await items.nth(2).getByRole('button').hover();
    await expect.poll(() => states(page)).toEqual(['closed', 'closed', 'open', 'closed']);
    await expect.poll(() => plates(page)).toEqual(['ghost', 'ghost', 'top', 'out']);
    await expect(items.nth(2).getByRole('button')).toHaveAttribute('aria-expanded', 'true');

    await page.mouse.move(1, 1); // off the accordion: the layer stays open
    await expect.poll(() => states(page)).toEqual(['closed', 'closed', 'open', 'closed']);

    await items.nth(0).getByRole('button').hover();
    await expect.poll(() => states(page)).toEqual(['open', 'closed', 'closed', 'closed']);
    await expect.poll(() => plates(page)).toEqual(['top', 'out', 'out', 'out']);
  });
});

test.describe('without the pin (reduced motion)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('every layer is reachable as a plain accordion', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.hl')).not.toHaveClass(/is-pinned/);
    const items = page.locator('.layer-item');
    await expect(items).toHaveCount(4);
    await expect.poll(() => states(page)).toEqual(CLOSED);
    await items.nth(2).getByRole('button').click();
    await expect(items.nth(2)).toHaveAttribute('data-state', 'open');
    await expect(items.nth(2).getByRole('button')).toHaveAttribute('aria-expanded', 'true');
  });
});

/** Visible stage of the hero pipeline scene (the other layout is hidden). */
const stage = (page: Page) => page.locator('.hl-scene .ps-stage').filter({ visible: true });
const opacity = (page: Page, selector: string) =>
  stage(page)
    .locator(selector)
    .evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).opacity) * (getComputedStyle(e).visibility === 'hidden' ? 0 : 1)));

test.describe('hero pipeline scene', () => {
  test('plays in view, ends on the results, and rewinds when it leaves', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/');
    await settle(page);
    await page.locator('.hl-scene .ps').scrollIntoViewIfNeeded();
    // the nodes are dropped one by one…
    await expect.poll(() => opacity(page, '[data-node]'), { timeout: 10_000 }).toContain(1);
    // …then all of them run and the results panel shows the metrics
    await expect.poll(() => opacity(page, '.ps-done'), { timeout: 25_000 }).toEqual([1, 1, 1, 1, 1, 1, 1]);
    await expect.poll(() => opacity(page, '.ps-metric'), { timeout: 8_000 }).not.toContain(0);
    // leaving the viewport rewinds it, so the next visit plays it again
    await scrollToY(page, await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight));
    await expect.poll(() => opacity(page, '[data-node]')).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('shows the finished experiment as a still image', async ({ page }) => {
      await page.goto('/');
      await page.locator('.hl-scene .ps').scrollIntoViewIfNeeded();
      expect(await opacity(page, '[data-node]')).toEqual([1, 1, 1, 1, 1, 1, 1]);
      expect(await opacity(page, '.ps-metric')).not.toContain(0);
      await expect(page.locator('.hl-scene .ps')).toHaveAttribute('role', 'img');
      await expect(page.locator('.hl-scene .ps')).toHaveAttribute('aria-label', /ROC curve/);
    });
  });
});

test.describe('ambient animations', () => {
  test('the ecosystem tree carries pixels that move along its branches', async ({ page }) => {
    await page.goto('/ecosystem/');
    await settle(page);
    await page.locator('#packages [data-branch]').first().scrollIntoViewIfNeeded();
    const positions = () =>
      page
        .locator('.tree-pulse')
        .evaluateAll((els) => els.filter((e) => getComputedStyle(e).visibility === 'visible').map((e) => e.style.transform));
    await expect.poll(async () => (await positions()).length).toBeGreaterThan(0);
    const first = await positions();
    await expect.poll(positions).not.toEqual(first);
  });

  test('the workflow particle fans animate', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    const canvas = page.locator('#workflow canvas');
    await canvas.scrollIntoViewIfNeeded();
    const frame = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await frame();
    await expect.poll(frame).not.toBe(first);
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('the tree has no moving pixels and the fans hold still', async ({ page }) => {
      await page.goto('/ecosystem/');
      await settle(page);
      await page.locator('#packages').scrollIntoViewIfNeeded();
      await expect(page.locator('.tree-pulse')).toHaveCount(0);
      await page.goto('/');
      await settle(page);
      const canvas = page.locator('#workflow canvas');
      await canvas.scrollIntoViewIfNeeded();
      const first = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
      await page.waitForTimeout(600);
      expect(await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())).toBe(first);
    });
  });
});

test('the community board and the footer strip carry logo-coloured pixels; the 404 board stays plain', async ({ page }) => {
  const coloured = (selector: string) =>
    page.locator(selector).evaluateAll((els) => els.filter((e) => e.getAttribute('fill')?.startsWith('var(--acc-')).length);
  await page.goto('/');
  const board = await coloured('#community svg rect');
  const footer = await coloured('footer svg rect');
  const total = await page.locator('#community svg rect').count();
  expect(board).toBeGreaterThan(0);
  expect(board / total).toBeLessThan(0.25); // accents, not a new main colour
  expect(footer).toBeGreaterThan(0);
  await page.goto('/this-page-does-not-exist/');
  expect(await coloured('svg rect')).toBe(0);
});

test.describe('hero falling blocks (corner under the arrow)', () => {
  test.use({ reducedMotion: 'reduce' });
  test('a few blocks take a logo colour', async ({ page }) => {
    await page.goto('/');
    const canvas = page.locator('.hl-blocks canvas:not(.dz-canvas)');
    await expect(canvas).toBeVisible();
    const logoPixels = () =>
      canvas.evaluate((c: HTMLCanvasElement) => {
        const css = getComputedStyle(c);
        const logo = ['green', 'blue', 'orange', 'red', 'yellow'].map((k) => {
          const h = css.getPropertyValue(`--acc-${k}`).trim();
          return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
        });
        const d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 16)
          if (logo.some((l) => Math.abs(l[0] - d[i]) + Math.abs(l[1] - d[i + 1]) + Math.abs(l[2] - d[i + 2]) < 12)) n++;
        return n;
      });
    await expect.poll(logoPixels).toBeGreaterThan(0);
  });
});
