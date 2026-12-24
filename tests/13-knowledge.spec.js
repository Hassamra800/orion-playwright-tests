// The Knowledge base page: upload and delete documents
const { test, expect } = require('../fixtures/orion');

test.describe('Knowledge base', () => {
  test.beforeEach(async ({ asAdmin, knowledgePage }) => {
    await knowledgePage.open();
  });

  test('TC42 document is uploaded and then deleted', { tag: '@smoke' }, async ({ knowledgePage, photo }) => {
    const name = `fees${Date.now()}`; // a new name every time

    await knowledgePage.upload(`${name}.md`);
    await expect(knowledgePage.row(name)).toContainText('Uploaded');
    await photo('42-document-uploaded');

    await knowledgePage.delete(name);
    await expect(knowledgePage.row(name)).toBeHidden();
  });

  test('TC43 wrong type of file is refused', { tag: '@regression' }, async ({ knowledgePage, photo }) => {
    await knowledgePage.upload('notes.txt');
    await expect(knowledgePage.error).toHaveText('Only PDF and Markdown files are accepted.');
    await expect(knowledgePage.row('notes')).toBeHidden();
    await photo('43-wrong-file');
  });
});
