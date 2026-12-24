// The public home page: locators, actions, assertions and navigation
const { test, expect } = require('../fixtures/orion');

test.describe('Home page', () => {
  // Runs before every test in this group
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('TC01 home page opens, and the chat appears after a click', { tag: '@smoke' }, async ({ page, homePage, photo }) => {
    await expect(page).toHaveTitle('ORION');
    await expect(homePage.title).toContainText('Customer support');
    await photo('01-home-page');

    await expect(homePage.chatPanel).toBeHidden();
    await homePage.openChatButton.click();
    await expect(homePage.chatPanel).toBeVisible();
    await photo('01-chat-open');
  });

  test('TC02 Admin link opens the login page, Back returns', { tag: '@regression' }, async ({ page, homePage }) => {
    await homePage.adminLink.click();
    await page.waitForURL('**/login');
    await page.goBack();
    await expect(homePage.title).toBeVisible();
  });

  test('TC03 page can be used in dark colours and in Urdu', { tag: '@regression' }, async ({ page, homePage, photo }) => {
    await homePage.themeButton.click();
    await page.reload(); // the choice must be remembered
    await expect(homePage.themeButton).toHaveAccessibleName('Theme: Dark');
    await photo('03-home-dark');

    await homePage.urduButton.click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl'); // written right to left
    await expect(homePage.title).not.toContainText('Customer support');
    await photo('03-home-urdu');
  });
});
