import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { loadFolder } from './helpers';

// Jalon J1.5 – design system Ambrea
test.describe('Design system Ambrea', () => {
  test('RM-DS-01 (E2E part): Ambrea name, untranslated tagline, favicon and theme colour', async ({
    page,
  }) => {
    await page.goto('./');
    await expect(page).toHaveTitle('Ambrea');
    await expect(page.getByRole('banner').getByRole('img', { name: 'Ambrea' })).toBeVisible();
    await expect(page.locator('.home__tagline')).toHaveText('Every moment, forever.');
    await page.getByRole('radio', { name: 'Anglais' }).click();
    await expect(page.locator('.home__tagline')).toHaveText('Every moment, forever.');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#FDFDFC');
    const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
    expect((await page.request.get(new URL(favicon!, page.url()).href)).ok()).toBe(true);
  });

  test('fonts are self-hosted and loaded (Fraunces for titles, Inter for the text)', async ({
    page,
  }) => {
    await page.goto('./');
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready;
      const h1 = getComputedStyle(document.querySelector('h1')!).fontFamily;
      const body = getComputedStyle(document.body).fontFamily;
      return {
        h1,
        body,
        fraunces: document.fonts.check('600 40px "Fraunces Variable"'),
        inter: document.fonts.check('400 17px "Inter Variable"'),
      };
    });
    expect(fonts.h1).toContain('Fraunces Variable');
    expect(fonts.body).toContain('Inter Variable');
    expect(fonts.fraunces && fonts.inter).toBe(true);
  });

  test('A11Y-03: AA contrast on the home, the library and the large view', async ({ page }) => {
    const contrast = async () => {
      const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(results.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')))).toEqual([]);
    };
    await page.goto('./');
    await contrast();
    await loadFolder(page);
    await contrast();
    await page.locator('.tile__img').first().dblclick(); // D-18
    await expect(page.getByRole('dialog')).toBeVisible();
    await contrast();
  });
});
