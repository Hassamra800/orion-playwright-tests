// Network interception: we change the server's answers to see how the page reacts
const { test, expect } = require('../fixtures/orion');

const STAFF_LIST = '**/api/staff';

test.describe('Network mocking', () => {
  test('TC28 page shows the made-up people we send', { tag: '@regression' }, async ({ asAdmin, page, teamPage, photo }) => {
    await page.route(STAFF_LIST, (route) =>
      route.fulfill({ json: { items: [{ id: 99, name: 'Mock Person', email: 'mock@test.orion', role: 'operator', active: true }] } }),
    );
    await teamPage.open();
    await expect(teamPage.cards).toHaveCount(1);
    await expect(teamPage.card('mock@test.orion')).toContainText('Mock Person');
    await photo('28-mocked-team');
  });

  test('TC29 empty list shows a helpful message', { tag: '@regression' }, async ({ asAdmin, page, teamPage }) => {
    await page.route(STAFF_LIST, (route) => route.fulfill({ json: { items: [] } }));
    await teamPage.open();
    await expect(teamPage.emptyMessage).toBeVisible();
  });

  test('TC30 server error is shown on the page', { tag: '@regression' }, async ({ asAdmin, page, teamPage, photo }) => {
    await page.route(STAFF_LIST, (route) => route.fulfill({ status: 500, json: { detail: 'Database is down' } }));
    await teamPage.open();
    await expect(teamPage.notice).toHaveText('Database is down');
    await photo('30-server-error');
  });

  test('TC31 slow server shows a loading text first', { tag: '@regression' }, async ({ asAdmin, page, teamPage }) => {
    let letAnswerGo;
    const wait = new Promise((resolve) => { letAnswerGo = resolve; });
    await page.route(STAFF_LIST, async (route) => {
      await wait; // hold the answer back
      await route.continue();
    });
    await teamPage.open();
    await expect(page.getByText('Loading team…')).toBeVisible();
    letAnswerGo();
    await expect(page.getByText('Loading team…')).toBeHidden();
    await expect(teamPage.card('admin@test.orion')).toBeVisible();
  });

  test('TC32 real answer is changed on its way to the page', { tag: '@regression' }, async ({ asAdmin, page, teamPage }) => {
    await page.route(STAFF_LIST, async (route) => {
      const answer = await route.fetch(); // get the real answer
      const body = await answer.json();
      body.items[0].name = 'Changed Name';
      await route.fulfill({ response: answer, json: body });
    });
    await teamPage.open();
    await expect(teamPage.cards.filter({ hasText: 'Changed Name' })).toHaveCount(1);
  });
});
