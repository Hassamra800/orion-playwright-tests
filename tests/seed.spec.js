// Starting point for the AI agents: a browser that is already signed in as administrator.
const { test } = require('../fixtures/orion');

test('seed', async ({ asAdmin, page }) => {
  await page.goto('/admin');
});
