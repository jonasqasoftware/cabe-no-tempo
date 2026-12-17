import { test as base, expect, type Page } from '@playwright/test';

export const test = base;

export { expect };

export async function cardNames(page: Page) {
  return page.getByTestId('restaurant-card').locator('h3').allTextContents();
}

export async function cardStatuses(page: Page) {
  return page
    .getByTestId('restaurant-card')
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-status')));
}
