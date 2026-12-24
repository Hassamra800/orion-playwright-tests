// The public home page: locators, actions, assertions and navigation
const { test, expect } = require('../fixtures/orion');

test.describe('Home page', () => {
  // Runs before every test in this group
  test.beforeEach(async ({ homePage }) => {
    await homePage.open();
  });

  test('TC01 home page opens', { tag: '@smoke' }, async ({ page, homePage, photo }) => {
    await expect(page).toHaveTitle('ORION');
    await expect(homePage.title).toBeVisible();
    await expect(homePage.title).toContainText('Customer support');
    await photo('01-home-page');
  });

  test('TC02 chat is hidden until the button is clicked', { tag: '@smoke' }, async ({ homePage, photo }) => {
    await expect(homePage.chatPanel).toBeHidden();
    await homePage.openChatButton.click();
    await expect(homePage.chatPanel).toBeVisible();
    await photo('02-chat-open');
  });

  test('TC03 Admin link opens the login page, Back returns', { tag: '@regression' }, async ({ page, homePage }) => {
    await homePage.adminLink.click();
    await page.waitForURL('**/login');
    await page.goBack();
    await expect(homePage.title).toBeVisible();
  });

  test('TC04 page changes to Urdu, written right to left', { tag: '@regression' }, async ({ page, homePage, photo }) => {
    await homePage.urduButton.click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(homePage.title).not.toContainText('Customer support');
    await photo('04-home-urdu');
  });

  test('TC05 dark theme is remembered after a reload', { tag: '@regression' }, async ({ page, homePage, photo }) => {
    await homePage.themeButton.click();
    await expect(homePage.themeButton).toHaveAccessibleName('Theme: Dark');
    await page.reload();
    await expect(homePage.themeButton).toHaveAccessibleName('Theme: Dark');
    await photo('05-home-dark');
  });
});
