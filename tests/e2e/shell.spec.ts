import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Application shell', () => {
  test('E2E-12 (J0): FR ⇄ EN toggle without reload, choice kept after reload', async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { __loadedAt: number }).__loadedAt = Date.now();
    });
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Votre premier album vous attend.',
    );
    const loadedAt = await page.evaluate(
      () => (window as unknown as { __loadedAt: number }).__loadedAt,
    );

    await page.getByRole('radio', { name: 'Anglais' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Your first album is waiting.',
    );
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    // No page reload happened
    expect(
      await page.evaluate(() => (window as unknown as { __loadedAt: number }).__loadedAt),
    ).toBe(loadedAt);
    // No raw translation key on screen (e.g. "home.title")
    await expect(page.locator('body')).not.toContainText(/\b(app|home|language|footer)\.[a-z]+/);

    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Your first album is waiting.',
    );
  });

  test('CT-02 (E2E): English browser opens in English', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-GB' });
    const page = await context.newPage();
    await page.goto('./');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Your first album is waiting.',
    );
    await context.close();
  });

  test('E2E-13 (J0): no request leaves the application origin', async ({ page, baseURL }) => {
    const origin = new URL(baseURL ?? 'http://localhost:4173').origin;
    const external: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol.startsWith('http') && url.origin !== origin) external.push(request.url());
    });
    await page.goto('./');
    await page.getByRole('radio', { name: 'Anglais' }).click();
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
  });

  test('A11Y-01 (J0): no serious or critical accessibility violation on the home screen', async ({
    page,
  }) => {
    await page.goto('./');
    for (const lang of ['Votre premier album vous attend.', 'Your first album is waiting.']) {
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lang);
      const results = await new AxeBuilder({ page }).analyze();
      const blocking = results.violations.filter((v) =>
        ['serious', 'critical'].includes(v.impact ?? ''),
      );
      expect(blocking.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      if (lang === 'Votre premier album vous attend.')
        await page.getByRole('radio', { name: 'Anglais' }).click();
    }
  });

  test('A11Y-02 (J0): language switch is usable with the keyboard', async ({ page }) => {
    await page.goto('./');
    await page.getByRole('radio', { name: 'Anglais' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Your first album is waiting.',
    );
  });
});
