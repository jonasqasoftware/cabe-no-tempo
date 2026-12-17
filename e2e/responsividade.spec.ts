import { expect, test } from './fixtures';

const VIEWPORTS = [
  { name: 'celular pequeno', width: 320, height: 640 },
  { name: 'celular', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1366, height: 768 },
];

test.describe('Responsividade', () => {
  // Executa só no projeto desktop: os viewports são definidos explicitamente.
  test.skip(({ isMobile }) => isMobile, 'Viewports explícitos no projeto desktop.');

  for (const vp of VIEWPORTS) {
    test(`${vp.name} (${vp.width}px): sem rolagem horizontal e conteúdo visível`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      await expect(page.getByLabel('Próximo compromisso')).toBeVisible();
      await expect(page.getByTestId('deadline')).toBeVisible();
      await expect(page.getByTestId('restaurant-card').first()).toBeVisible();
    });
  }

  test('alvos de toque dos atalhos têm pelo menos 44×44 px no celular', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    const boxes = await page
      .getByRole('group', { name: 'Atalhos de tempo de refeição' })
      .getByRole('button')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => [r.width, r.height]));
    for (const [w, h] of boxes) {
      expect(w).toBeGreaterThanOrEqual(44);
      expect(h).toBeGreaterThanOrEqual(44);
    }
  });
});

test('layout mobile emulado (Pixel 7) renderiza a lista completa', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Somente no projeto mobile.');
  await page.goto('/');
  await expect(page.getByTestId('restaurant-card')).toHaveCount(8);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
