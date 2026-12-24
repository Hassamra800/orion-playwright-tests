// Page object for the Knowledge base page, where an administrator uploads documents.
class KnowledgePage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Knowledge' });
    this.topic = page.getByLabel('Topic');
    this.fileInput = page.locator('.kb-browse input[type="file"]');
    this.rows = page.locator('.kb-row');
    this.error = page.getByRole('alert');
  }

  async open() {
    await this.page.goto('/admin/knowledge');
    // The page is ready when the list of topics has arrived
    await this.topic.locator('option', { hasText: 'sample_cards' }).waitFor({ state: 'attached' });
  }

  // Upload a small file. It is made here, so every test can use its own name.
  async upload(fileName) {
    const text = `# ${fileName}\n\nThe annual fee is 2000 rupees.`;
    await this.fileInput.setInputFiles({ name: fileName, mimeType: 'text/markdown', buffer: Buffer.from(text) });
  }

  // The row of one document
  row(title) {
    return this.rows.filter({ hasText: title });
  }

  async delete(title) {
    await this.row(title).getByRole('button', { name: 'Delete' }).click();
    // ORION asks "are you sure?" in a small window
    await this.page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  }
}

module.exports = { KnowledgePage };
