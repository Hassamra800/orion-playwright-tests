# ORION Telephony (Phone line) Test Plan

## Application Overview

Covers /admin/telephony, the "Phone line" sample preview. Every test starts in a fresh browser, signed in as administrator (seed: tests/seed.spec.js, project: chromium), and opens /admin/telephony. No test changes data in ORION: none adds a number or ends a call, and the connection check runs only in the browser (no non-GET requests were seen while exploring).

Out of scope, observed while exploring and worth raising with the development team:
1. "Check connection" reports all three steps as "Responded in this preview" even with empty credentials or an empty provider name.
2. "Add number" accepts non-numeric text ("abc") and duplicates of an existing number, listing them as Inactive (until reload).

## Test Scenarios

### 1. Telephony

**Seed:** `tests/seed.spec.js`

#### 1.1. shows the phone line preview with its trunk problem and numbers

**File:** `tests/ai-telephony.spec.js`

**Steps:**
  1. Open /admin/telephony.
    - expect: The level 1 heading "Phone line" and the text "Sample preview" are visible.
    - expect: A status message shows "Sample trunk problem" and names the number 042 111 000 778.
  2. Look at the "Business numbers" region.
    - expect: 042 111 000 777 is listed as Active.
    - expect: 042 111 000 778 is listed as Failed.

#### 1.2. walks the three connection check steps without writing to ORION

**File:** `tests/ai-telephony.spec.js`

**Steps:**
  1. Open /admin/telephony and start recording requests whose method is not GET.
    - expect: The "Connect the trunk" region shows the hint "Run Check connection to walk provider → LiveKit → dispatch."
  2. Type 10.0.0.1 into "Credentials or allowed addresses" and click "Check connection".
    - expect: The steps "Provider trunk", "LiveKit SIP inbound trunk" and "Dispatch rule" are shown.
  3. Wait for the check to finish (use auto-waiting assertions, allow up to 10 seconds; no fixed sleep).
    - expect: "Responded in this preview" appears three times.
    - expect: No non-GET request was sent.

#### 1.3. opens and closes the transcript of a live call

**File:** `tests/ai-telephony.spec.js`

**Steps:**
  1. Open /admin/telephony and, in the "Live calls" region, click "Live transcript" on the call 0300••••521.
    - expect: A dialog named "Live transcript" opens.
    - expect: It contains the caller line "I want the late fee amount."
  2. Click the "Close" button in the dialog.
    - expect: The dialog is no longer shown.
    - expect: Both calls, 0300••••521 and 0321••••118, are still listed ("End call" was not used).
