import { test as base, expect, type Page } from '@playwright/test';

// PNG 1×1 usado no lugar das fotos externas: os testes não dependem da rede.
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    await page.route('https://images.unsplash.com/**', (route) =>
      route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL }),
    );
    await use(page);
  },
});

export { expect };

export async function cardNames(page: Page) {
  return page.getByTestId('restaurant-card').locator('h3').allTextContents();
}

export async function cardStatuses(page: Page) {
  return page
    .getByTestId('restaurant-card')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-status')));
}
