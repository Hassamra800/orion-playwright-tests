// Page object for the Team page, where an administrator manages staff accounts.
class TeamPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Team', exact: true });
    this.addPersonButton = page.getByRole('button', { name: 'Add person' });
    this.name = page.getByLabel('Name', { exact: true });
    this.email = page.getByLabel('Email', { exact: true });
    this.role = page.locator('.team-form select');
    this.password = page.getByLabel('Starting password');
    this.createButton = page.getByRole('button', { name: 'Create staff account' });
    this.searchBox = page.getByPlaceholder('Search by name or email');
    this.cards = page.locator('.team-card');
    this.notice = page.getByRole('status');
    this.emptyMessage = page.getByText('No matching people');
  }

  async open() {
    await this.page.goto('/admin/team');
  }

  // The card of one person
  card(email) {
    return this.cards.filter({ hasText: email });
  }

  async addPerson(name, email, password) {
    await this.addPersonButton.click();
    await this.name.fill(name);
    await this.email.fill(email);
    await this.role.selectOption('operator');
    await this.password.fill(password);
    await this.createButton.click();
  }

  async deactivate(email) {
    await this.card(email).getByRole('button', { name: 'Deactivate' }).click();
    // ORION asks "are you sure?" in a small window
    await this.page.getByRole('dialog').getByRole('button', { name: 'Deactivate' }).click();
  }
}

module.exports = { TeamPage };
