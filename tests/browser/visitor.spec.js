import { expect, test } from '@playwright/test';

test('choose and prepare a drink, then play and reset breakfast', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  for (const [category, count] of [['kopi', 16], ['milo', 9], ['others', 12], ['teh', 10]]) {
    await page.locator(`[data-category="${category}"]`).click();
    await expect(page.locator('#menu-list button')).toHaveCount(count);
  }
  const chooser = page.locator('#drink-menu > summary');
  if (await chooser.isVisible() && !(await page.locator('#menu-list').isVisible())) {
    await chooser.click();
  }
  await page.locator('[data-filter="iced"]').click();
  await expect(page.locator('#style-count')).toHaveText('1 style');
  const name = 'Iced Teh';
  await page.locator('#menu-list').getByRole('button', { name: /Iced Teh/ }).click();
  await expect(page.locator('#glass-name')).toHaveText(name);
  await page.locator('#make').click();
  await expect(page.locator('#progress-text')).not.toHaveText('100%');
  await page.locator('#mixed').click();
  await expect(page.locator('#mixed')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('nav a[href="#breakfast"]').click();
  await expect(page).toHaveURL(/#breakfast$/);
  await expect(page.locator('#meal-pairing')).toContainText(name);
  await page.locator('#meal-play').click();
  await expect(page.locator('#meal-status')).toContainText('Step');
  await page.locator('#meal-reset').click();
  await expect(page.locator('#meal-percent')).toHaveText('0%');
  expect(errors).toEqual([]);
});

test('browse all dishes, filter, and open a translated card by keyboard', async ({ page }) => {
  await page.goto('/#food-culture');
  const cards = page.locator('#food-grid details:visible');
  await expect(cards).toHaveCount(23);
  await page.locator('[data-food-filter="sweets"]').click();
  await expect(cards).toHaveCount(2);
  const card = page.locator('#food-chendol');
  const summary = card.locator('summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveAttribute('open', '');
  await expect(card.locator('.food-story')).toContainText('gula melaka');
  for (const [language, title] of [['zh', '煎蕊'], ['ja', 'チェンドル']]) {
    await page.locator(`[data-language="${language}"]`).click();
    await expect(card.locator('h3')).toHaveText(title);
    await expect(cards).toHaveCount(2);
  }
  await summary.focus();
  await page.keyboard.press('Space');
  await expect(card).not.toHaveAttribute('open', '');
  await page.locator('[data-food-filter="all"]').click();
  await expect(cards).toHaveCount(23);
});

test('drink preview starts in view and translated navigation fits the screen', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip/i });
  await expect(skip).toBeFocused();
  const target = await skip.getAttribute('href');
  await page.keyboard.press('Enter');
  await expect(page.locator(target)).toBeFocused();
  await page.evaluate(() => window.scrollTo(0, 0));
  const preview = page.locator('#scene canvas');
  await expect(preview).toBeVisible();
  const bounds = await preview.boundingBox();
  expect(bounds.y).toBeLessThan(page.viewportSize().height);
  if (testInfo.project.name === 'phone') {
    const firstDish = page.locator('#food-grid details').first();
    expect((await firstDish.boundingBox()).height).toBeLessThan(page.viewportSize().height / 3);
    await page.setViewportSize({ width: 320, height: 700 });
  }
  for (const lang of ['en', 'zh', 'ja']) {
    await page.locator(`[data-language="${lang}"]`).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await expect(page.locator('nav a[href="#food-culture"]')).toBeVisible();
  }
});
