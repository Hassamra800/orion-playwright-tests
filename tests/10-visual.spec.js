// Visual testing: compare the page with a saved picture (the "baseline")
const { test, expect } = require('../fixtures/orion');

test.describe('Visual tests', { tag: '@visual' }, () => {
  test('TC40 login form looks the same as before', async ({ page, loginPage }) => {
    await loginPage.open();
    await page.evaluate(() => document.fonts.ready); // wait for the letters to load
    await expect(loginPage.form).toHaveScreenshot('login-form.png');
  });
});
