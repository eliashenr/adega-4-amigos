import { test, expect } from '@playwright/test';

test.describe('Cardapio Page', () => {
  test('loads product listing', async ({ page }) => {
    await page.goto('/cardapio');
    await expect(page).toHaveTitle(/Card[aá]pio|Adega 4 Amigos/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('has category filters', async ({ page }) => {
    await page.goto('/cardapio');
    await page.waitForLoadState('networkidle');
    const categories = page.locator('[data-testid="category-filter"], nav a, button').filter({ hasText: /cerveja|destilado|whisky|gin|vinho/i });
    await expect(categories.first()).toBeVisible({ timeout: 10000 });
  });
});
