// Runs once before all other tests: sign in and remember the login.
const fs = require('fs');
const { test, expect } = require('../fixtures/orion');
const accounts = require('../test-data/accounts.json');

for (const who of ['admin', 'operator']) {
  test(`save the login of the ${who}`, async ({ page, loginPage }) => {
    await loginPage.open();
    await loginPage.login(accounts[who].email, accounts[who].password);
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();

    // ORION keeps the login in the browser's "session storage". Copy it to a file.
    const login = await page.evaluate(() => sessionStorage.getItem('orion.staff.session'));
    fs.mkdirSync('playwright/.auth', { recursive: true });
    fs.writeFileSync(`playwright/.auth/${who}.json`, login);
  });
}
