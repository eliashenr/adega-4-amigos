import { test, expect } from '@playwright/test';

test.describe('Order Tracking', () => {
  test('shows error for non-existent order', async ({ page }) => {
    await page.goto('/pedido/999999');
    await expect(page.getByText(/n[aã]o encontrado|not found|erro/i)).toBeVisible({ timeout: 10000 });
  });

  test('tracking API returns 404 for missing order', async ({ request }) => {
    const res = await request.get('/api/pedido/999999');
    expect(res.status()).toBe(404);
  });
});
