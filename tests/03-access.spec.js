// Authentication and session: who may open which page?
const { test, expect } = require('../fixtures/orion');
const accounts = require('../test-data/accounts.json');

test.describe('Access and session', () => {
  test('TC11 visitor who is not signed in is sent to the login page', { tag: '@smoke' }, async ({ page, loginPage }) => {
    await page.goto('/admin/team');
    await page.waitForURL('**/login');
    await expect(loginPage.signInButton).toBeVisible();
  });

  test('TC12 saved login works without typing the password again', { tag: '@regression' }, async ({ asAdmin, teamPage }) => {
    await teamPage.open();
    await expect(teamPage.heading).toBeVisible();
  });

  test('TC13 operator cannot open an administrator page', { tag: '@regression' }, async ({ asOperator, page, escalationsPage, photo }) => {
    await page.goto('/admin/team');
    await page.waitForURL('**/admin/escalations');
    await expect(escalationsPage.heading).toBeVisible();
    await expect(page.getByRole('link', { name: 'Team' })).toHaveCount(0);
    await photo('13-operator-view');
  });

  test('TC14 after signing out the pages are closed again', { tag: '@regression' }, async ({ page, loginPage, escalationsPage }) => {
    await loginPage.open();
    await loginPage.login(accounts.operator.email, accounts.operator.password);
    await escalationsPage.signOutButton.click();
    await page.waitForURL('**/login');

    await page.goto('/admin/escalations');
    await page.waitForURL('**/login');
  });
});
