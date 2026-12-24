// The Settings page
const { test, expect } = require('../fixtures/orion');

test.describe('Settings page', () => {
  test.beforeEach(async ({ asAdmin, settingsPage }) => {
    await settingsPage.openRules();
  });

  test('TC24 changed wait limit is still there after a reload', { tag: '@regression' }, async ({ browserName, page, settingsPage, photo }) => {
    // ORION has only one wait limit, so three browsers must not change it at the same time
    test.skip(browserName !== 'chromium', 'Saved once is enough: all browsers share this setting');

    await expect(settingsPage.waitLimit).toHaveValue(/\d+/);
    const answerPromise = page.waitForResponse((answer) => answer.url().endsWith('/api/settings') && answer.request().method() === 'POST');
    await settingsPage.waitLimit.fill('300');
    await settingsPage.saveButton.click();
    expect((await answerPromise).status()).toBe(200);

    await settingsPage.openRules();
    await expect(settingsPage.waitLimit).toHaveValue('300');
    await photo('24-settings-saved');
  });

  test('TC25 wait limit below 30 seconds is not sent', { tag: '@regression' }, async ({ page, settingsPage }) => {
    let requests = 0;
    page.on('request', (request) => {
      if (request.method() === 'POST') requests = requests + 1;
    });
    await settingsPage.waitLimit.fill('29');
    await settingsPage.saveButton.click();
    await expect(settingsPage.waitLimit).toBeFocused(); // the browser points at the wrong field
    expect(requests).toBe(0);
  });

  test('TC26 check box can be switched off and on', { tag: '@regression' }, async ({ settingsPage }) => {
    await expect(settingsPage.askHumanBox).toBeChecked();
    await settingsPage.askHumanBox.uncheck();
    await expect(settingsPage.askHumanBox).not.toBeChecked();
    await settingsPage.askHumanBox.check();
    await expect(settingsPage.askHumanBox).toBeChecked();
  });
});
