// Authentication and session: who may open which page?
const { test, expect } = require('../fixtures/orion');
const accounts = require('../test-data/accounts.json');

test.describe('Access and session', () => {
  test('TC07 operator signs in and out, then the pages are closed again', { tag: '@smoke' }, async ({ page, loginPage, escalationsPage }) => {
    await loginPage.open();
    await loginPage.login(accounts.operator.email, accounts.operator.password);
    await page.waitForURL('**/admin/escalations');
    await expect(escalationsPage.heading).toBeVisible();

    await escalationsPage.signOutButton.click();
    await page.waitForURL('**/login');

    // Without a login, a private page sends the visitor to the login page
    await page.goto('/admin/escalations');
    await page.waitForURL('**/login');
  });

  // "asOperator" starts with a saved login, so no password is typed here
  test('TC08 operator cannot open an administrator page', { tag: '@regression' }, async ({ asOperator, page, escalationsPage, photo }) => {
    await page.goto('/admin/team');
    await page.waitForURL('**/admin/escalations');
    await expect(escalationsPage.heading).toBeVisible();
    await expect(page.getByRole('link', { name: 'Team' })).toHaveCount(0);
    await photo('08-operator-view');
  });
});
