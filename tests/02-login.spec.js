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

  test('TC04 administrator signs in and sees the dashboard', { tag: '@smoke' }, async ({ page, loginPage, photo }) => {
    // Start waiting for the server's answer BEFORE clicking the button
    const answerPromise = page.waitForResponse('**/api/staff/login');
    await loginPage.login(accounts.admin.email, accounts.admin.password);
    const answer = await answerPromise;

    expect(answer.status()).toBe(200);
    await page.waitForURL('**/admin');
    await expect(page.getByRole('heading', { name: 'Operations dashboard' })).toBeVisible();
    await photo('04-dashboard');
  });

  // Data-driven: the same test runs once for every row in wrong-logins.json
  for (const row of wrongLogins) {
    test(`${row.id} login is refused: ${row.name}`, { tag: '@regression' }, async ({ page, loginPage, photo }) => {
      await loginPage.login(row.email, row.password);
      await expect(loginPage.error).toHaveText('Email or password is not correct.');
      await expect(page).toHaveURL(/\/login$/);
      await photo(`${row.id}-login-refused`);
    });
  }
});
