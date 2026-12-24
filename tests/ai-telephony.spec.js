// Written by the Playwright Generator agent
// spec: specs/telephony-plan.md
// seed: tests/seed.spec.js
const { test, expect } = require('../fixtures/orion');

test.describe('Telephony', () => {
  test('shows the phone line preview with its trunk problem and numbers', async ({ asAdmin, page }) => {
    // 1. Open /admin/telephony.
    await page.goto('/admin/telephony');

    await expect(page.getByRole('heading', { name: 'Phone line', level: 1 })).toBeVisible();
    await expect(page.getByText('Sample preview', { exact: true })).toBeVisible();

    const problem = page.getByRole('status').filter({ hasText: 'Sample trunk problem' });
    await expect(problem).toBeVisible();
    await expect(problem).toContainText('042 111 000 778');

    // 2. Look at the "Business numbers" region.
    const numbers = page.getByRole('region', { name: 'Business numbers' }).getByRole('listitem');

    await expect(numbers.filter({ hasText: '042 111 000 777' }).getByText('Active', { exact: true })).toBeVisible();
    await expect(numbers.filter({ hasText: '042 111 000 778' }).getByText('Failed', { exact: true })).toBeVisible();
  });

  test('walks the three connection check steps without writing to ORION', async ({ asAdmin, page }) => {
    const trunk = page.getByRole('region', { name: 'Connect the trunk' });
    const writes = [];

    // 1. Start recording requests whose method is not GET, then open /admin/telephony.
    // Recording starts first so that a write made while the page loads is caught too.
    page.on('request', (request) => {
      if (request.method() !== 'GET') writes.push(`${request.method()} ${request.url()}`);
    });
    await page.goto('/admin/telephony');

    await expect(trunk.getByText('Run Check connection to walk provider → LiveKit → dispatch.')).toBeVisible();

    // 2. Type 10.0.0.1 into "Credentials or allowed addresses" and click "Check connection".
    await trunk.getByRole('textbox', { name: 'Credentials or allowed addresses' }).fill('10.0.0.1');
    await trunk.getByRole('button', { name: 'Check connection' }).click();

    // 3. Wait for the check to finish: each step, in this order, has its own result.
    // This is a browser-only preview. It does not prove that a trunk or the credentials work.
    await expect(trunk.getByRole('listitem')).toHaveText(
      [
        /Provider trunk.*Responded in this preview/,
        /LiveKit SIP inbound trunk.*Responded in this preview/,
        /Dispatch rule.*Responded in this preview/,
      ],
      { timeout: 10_000 },
    );

    expect(writes).toEqual([]);
  });

  test('opens and closes the transcript of a live call', async ({ asAdmin, page }) => {
    const calls = page.getByRole('region', { name: 'Live calls' }).getByRole('listitem');
    const firstCall = calls.filter({ hasText: '0300••••521' });
    const dialog = page.getByRole('dialog', { name: 'Live transcript' });

    // 1. Open /admin/telephony and, in the "Live calls" region, click "Live transcript" on the call 0300••••521.
    await page.goto('/admin/telephony');
    await firstCall.getByRole('button', { name: 'Live transcript' }).click();

    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('I want the late fee amount.')).toBeVisible();

    // 2. Click the "Close" button in the dialog.
    await dialog.getByRole('button', { name: 'Close' }).click();

    await expect(dialog).toBeHidden();
    await expect(firstCall).toBeVisible();
    await expect(calls.filter({ hasText: '0321••••118' })).toBeVisible();
  });
});
