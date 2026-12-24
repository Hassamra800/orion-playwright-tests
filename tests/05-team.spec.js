// The Team page with the real server and the real (test) database
const { test, expect } = require('../fixtures/orion');

test.describe('Team page', () => {
  test.beforeEach(async ({ asAdmin, teamPage }) => {
    await teamPage.open();
  });

  test('TC20 new operator is added, can sign in, and is then blocked', { tag: '@smoke' }, async ({ teamPage, request, photo }) => {
    const email = `sara-${Date.now()}@test.orion`; // a new email every time
    const password = 'Sara-Test-123';
    const signIn = () => request.post('http://localhost:8000/api/staff/login', { data: { email, password } });

    await teamPage.addPerson('Sara Khan', email, password);
    await expect(teamPage.card(email)).toContainText('Active');
    await photo('20-person-added');
    expect((await signIn()).status()).toBe(200);

    await teamPage.deactivate(email);
    await expect(teamPage.card(email)).toContainText('Inactive');
    await photo('20-person-blocked');
    expect((await signIn()).status()).toBe(401);
  });

  test('TC21 same email cannot be used twice', { tag: '@regression' }, async ({ teamPage, photo }) => {
    await teamPage.addPerson('Copy', 'admin@test.orion', 'Copy-Test-123');
    await expect(teamPage.notice).toHaveText('That email already has an account.');
    await photo('21-same-email');
  });

  test('TC22 search finds one person or nobody', { tag: '@regression' }, async ({ teamPage }) => {
    await teamPage.searchBox.fill('operator@test.orion');
    await expect(teamPage.cards).toHaveCount(1);
    await teamPage.searchBox.fill('nobody-has-this-name');
    await expect(teamPage.emptyMessage).toBeVisible();
  });

  test('TC23 administrator cannot block their own account', { tag: '@regression' }, async ({ teamPage }) => {
    const ownCard = teamPage.card('admin@test.orion');
    await expect(ownCard.getByRole('button', { name: 'Deactivate' })).toBeDisabled();
  });
});
