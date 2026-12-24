// spec: specs/analytics-plan.md
// seed: tests/seed.spec.js
const { test, expect } = require('../fixtures/orion');

const chartHeadings = ['Daily conversations', 'By intent', 'By outcome', 'Pipeline stage time'];
const statLabels = ['Total conversations', 'P50', 'P90', 'P95'];
const notMeasured = 'Not measured. This figure is not stored yet.';

// The page draws its cards and headings even when loading fails, so seeing them proves nothing about the data
function waitForMetrics(page) {
  return page.waitForResponse((response) => response.url().includes('/api/metrics?'));
}

async function openAnalytics(page) {
  const metrics = waitForMetrics(page);
  await page.goto('/admin/analytics');
  expect((await metrics).status()).toBe(200);
}

async function expectChartsShown(page) {
  for (const label of statLabels) {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
  for (const name of chartHeadings) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  }
}

async function expectChartsGone(page) {
  for (const label of statLabels) {
    await expect(page.getByText(label, { exact: true })).toBeHidden();
  }
  for (const name of chartHeadings) {
    await expect(page.getByRole('heading', { level: 2, name })).toBeHidden();
  }
}

// Noon UTC today: the same calendar day in UTC and in the usual local time zones
function noonToday() {
  const now = new Date();
  now.setUTCHours(12, 0, 0, 0);
  return now;
}

function isoDay(date) {
  return date.toISOString().slice(0, 10);
}

test.describe('Analytics', () => {
  test('shows the analytics page with its default filters', async ({ asAdmin, page }) => {
    const now = noonToday();
    await page.clock.setFixedTime(now);
    const today = isoDay(now);
    const sixDaysAgo = isoDay(new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000));

    // The test database has no conversations, and zeros look the same as "nothing loaded".
    // Ask the real server, then put known figures in its answer to see that they are displayed.
    let serverStatus;
    await page.route('**/api/metrics?*', async (route) => {
      const response = await route.fetch();
      serverStatus = response.status();
      const body = await response.json();
      await route.fulfill({
        response,
        json: {
          ...body,
          daily: [{ day: sixDaysAgo, count: 7 }, { day: today, count: 5 }],
          latency: { n: 4, p50: 111, p90: 222, p95: 333, stages: [] },
        },
      });
    });

    // 1. As administrator, open /admin/analytics.
    const metrics = waitForMetrics(page);
    await page.goto('/admin/analytics');
    const query = new URL((await metrics).url()).searchParams;
    expect(serverStatus).toBe(200);
    expect(Object.fromEntries(query)).toEqual({ from: sixDaysAgo, to: today });

    await expect(page.getByRole('heading', { level: 1, name: 'Analytics' })).toBeVisible();
    await expectChartsShown(page);
    const values = ['12', '111 ms', '222 ms', '333 ms'];
    for (const [index, label] of statLabels.entries()) {
      const card = page.getByRole('article').filter({ has: page.getByText(label, { exact: true }) });
      await expect(card.getByText(values[index], { exact: true })).toBeVisible();
    }
    await expect(page.getByRole('button', { name: 'Clear filters' })).toBeHidden();

    // 2. Click the 'Add Filter' button.
    await page.getByRole('button', { name: 'Add Filter' }).click();
    const dialog = page.getByRole('dialog', { name: 'Filters & Sort' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('combobox', { name: 'Channel' })).toHaveValue('web');
    await expect(dialog.getByRole('textbox', { name: 'From' })).toHaveValue(sixDaysAgo);
    await expect(dialog.getByRole('textbox', { name: 'To' })).toHaveValue(today);
  });

  test('choosing the Phone channel shows it is not measured, and Clear filters restores the charts', async ({ asAdmin, page }) => {
    const filterButton = page.getByRole('button', { name: /^Add Filter/ });
    const clearButton = page.getByRole('button', { name: 'Clear filters' });
    const channel = page.getByRole('combobox', { name: 'Channel' });

    // 1. As administrator, open /admin/analytics, click 'Add Filter', and select 'Phone' in the 'Channel' list.
    await openAnalytics(page);
    await expectChartsShown(page);
    await filterButton.click();
    await channel.selectOption('Phone');
    // The Web view can also show this text under 'Pipeline stage time', so check the charts are gone first
    await expectChartsGone(page);
    await expect(page.getByText(notMeasured)).toBeVisible();
    await expect(filterButton).toHaveAccessibleName('Add Filter 1');
    await expect(clearButton).toBeVisible();

    // 2. Click 'Clear filters'.
    await clearButton.click();
    await expect(page.getByRole('dialog', { name: 'Filters & Sort' })).toBeVisible();
    await expect(channel).toHaveValue('web');
    await expectChartsShown(page);
    await expect(clearButton).toBeHidden();
    await expect(filterButton).toHaveAccessibleName('Add Filter');
  });

  test('rejects an end date before the start date and recovers once corrected', async ({ asAdmin, page }) => {
    const from = page.getByRole('textbox', { name: 'From' });
    const to = page.getByRole('textbox', { name: 'To' });
    const alert = page.getByRole('alert');

    // 1. As administrator, open /admin/analytics, click 'Add Filter', and fill 'From' with 2030-01-01 and 'To' with 2029-12-01.
    await openAnalytics(page);
    await expectChartsShown(page);
    await page.getByRole('button', { name: 'Add Filter' }).click();
    await from.fill('2030-01-01');
    await to.fill('2029-12-01');
    await expect(alert).toHaveText('The end date is before the start date.');
    await expectChartsGone(page);

    // 2. Fill 'From' with 2029-11-01, keeping 'To' at 2029-12-01.
    const corrected = waitForMetrics(page);
    await from.fill('2029-11-01');
    const response = await corrected;
    expect(response.status()).toBe(200);
    expect(Object.fromEntries(new URL(response.url()).searchParams)).toEqual({ from: '2029-11-01', to: '2029-12-01' });
    await expect(to).toHaveValue('2029-12-01');
    await expect(alert).toBeHidden();
    await expectChartsShown(page);
  });

  test.describe('east of UTC, just after midnight', () => {
    test.use({ timezoneId: 'Asia/Karachi' });

    test('ends the default range on the local date', async ({ asAdmin, page }) => {
      // 21:00 UTC today is 02:00 tomorrow in Karachi
      const now = noonToday();
      now.setUTCHours(21);
      await page.clock.setFixedTime(now);
      const localToday = isoDay(new Date(now.getTime() + 5 * 60 * 60 * 1000));

      await openAnalytics(page);
      await page.getByRole('button', { name: 'Add Filter' }).click();
      const to = page.getByRole('textbox', { name: 'To' });
      await expect(to).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);

      // Known application defect: Analytics.jsx takes the date from toISOString(), which is the UTC date,
      // so 'To' shows yesterday here. Remove test.fail() once the application uses the local date.
      test.fail();
      await expect(to).toHaveValue(localToday);
    });
  });
});
