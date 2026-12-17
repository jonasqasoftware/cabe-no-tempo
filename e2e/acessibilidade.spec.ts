import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function audit(page: import('@playwright/test').Page) {
  // Audita o estado estável: durante a View Transition os elementos ficam
  // semitransparentes por ~260 ms, o que geraria falsos positivos de contraste.
  await page.waitForFunction(() => document.getAnimations().length === 0);
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nó(s)`);
  expect(summary, summary.join('\n')).toEqual([]);
}

test.describe('Acessibilidade (axe-core, WCAG 2.2 AA)', () => {
  test('estado inicial sem violações', async ({ page }) => {
    await page.goto('/');
    await audit(page);
  });

  test('com detalhamento aberto sem violações', async ({ page }) => {
    await page.goto('/');
    await page.getByText('Como calculamos').first().click();
    await audit(page);
  });

  test('estado de erro sem violações', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Próximo compromisso').fill('10:00');
    await page.getByLabel('Tempo para comer (minutos)').fill('500');
    await audit(page);
  });

  test('navegação por teclado alcança campos, atalhos e detalhamento', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Navegação por Tab é validada no projeto desktop.');
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByLabel('Vou pedir às')).toBeFocused();
    // Avança até o primeiro atalho de refeição e ativa com Enter.
    const btn30 = page.getByRole('button', { name: '30 min' });
    for (let i = 0; i < 15 && !(await btn30.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(btn30).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('deadline')).toHaveText('12:30');
  });
});
