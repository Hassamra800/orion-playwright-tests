# ORION Analytics Test Plan

## Application Overview

Three short, independent, read-only tests for http://localhost:5173/admin/analytics. All belong in tests/ai-analytics.spec.js (chromium), using `test` and `expect` from ../fixtures/orion with the `asAdmin` fixture. Each test starts by opening /admin/analytics fresh. The filters only change what is displayed, so no ORION data is modified.

Observed during exploration: the default channel is Web, and the default range is the last 7 days ending today (From = To minus 6 days). All metrics were zero, so the tests must not assert specific counts, percentile values or chart contents, and must not hard-code today's date.

## Test Scenarios

### 1. Analytics

**Seed:** `tests/seed.spec.js`

#### 1.1. shows the analytics page with its default filters

**File:** `tests/ai-analytics.spec.js`

**Steps:**
  1. As administrator, open /admin/analytics.
    - expect: A level 1 heading 'Analytics' is visible.
    - expect: 'Total conversations', 'P50', 'P90' and 'P95' are visible.
    - expect: Level 2 headings 'Daily conversations', 'By intent', 'By outcome' and 'Pipeline stage time' are visible.
    - expect: No 'Clear filters' button is shown.
  2. Click the 'Add Filter' button.
    - expect: A dialog 'Filters & Sort' opens.
    - expect: 'Channel' has 'Web' selected.
    - expect: 'To' holds a date, and 'From' is exactly 6 days before it (read both values; do not hard-code dates).

#### 1.2. choosing the Phone channel shows it is not measured, and Clear filters restores the charts

**File:** `tests/ai-analytics.spec.js`

**Steps:**
  1. As administrator, open /admin/analytics, click 'Add Filter', and select 'Phone' in the 'Channel' list.
    - expect: The text 'Not measured. This figure is not stored yet.' is visible.
    - expect: 'Total conversations' and the 'Daily conversations' heading are not shown.
    - expect: The filter button reads 'Add Filter 1' and a 'Clear filters' button appears.
  2. Click 'Clear filters'.
    - expect: 'Channel' is back to 'Web' (the dialog stays open).
    - expect: 'Total conversations' and the 'Daily conversations' heading are visible again.
    - expect: The 'Clear filters' button is gone and the filter button reads 'Add Filter'.

#### 1.3. rejects an end date before the start date and recovers once corrected

**File:** `tests/ai-analytics.spec.js`

**Steps:**
  1. As administrator, open /admin/analytics, click 'Add Filter', and fill 'From' with 2030-01-01 and 'To' with 2029-12-01.
    - expect: An alert reads 'The end date is before the start date.'
    - expect: 'Total conversations' and the chart headings are not shown.
  2. Fill 'From' with 2029-11-01, keeping 'To' at 2029-12-01.
    - expect: The alert is gone.
    - expect: 'Total conversations' and the 'Daily conversations' heading are visible again.
