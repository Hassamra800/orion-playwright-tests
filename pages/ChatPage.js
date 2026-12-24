// Page object for the customer chat box.
class ChatPage {
  constructor(page) {
    this.page = page;
    this.panel = page.getByTestId('chat-panel');
    this.messageBox = page.getByPlaceholder('Type your question…');
    this.sendButton = this.panel.getByRole('button', { name: 'Send' });
    this.messages = this.panel.locator('.chat-bubble');
    this.notices = this.panel.locator('.chat-system');
    this.letterCount = this.panel.locator('.chat-compose-meta');
    this.talkToHumanButton = this.panel.locator('.chat-chip');
  }

  async open() {
    await this.page.goto('/');
    await this.page.getByTestId('open-web-chat').click();
    await this.panel.getByText('Online').waitFor();
  }

  async ask(question) {
    await this.messageBox.fill(question);
    await this.sendButton.click();
  }
}

module.exports = { ChatPage };
