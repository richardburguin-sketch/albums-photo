import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { albumWithPhotos, layoutInDb } from './editor-helpers';
import { loadFolder } from './helpers';

async function noSeriousViolation(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter((v) =>
    ['serious', 'critical'].includes(v.impact ?? ''),
  );
  expect(
    blocking.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 160)).join(' | ')}`),
  ).toEqual([]);
}

test.describe('Page editor (J3)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    await loadFolder(page);
    await page.getByRole('button', { name: 'OK' }).click();
  });

  test('E2E-J3-01 auto-fill, spreads, drag a photo onto a box, crop with the mouse', async ({
    page,
  }) => {
    await albumWithPhotos(page, 'Test J3', 12);
    await page.getByRole('button', { name: 'Mettre en page' }).click();
    await noSeriousViolation(page);
    await page.getByRole('button', { name: 'Placer les photos pour moi' }).click();
    await expect(page.getByTestId('toast')).toHaveText('Enregistré, pour toujours.');
    await expect(page.getByTestId('spread-position')).toHaveText('Couverture');

    let layout = (await layoutInDb(page, 'Test J3'))!;
    const placed = layout.pages.flatMap((p) => p.slots.filter(Boolean));
    expect(placed).toHaveLength(12);
    expect((layout.pages.length - 1) % 2).toBe(0);

    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('spread-position')).toHaveText(/^Pages 2–3 sur \d+$/);
    await expect(page.getByTestId('page')).toHaveCount(2);
    // Pages are square
    const box = (await page.getByTestId('page').first().boundingBox())!;
    expect(Math.abs(box.width - box.height)).toBeLessThan(2);
    await noSeriousViolation(page);

    // A new spread, then drag a photo from the panel onto its empty box
    await page.getByRole('button', { name: 'Ajouter une double page' }).click();
    await expect(page.getByTestId('spread-position')).toHaveText(/^Pages 4–5 sur \d+$/);
    const target = page.getByTestId('slot').first();
    await expect(target).toHaveAccessibleName(/vide/);
    const source = page.getByTestId('panel-photo').first();
    const from = (await source.boundingBox())!;
    const to = (await target.boundingBox())!;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + 20, from.y + 20, { steps: 5 });
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 15 });
    await page.mouse.up();
    await expect(target).not.toHaveAccessibleName(/vide/);

    // Crop: zoom with the slider, then drag the picture
    await target.click();
    await page.getByRole('button', { name: 'Recadrer' }).click();
    await page.getByLabel('Zoom').fill('200');
    const area = (await target.boundingBox())!;
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    await page.mouse.down();
    await page.mouse.move(area.x + area.width / 2 - 60, area.y + area.height / 2, { steps: 6 });
    await page.mouse.up();
    await page.getByRole('button', { name: 'Valider le recadrage' }).click();

    layout = (await layoutInDb(page, 'Test J3'))!;
    const crop = layout.pages[3]!.slots[0]!.crop;
    expect(crop.zoom).toBeCloseTo(2);
    expect(crop.x).toBeGreaterThan(0.5);

    // Undo the crop gesture in one step, redo it with the keyboard
    await page.getByRole('button', { name: 'Annuler la dernière action' }).click();
    await expect
      .poll(async () => (await layoutInDb(page, 'Test J3'))!.pages[3]!.slots[0]!.crop.zoom)
      .toBe(1);
    await page.keyboard.press('Control+y');
    await expect
      .poll(async () => (await layoutInDb(page, 'Test J3'))!.pages[3]!.slots[0]!.crop.zoom)
      .toBeCloseTo(2);
  });

  test('E2E-J3-02 the layout survives a reload: templates, crops, captions and title', async ({
    page,
  }) => {
    await albumWithPhotos(page, 'Été', 4);
    await page.getByRole('button', { name: 'Mettre en page' }).click();
    await page.getByRole('button', { name: 'Placer les photos pour moi' }).click();
    await page.getByRole('textbox', { name: "Titre de l'album" }).fill('Notre été');
    await page.getByRole('button', { name: 'Double page suivante' }).click();
    await page.getByRole('button', { name: 'Changer de modèle (page 2)' }).click();
    await noSeriousViolation(page);
    await page
      .getByRole('dialog')
      .getByRole('button', { name: /Une photo et sa légende/ })
      .click();
    await page.getByRole('button', { name: 'Ajouter une légende à la page 2' }).click();
    await page.getByRole('textbox', { name: 'Légende' }).first().fill('La plage');
    await page.getByRole('textbox', { name: 'Légende' }).first().blur();
    await expect(page.getByTestId('unplaced-count')).toHaveText('1 photo non placée');

    await page.reload();
    await page.getByRole('navigation').getByRole('button', { name: 'Été' }).click();
    await page.getByRole('button', { name: 'Mettre en page' }).click();
    await expect(page.getByRole('textbox', { name: "Titre de l'album" })).toHaveValue('Notre été');
    // The album keeps its own name
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Été');
    await page.getByRole('button', { name: 'Double page suivante' }).click();
    await expect(page.getByRole('textbox', { name: 'Légende' }).first()).toHaveValue('La plage');
    await expect(page.getByTestId('unplaced-count')).toHaveText('1 photo non placée');

    // Auto-fill again asks first, then places every photo
    await page
      .getByRole('group', { name: 'Actions de mise en page' })
      .getByRole('button', { name: 'Replacer automatiquement' })
      .click();
    await page.getByRole('dialog').getByRole('button', { name: 'Remplir' }).click();
    await expect(page.getByTestId('unplaced-count')).toHaveText('Toutes les photos sont placées.');
  });

  test('E2E-J4-04 a reload on the editor keeps the saved layout, not the welcome screen (A-J4-01)', async ({
    page,
  }) => {
    await albumWithPhotos(page, 'Recharge', 4);
    await page.getByRole('button', { name: 'Mettre en page' }).click();
    await page.getByRole('button', { name: 'Placer les photos pour moi' }).click();
    await page.getByRole('textbox', { name: "Titre de l'album" }).fill('Notre hiver');
    await page.getByRole('textbox', { name: "Titre de l'album" }).blur();
    await expect(page).toHaveURL(/#\/editor\//);
    await page.reload();
    await expect(page.getByRole('textbox', { name: "Titre de l'album" })).toHaveValue(
      'Notre hiver',
    );
    await expect(page.getByRole('button', { name: 'Placer les photos pour moi' })).toHaveCount(0);
  });

  test('E2E-J3-03 keyboard fixes of v0.5.1 (A-J3-02, A-J3-03, A-J3-04)', async ({ page }) => {
    await albumWithPhotos(page, 'Clavier', 6);
    await page.getByRole('button', { name: 'Mettre en page' }).click();
    await page.getByRole('button', { name: 'Placer les photos pour moi' }).click();

    // A-J3-02: after a click on a thumbnail of the strip, the arrows still change spread
    await page.getByRole('button', { name: /^Pages 2–3 sur/ }).click();
    await expect(page.getByTestId('spread-position')).toHaveText(/^Pages 2–3 sur/);
    await page.keyboard.press('ArrowLeft');
    await expect(page.getByTestId('spread-position')).toHaveText('Couverture');
    await page.keyboard.press('ArrowRight');
    await expect(page.getByTestId('spread-position')).toHaveText(/^Pages 2–3 sur/);
    // The focus follows the spread shown
    await expect(page.locator('.strip__button[aria-current="true"]')).toBeFocused();

    // A-J3-04: the slot actions come right after the chosen page, before the next page
    const firstSlot = page.getByTestId('page').first().getByTestId('slot').first();
    await firstSlot.click();
    const order = await page.evaluate(() => {
      const all = [...document.querySelectorAll<HTMLElement>('button, input, textarea')];
      const change = all.findIndex((e) => e.textContent?.trim() === 'Changer la photo');
      const page3 = all.findIndex(
        (e) => e.getAttribute('aria-label') === 'Changer de modèle (page 3)',
      );
      return { change, page3 };
    });
    expect(order.change).toBeGreaterThan(-1);
    expect(order.change).toBeLessThan(order.page3);

    // A-J3-03: after « Vider la case », the focus stays on the emptied slot
    await page.getByRole('button', { name: 'Vider la case' }).click();
    await expect(firstSlot).toHaveAccessibleName(/vide/);
    await expect(firstSlot).toBeFocused();
  });
});
