import { test, expect } from '@playwright/test';

const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

test.describe('Production Smoke Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Clear cookies before each test
    await page.context().clearCookies();
  });

  test('Health check endpoint responds', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/health`);
    expect(response.status()).toBe(200);
    
    const body = await response.json();
    expect(body).toHaveProperty('status');
    expect(body.status).toBe('healthy');
  });

  test('Landing page loads', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle(/Trading/);
  });

  test('Signup flow works', async ({ page }) => {
    await page.goto(`${BASE_URL}/auth/signup`);
    
    // Fill signup form
    await page.fill('input[type="email"]', `test-${Date.now()}@example.com`);
    await page.fill('input[type="password"]', 'TestPass123!');
    await page.fill('input[type="password"][placeholder*="confirm"]', 'TestPass123!');
    
    // Submit form
    await page.click('button[type="submit"]');
    
    // Should redirect to dashboard
    await page.waitForURL(/\/dashboard/, { timeout: 5000 });
    expect(page.url()).toContain('/dashboard');
  });

  test('Protected route redirects to login', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`);
    
    // Should be redirected to login or show login
    await page.waitForURL(/\/auth\/login/, { timeout: 3000 });
    expect(page.url()).toContain('/auth/login');
  });

  test('API endpoint handles invalid data', async ({ request }) => {
    const response = await request.post(`${BASE_URL}/api/trades`, {
      data: { invalid: 'data' },
    });
    
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.headers()['content-type']).toContain('application/json');
  });

  test('Rate limiting works on API', async ({ page }) => {
    // Make multiple rapid requests
    const requests = [];
    for (let i = 0; i < 150; i++) {
      requests.push(
        fetch(`${BASE_URL}/api/trades`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: 'data' }),
        })
      );
    }
    
    const responses = await Promise.allSettled(requests);
    const rateLimitedResponses = responses.filter(
      r => r.status === 'fulfilled' && 
      (r.value as Response).status === 429
    );
    
    // Should hit rate limit
    expect(rateLimitedResponses.length).toBeGreaterThan(0);
  });
});
