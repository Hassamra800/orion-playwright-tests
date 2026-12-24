// Main settings for all tests.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  testIgnore: 'seed.spec.js', // only the AI agents use this file

  // Run one test at a time, so the computer stays fast.
  workers: 1,

  // Stop a test that is stuck for more than 30 seconds.
  timeout: 30000,

  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'on', // take a picture at the end of every test
    video: 'retain-on-failure', // keep a video only when a test fails
    trace: 'retain-on-failure', // keep a step-by-step recording only when a test fails
    contextOptions: { reducedMotion: 'reduce' }, // switch off page animations
  },

  // Pictures are compared strictly, so a small colour change is noticed.
  expect: { toHaveScreenshot: { threshold: 0.05, maxDiffPixelRatio: 0.01 } },

  // "setup" logs in once. Then the tests run in three different browsers.
  // The AI tests all use one shared document, so they run in one browser only.
  projects: [
    { name: 'setup', testMatch: 'login.setup.js' },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, dependencies: ['setup'] },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: 'ai-generated.spec.js', dependencies: ['setup'] },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: 'ai-generated.spec.js', dependencies: ['setup'] },
  ],

  // Start ORION before the tests, if it is not already running.
  webServer: {
    command: 'bash test-server/start.sh',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 120000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },

  // Show results in the terminal and also create a web page report.
  reporter: [['list'], ['html', { open: 'never' }]],
});
