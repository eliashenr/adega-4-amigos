import { test, expect } from '@playwright/test';

test.describe('Home Page', () => {
  test('loads and shows store name', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Adega 4 Amigos/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('header has navigation links', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('link', { name: /card[aá]pio/i })).toBeVisible();
  });

  test('footer is visible', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer')).toBeVisible();
  });
});
