// First draft: Claude Code, using the tools of the Generator agent (plan: specs/knowledge-base-plan.md)
// Repaired by the Playwright Healer agent
// seed: tests/seed.spec.js
const fs = require('fs');
const { test, expect } = require('../fixtures/orion');

// The knowledge base is shared and keeps its documents between tests and runs,
// so every upload gets its own title. ORION takes the title from the "# ..." heading
// inside the file, not from the file name.
async function uploadCardFees(page) {
  const stamp = Date.now();
  const title = `Card fees ${stamp}`;
  const text = fs.readFileSync('test-data/card-fees.md', 'utf8').replace('# Card fees', `# ${title}`);
  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Browse and upload' }).click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({
    name: `card-fees-${stamp}.md`,
    mimeType: 'text/markdown',
    buffer: Buffer.from(text),
  });
  return title;
}

test.describe('Knowledge base', () => {
  test.beforeEach(async ({ asAdmin, knowledgePage }) => {
    // 1. Open the Knowledge base page (waits until the topics have loaded)
    await knowledgePage.open();
    await expect(knowledgePage.heading).toBeVisible();
  });

  test('Upload a Markdown document', async ({ page, knowledgePage }) => {
    // 2. Upload the file card-fees.md
    const title = await uploadCardFees(page);
    await expect(knowledgePage.row(title)).toContainText('Uploaded');

    // Clean up
    await knowledgePage.delete(title);
    await expect(knowledgePage.row(title)).toHaveCount(0);
  });

  test('Reject a file of the wrong type', async ({ page, knowledgePage }) => {
    // 1. Upload notes.txt
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.getByRole('button', { name: 'Browse and upload' }).click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles('test-data/notes.txt');
    await expect(knowledgePage.error).toHaveText('Only PDF and Markdown files are accepted.');
    await expect(knowledgePage.row('notes')).toHaveCount(0);
  });

  test('Delete a document', async ({ page, knowledgePage }) => {
    // 1. Upload a document, click Delete on its row, then confirm
    const title = await uploadCardFees(page);
    // The row must be there first, or "it is gone" would prove nothing
    await expect(knowledgePage.row(title)).toContainText('Uploaded');

    await knowledgePage.delete(title);
    await expect(knowledgePage.row(title)).toHaveCount(0);
  });
});
