import { expect, test } from '@playwright/test';

test.describe('KieeraFest Smoke Tests', () => {
  test('landing page renders hero and navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'Konferensi'
    );
    await expect(page.getByRole('link', { name: 'Jelajahi Event' }).first()).toBeVisible();
  });

  test('events catalog renders filters', async ({ page }) => {
    await page.goto('/events');
    await expect(page.getByRole('heading', { name: 'Jelajahi Event' })).toBeVisible();
    await expect(page.locator('#filter-category')).toBeVisible();
    await expect(page.locator('#filter-sort')).toBeVisible();
  });

  test('login page renders form and demo fill buttons', async ({ page }) => {
    await page.goto('/login');
    await expect(
      page.getByRole('heading', { name: 'Masuk ke KieeraFest' })
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Demo Peserta' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Demo Panitia' })).toBeVisible();
  });
});
