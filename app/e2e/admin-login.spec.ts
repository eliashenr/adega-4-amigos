import { test, expect } from '@playwright/test';

test.describe('Admin Login', () => {
  test('shows login form', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('textbox', { name: /email/i }).or(page.locator('input[type="email"]'))).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('textbox', { name: /senha/i }).or(page.locator('input[type="password"]'))).toBeVisible();
  });

  test('rejects invalid credentials', async ({ page }) => {
    await page.goto('/admin');
    await page.fill('input[type="email"]', 'wrong@example.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page.getByText(/inv[aá]lid|incorret|erro/i)).toBeVisible({ timeout: 5000 });
  });

  test('logs in with valid admin credentials', async ({ page }) => {
    await page.goto('/admin');
    await page.fill('input[type="email"]', 'admin@adega4amigos.com');
    await page.fill('input[type="password"]', 'admin123');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page).toHaveURL(/\/admin\/dashboard|\/admin\/pedidos|\/admin/, { timeout: 10000 });
  });
});
