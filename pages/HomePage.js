// Page object for the public home page.
class HomePage {
  constructor(page) {
    this.page = page;
    // Found with CSS selectors
    this.title = page.locator('#hero-title');
    this.chatPanel = page.locator('[data-testid="chat-panel"]');
    // Found with XPath
    this.openChatButton = page.locator('//button[@data-testid="open-web-chat"]');
    this.adminLink = page.locator('//header//a[text()="Admin"]').first();
    // Found with Playwright's own locators
    this.urduButton = page.getByRole('button', { name: 'ur', exact: true });
    this.themeButton = page.getByTestId('theme-toggle');
    this.mobileMenuButton = page.getByTestId('mobile-menu');
  }

  async open() {
    await this.page.goto('/');
  }
}

module.exports = { HomePage };
