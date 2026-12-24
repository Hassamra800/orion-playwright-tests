# ORION Conversations page

## Application Overview

Three short, independent, read-only tests for the administrator Conversations page at http://localhost:5173/admin/logs (project: chromium).

Common starting state: use `test` and `expect` from `../fixtures/orion` with the `asAdmin` fixture (already signed in). Each test fakes `GET **/api/conversations` in the browser with `page.route`, registered before opening the page, so the result does not depend on what is saved in ORION. No test changes data.

Note on the seed: `playwright.config.js` has `testIgnore: 'seed.spec.js'`, so the planner tool could not run `tests/seed.spec.js` ("seed test not found"). The page was explored using `tests/08-network.spec.js` (its first test, TC28, signed in as administrator) instead. The config was not changed.

Not covered: the content of chat cards, the thread view, keyword matching, sorting, date and outcome filters, pagination and export. The real list was empty during exploration and no data was created.

## Test Scenarios

### 1. Conversations page

**Seed:** `tests/seed.spec.js`

#### 1.1. Empty list shows zero counts and a helpful message

**File:** `tests/ai-conversations.spec.js`

**Steps:**
  1. Fake GET **/api/conversations with status 200 and body {"items": []}, then open /admin/logs.
    - expect: The heading "Conversations" is visible.
    - expect: In the region "Conversation overview", the cards Matching chats, Web, Phone and Still open each show 0.
    - expect: The region "Results" shows "Nothing here yet" and "This list fills when a real chat is saved."
    - expect: The buttons "Export metadata", "Previous" and "Next" are disabled.

#### 1.2. A channel filter can be chosen and cleared

**File:** `tests/ai-conversations.spec.js`

**Steps:**
  1. Fake GET **/api/conversations with body {"items": []}, open /admin/logs and click "Add Filter".
    - expect: The dialog "Filters & Sort" opens.
    - expect: The "Channel" list (exact name, because "Sort by" also matches loosely) offers All, Web and Phone, with All selected.
  2. Choose "Phone" in the Channel list, then click "Close" in the dialog.
    - expect: The dialog is closed.
    - expect: The filter button reads "Add Filter 1".
    - expect: The button "Clear filters" is visible.
  3. Click "Clear filters".
    - expect: "Clear filters" disappears.
    - expect: The filter button reads "Add Filter" again.
  4. Click "Add Filter" again.
    - expect: Channel is back to "All".

#### 1.3. A server error is shown on the page

**File:** `tests/ai-conversations.spec.js`

**Steps:**
  1. Fake GET **/api/conversations with status 500 and body {"detail": "Database is down"}, then open /admin/logs.
    - expect: A status message with the text "Database is down" is visible.
    - expect: The heading "Conversations" is still visible.
    - expect: The button "Export metadata" is disabled.
    - expect: Failure condition: the page is blank or no error message appears.
