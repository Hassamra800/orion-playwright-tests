// Staff login with the real ORION server: hooks, waiting and data-driven tests
const { test, expect } = require('../fixtures/orion');
const accounts = require('../test-data/accounts.json');
const wrongLogins = require('../test-data/wrong-logins.json');

test.describe('Staff login', () => {
  // Once, before the first test: check that the server is awake
  test.beforeAll(async ({ request }) => {
    const answer = await request.get('http://localhost:8000/health');
    expect(answer.ok()).toBe(true);
  });

  // Before every test
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  // After every test: forget the login
  test.afterEach(async ({ page }) => {
    await page.evaluate(() => sessionStorage.clear());
  });

  // Once, after the last test
  test.afterAll(() => {
    console.log('Login tests are finished');
  });

  test('TC06 administrator signs in and sees the dashboard', { tag: '@smoke' }, async ({ page, loginPage, photo }) => {
    // Start waiting for the server's answer BEFORE clicking the button
    const answerPromise = page.waitForResponse('**/api/staff/login');
    await loginPage.login(accounts.admin.email, accounts.admin.password);
    const answer = await answerPromise;

    expect(answer.status()).toBe(200);
    await page.waitForURL('**/admin');
    await expect(page.getByRole('heading', { name: 'Operations dashboard' })).toBeVisible();
    await photo('06-dashboard');
  });

  test('TC07 operator signs in and sees the escalations', { tag: '@smoke' }, async ({ page, loginPage, escalationsPage }) => {
    await loginPage.login(accounts.operator.email, accounts.operator.password);
    await page.waitForURL('**/admin/escalations');
    await expect(escalationsPage.heading).toBeVisible();
  });

  // Data-driven: the same test runs once for every row in wrong-logins.json
  for (const row of wrongLogins) {
    test(`TC08 login is refused: ${row.name}`, { tag: '@regression' }, async ({ page, loginPage, photo }) => {
      await loginPage.login(row.email, row.password);
      await expect(loginPage.error).toHaveText('Email or password is not correct.');
      await expect(page).toHaveURL(/\/login$/);
      await photo(`08-${row.name.replaceAll(' ', '-')}`);
    });
  }

  test('TC09 empty form is not sent', { tag: '@regression' }, async ({ page, loginPage }) => {
    await loginPage.signInButton.click();
    await expect(loginPage.email).toBeFocused();
    await expect(loginPage.error).toBeHidden();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('TC10 eye button shows the password', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.password.fill('my-password');
    await expect(loginPage.password).toHaveAttribute('type', 'password');
    await loginPage.showPasswordButton.click();
    await expect(loginPage.password).toHaveAttribute('type', 'text');
  });
});
