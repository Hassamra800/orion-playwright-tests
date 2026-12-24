// Network interception: we change the server's answer to see how the page reacts
const { test, expect } = require('../fixtures/orion');

test.describe('Network mocking', () => {
  test('TC13 slow and broken server is shown on the page', { tag: '@regression' }, async ({ asAdmin, page, teamPage, photo }) => {
    let letAnswerGo;
    const wait = new Promise((resolve) => { letAnswerGo = resolve; });
    await page.route('**/api/staff', async (route) => {
      await wait; // hold the answer back, like a slow server
      await route.fulfill({ status: 500, json: { detail: 'Database is down' } }); // our own, made-up answer
    });

    await teamPage.open();
    await expect(page.getByText('Loading team…')).toBeVisible();

    letAnswerGo();
    await expect(teamPage.notice).toHaveText('Database is down');
    await expect(page.getByText('Loading team…')).toBeHidden();
    await photo('13-server-error');
  });
});
