// Page object for the Escalations page (customers who asked for a person).
class EscalationsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Escalation panel' });
    // Found by its address, because its text changes to "Live chat 1" when a case is open
    this.liveChatLink = page.locator('.admin-nav a[href="/admin/live"]');
    this.signOutButton = page.getByRole('button', { name: 'Sign out' });
    this.replyBox = page.locator('#operator-draft');
    this.sendButton = page.locator('.live-compose').getByRole('button', { name: 'Send' });
  }

  async open() {
    await this.page.goto('/admin/escalations');
  }

  // The card of one case, for example "C-5"
  card(caseNumber) {
    const title = this.page.getByRole('heading', { name: caseNumber, exact: true });
    return this.page.locator('.esc-card').filter({ has: title });
  }

  async accept(caseNumber) {
    await this.card(caseNumber).getByRole('button', { name: 'Accept' }).click();
  }

  async reply(caseNumber, text) {
    await this.liveChatLink.click();
    await this.page.locator('.live-queue-item').filter({ hasText: caseNumber }).first().click();
    await this.replyBox.fill(text);
    await this.sendButton.click();
  }
}

module.exports = { EscalationsPage };
