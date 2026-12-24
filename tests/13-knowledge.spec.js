// The Knowledge base page: upload and delete documents
const { test, expect } = require('../fixtures/orion');

test.describe('Knowledge base', () => {
  test.beforeEach(async ({ asAdmin, knowledgePage }) => {
    await knowledgePage.open();
  });

  test('TC18 document is uploaded and then deleted', { tag: '@smoke' }, async ({ knowledgePage, photo }) => {
    const name = `fees${Date.now()}`; // a new name every time

    await knowledgePage.upload(`${name}.md`);
    await expect(knowledgePage.row(name)).toContainText('Uploaded');
    await photo('18-document-uploaded');

    await knowledgePage.delete(name);
    await expect(knowledgePage.row(name)).toBeHidden();
  });
});
