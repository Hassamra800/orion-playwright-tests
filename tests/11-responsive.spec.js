// Responsive design: the same page on a phone, a tablet and a computer
const { test, expect } = require('../fixtures/orion');

const screens = [
  { name: 'phone', width: 390, height: 844, menuButton: true },
  { name: 'tablet', width: 768, height: 1024, menuButton: true },
  { name: 'computer', width: 1366, height: 768, menuButton: false },
];

test.describe('Responsive design', { tag: '@regression' }, () => {
  for (const screen of screens) {
    test(`TC41 home page fits on a ${screen.name}`, async ({ page, homePage, photo }) => {
      await page.setViewportSize({ width: screen.width, height: screen.height });
      await homePage.open();
      await expect(homePage.title).toBeVisible();
      // The small menu button is only for small screens
      await expect(homePage.mobileMenuButton).toBeVisible({ visible: screen.menuButton });
      // The page must not be wider than the screen
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(pageWidth).toBeLessThanOrEqual(screen.width);
      await photo(`41-${screen.name}`);
    });
  }
});
