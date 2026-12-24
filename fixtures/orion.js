// Custom fixtures: ready-made objects that every test can ask for by name.
const fs = require('fs');
const { test: base, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { LoginPage } = require('../pages/LoginPage');
const { ChatPage } = require('../pages/ChatPage');
const { TeamPage } = require('../pages/TeamPage');
const { SettingsPage } = require('../pages/SettingsPage');
const { EscalationsPage } = require('../pages/EscalationsPage');
const { KnowledgePage } = require('../pages/KnowledgePage');

// Put a saved login into the browser, so the test starts already signed in.
// (login.setup.js created the saved login.)
async function useSavedLogin(page, who) {
  const savedLogin = fs.readFileSync(`playwright/.auth/${who}.json`, 'utf8');
  await page.addInitScript((login) => {
    sessionStorage.setItem('orion.staff.session', login);
  }, savedLogin);
}

const test = base.extend({
  // One fixture for each page object
  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  chatPage: async ({ page }, use) => use(new ChatPage(page)),
  teamPage: async ({ page }, use) => use(new TeamPage(page)),
  settingsPage: async ({ page }, use) => use(new SettingsPage(page)),
  escalationsPage: async ({ page }, use) => use(new EscalationsPage(page)),
  knowledgePage: async ({ page }, use) => use(new KnowledgePage(page)),

  // Ask for one of these to start the test already signed in
  asAdmin: async ({ page }, use) => {
    await useSavedLogin(page, 'admin');
    await use();
  },
  asOperator: async ({ page }, use) => {
    await useSavedLogin(page, 'operator');
    await use();
  },

  // Save a picture of an important step in the "evidence" folder
  photo: async ({ page, browserName }, use) => {
    await use(async (name) => {
      if (browserName === 'chromium') await page.screenshot({ path: `evidence/${name}.png` });
    });
  },
});

module.exports = { test, expect, useSavedLogin };
