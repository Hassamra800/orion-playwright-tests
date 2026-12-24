// Written by the Playwright Generator agent
// spec: specs/conversations-plan.md
// seed: tests/seed.spec.js
const { test, expect } = require('../fixtures/orion');

// Answer the list request in the browser, so saved data does not matter.
// The trailing * also matches the request when it has a query string.
async function fakeConversations(page, status, body) {
  await page.route('**/api/conversations*', async (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    await route.fulfill({ status, json: body });
  });
}

test.describe('Conversations page', () => {
  test('Empty list shows zero counts and a helpful message', async ({ asAdmin, page }) => {
    // 1. Fake GET **/api/conversations with status 200 and body {"items": []}, then open /admin/logs.
    await fakeConversations(page, 200, { items: [] });
    await page.goto('/admin/logs');

    await expect(page.getByRole('heading', { name: 'Conversations', exact: true })).toBeVisible();

    const overview = page.getByRole('region', { name: 'Conversation overview' });
    for (const name of ['Matching chats', 'Web', 'Phone', 'Still open']) {
      const card = overview.getByRole('article').filter({ has: page.getByText(name, { exact: true }) });
      await expect(card.getByText('0', { exact: true })).toBeVisible();
    }

    const results = page.getByRole('region', { name: 'Results' });
    await expect(results.getByText('Nothing here yet')).toBeVisible();
    await expect(results.getByText('This list fills when a real chat is saved.')).toBeVisible();

    await expect(page.getByRole('button', { name: 'Export metadata' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  test('A channel filter can be chosen and cleared', async ({ asAdmin, page }) => {
    const addFilter = page.getByRole('button', { name: 'Add Filter', exact: true });
    const clearFilters = page.getByRole('button', { name: 'Clear filters' });
    const dialog = page.getByRole('dialog', { name: 'Filters & Sort' });
    const channel = dialog.getByRole('combobox', { name: 'Channel', exact: true });

    // 1. Fake GET **/api/conversations with body {"items": []}, open /admin/logs and click "Add Filter".
    await fakeConversations(page, 200, { items: [] });
    await page.goto('/admin/logs');
    await addFilter.click();

    await expect(dialog).toBeVisible();
    await expect(channel.getByRole('option')).toHaveText(['All', 'Web', 'Phone']);
    await expect(channel).toHaveValue('all');

    // 2. Choose "Phone" in the Channel list, then click "Close" in the dialog.
    await channel.selectOption({ label: 'Phone' });
    await dialog.getByRole('button', { name: 'Close' }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByRole('button', { name: 'Add Filter 1', exact: true })).toBeVisible();
    await expect(clearFilters).toBeVisible();

    // 3. Click "Clear filters".
    await clearFilters.click();

    await expect(clearFilters).toBeHidden();
    await expect(addFilter).toBeVisible();

    // 4. Click "Add Filter" again.
    await addFilter.click();

    await expect(channel).toHaveValue('all');
  });

  test('A server error is shown on the page', async ({ asAdmin, page }) => {
    // 1. Fake GET **/api/conversations with status 500 and body {"detail": "Database is down"}, then open /admin/logs.
    await fakeConversations(page, 500, { detail: 'Database is down' });
    await page.goto('/admin/logs');

    await expect(page.getByRole('status').filter({ hasText: 'Database is down' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Conversations', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export metadata' })).toBeDisabled();
  });
});
