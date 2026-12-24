// Real defects that were found in ORION.
// Every test describes the CORRECT behaviour. test.fail() tells Playwright that the test
// fails today because of the defect. When ORION is repaired, Playwright will tell us.
const { test, expect } = require('../fixtures/orion');
const accounts = require('../test-data/accounts.json');

const SERVER = 'http://localhost:8000';

async function adminHeaders(request) {
  const answer = await request.post(`${SERVER}/api/staff/login`, { data: accounts.admin });
  return { Authorization: `Bearer ${(await answer.json()).token}` };
}

test.describe('Known defects', { tag: '@defect' }, () => {
  test('DEF-01 broken server must not be reported as a wrong password', async ({ page, loginPage, photo }) => {
    test.fail();
    await page.route('**/api/staff/login', (route) => route.fulfill({ status: 500, json: {} }));
    await loginPage.open();
    await loginPage.login(accounts.admin.email, accounts.admin.password);
    await expect(loginPage.error).toBeVisible();
    await photo('def-01-wrong-message');
    expect(await loginPage.error.textContent()).not.toBe('Email or password is not correct.');
  });

  test('DEF-02 "Staff account created." must stay long enough to read', async ({ asAdmin, page, teamPage, photo }) => {
    test.fail();
    await teamPage.open();
    const email = `message-${Date.now()}@test.orion`;
    await teamPage.addPerson('Message Test', email, 'Message-Test-123');
    await expect(teamPage.card(email)).toBeVisible();
    await page.waitForTimeout(500); // half a second: nobody can read faster than this
    await photo('def-02-no-message');
    expect(await teamPage.notice.count()).toBe(1);
  });

  test('DEF-03 "@@@" must not be accepted as an email', async ({ request }) => {
    test.fail();
    const answer = await request.post(`${SERVER}/api/staff`, {
      headers: await adminHeaders(request),
      data: { name: 'Bad Email', email: `@@@${Date.now()}`, role: 'operator', password: 'Bad-Test-123' },
    });
    expect(answer.status()).toBe(400);
  });

  test('DEF-04 password that ends with a space must work', async ({ request }) => {
    test.fail();
    const email = `space-${Date.now()}@test.orion`;
    const password = 'Space-Test-123 ';
    const created = await request.post(`${SERVER}/api/staff`, {
      headers: await adminHeaders(request),
      data: { name: 'Space', email, role: 'operator', password },
    });
    test.skip(created.status() !== 201, 'The account was not created');
    const login = await request.post(`${SERVER}/api/staff/login`, { data: { email, password } });
    expect(login.status()).toBe(200);
  });

  test('DEF-05 many wrong passwords must lock the login for a while', async ({ request }) => {
    test.fail();
    let status;
    for (let i = 1; i <= 20; i++) {
      const answer = await request.post(`${SERVER}/api/staff/login`, {
        data: { email: accounts.operator.email, password: `guess-${i}` },
      });
      status = answer.status();
    }
    expect(status).toBe(429); // 429 means "too many tries"
  });
});
