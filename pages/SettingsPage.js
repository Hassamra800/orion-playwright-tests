// Page object for the Settings page.
class SettingsPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Settings' });
    this.rulesTab = page.getByRole('tab', { name: 'Escalation rules' });
    this.waitLimit = page.getByLabel('Operator wait limit (seconds)');
    this.askHumanBox = page.getByRole('checkbox', { name: 'Customer asks for a person' });
    this.saveButton = page.getByRole('button', { name: 'Save' });
  }

  async openRules() {
    await this.page.goto('/admin/settings');
    await this.rulesTab.click();
  }
}

module.exports = { SettingsPage };
