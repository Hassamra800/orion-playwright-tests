// The Settings page
const { test, expect } = require('../fixtures/orion');

test.describe('Settings page', () => {
  test.beforeEach(async ({ asAdmin, settingsPage }) => {
    await settingsPage.openRules();
  });

  test('TC11 changed wait limit is still there after a reload', { tag: '@regression' }, async ({ browserName, page, settingsPage, photo }) => {
    // ORION has only one wait limit, so three browsers must not change it at the same time
    test.skip(browserName !== 'chromium', 'Saved once is enough: all browsers share this setting');

    await expect(settingsPage.waitLimit).toHaveValue(/\d+/);
    const answerPromise = page.waitForResponse((answer) => answer.url().endsWith('/api/settings') && answer.request().method() === 'POST');
    await settingsPage.waitLimit.fill('300');
    await settingsPage.saveButton.click();
    expect((await answerPromise).status()).toBe(200);

    await settingsPage.openRules();
    await expect(settingsPage.waitLimit).toHaveValue('300');
    await photo('11-settings-saved');
  });
});
