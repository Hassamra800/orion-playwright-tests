# Knowledge base test plan

## Application Overview

The Knowledge base page of ORION. An administrator uploads PDF or Markdown files that the assistant uses for its answers, and can delete them again.

## Test Scenarios

### 1. Knowledge base

**Seed:** `tests/seed.spec.js`

#### 1.1. Upload a Markdown document

**File:** `tests/ai-generated.spec.js`

**Steps:**
  1. Open the Knowledge base page
    - expect: The heading "Knowledge" is visible
  2. Upload the file card-fees.md
    - expect: A row "card-fees" appears with the status Uploaded

#### 1.2. Reject a file of the wrong type

**File:** `tests/ai-generated.spec.js`

**Steps:**
  1. Open the Knowledge base page and upload notes.txt
    - expect: An error message is shown
    - expect: No row for notes is added

#### 1.3. Delete a document

**File:** `tests/ai-generated.spec.js`

**Steps:**
  1. Upload a document, click Delete on its row, then confirm
    - expect: The row disappears from the list
