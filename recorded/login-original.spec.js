import { test, expect } from '@playwright/test';

test.use({
  viewport: {
    height: 820,
    width: 780
  }
});

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/login');
  await page.getByRole('textbox', { name: 'Email' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('operator@test.orion');
  await page.getByRole('textbox', { name: 'Password Show password' }).click();
  await page.getByRole('textbox', { name: 'Password Show password' }).fill('Operator-Test-123');
  await page.getByRole('button', { name: 'Sign in' }).click();
});