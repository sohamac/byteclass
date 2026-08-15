import { test, expect } from '@playwright/test';

test.describe('Video Learning Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('dashboard shows add video form', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('text=Add a New Course')).toBeVisible();
    await expect(page.locator('input[placeholder="Paste YouTube URL here..."]')).toBeVisible();
  });

  test('video detail page loads with player', async ({ page }) => {
    await page.goto('/video/test-video-id');
    await expect(page.locator('.aspect-video')).toBeVisible();
    await expect(page.locator('text=Chapters')).toBeVisible();
  });
});
