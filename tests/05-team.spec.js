// The Team page with the real server and the real (test) database
const { test, expect } = require('../fixtures/orion');

test.describe('Team page', () => {
  test.beforeEach(async ({ asAdmin, teamPage }) => {
    await teamPage.open();
  });

  test('TC10 new operator is added, can sign in, and is then blocked', { tag: '@smoke' }, async ({ teamPage, request, photo }) => {
    const email = `sara-${Date.now()}@test.orion`; // a new email every time
    const password = 'Sara-Test-123';
    const signIn = () => request.post('http://localhost:8000/api/staff/login', { data: { email, password } });

    await teamPage.addPerson('Sara Khan', email, password);
    await expect(teamPage.card(email)).toContainText('Active');
    await photo('10-person-added');
    expect((await signIn()).status()).toBe(200);

    await teamPage.deactivate(email);
    await expect(teamPage.card(email)).toContainText('Inactive');
    await photo('10-person-blocked');
    expect((await signIn()).status()).toBe(401);
  });
});
