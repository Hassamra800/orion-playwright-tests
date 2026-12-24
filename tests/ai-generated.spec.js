// Written by the Playwright Generator agent from specs/knowledge-base-plan.md
// seed: tests/seed.spec.js
const { test, expect } = require('../fixtures/orion');

test.describe('Knowledge base', () => {
  test('Upload a Markdown document', async ({ asAdmin, page }) => {
    // 1. Open the Knowledge base page
    await page.goto('http://localhost:5173/admin/knowledge');
    await expect(page.getByRole('heading', { name: 'Knowledge' })).toBeVisible();

    // 2. Upload the file card-fees.md
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Browse and upload' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles('test-data/card-fees.md');
    // Healer: ORION shows the title "Card fees", not the file name
    await expect(page.getByText('Card fees')).toBeVisible();
  });

  test('Reject a file of the wrong type', async ({ asAdmin, page }) => {
    // 1. Open the Knowledge base page and upload notes.txt
    await page.goto('http://localhost:5173/admin/knowledge');
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Browse and upload' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles('test-data/notes.txt');
    await expect(page.getByRole('alert')).toHaveText('Only PDF and Markdown files are accepted.');
    await expect(page.getByText('notes')).toBeHidden();
  });

  test('Delete a document', async ({ asAdmin, page }) => {
    // 1. Upload a document, click Delete on its row, then confirm
    await page.goto('http://localhost:5173/admin/knowledge');
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Browse and upload' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles('test-data/card-fees.md');
    // Healer: first check that the document is there, then use the Delete button of its own row
    const row = page.getByRole('listitem').filter({ hasText: 'Card fees' });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Delete' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
    await expect(row).toBeHidden();
  });
});
