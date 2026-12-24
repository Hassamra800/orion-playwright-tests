# ORION Playwright tests

Automatic browser and API tests for **ORION**, an AI customer care assistant
(Final Year Project, COMSATS University Islamabad).

[![Playwright tests](https://github.com/Hassamra800/orion-playwright-tests/actions/workflows/playwright.yml/badge.svg)](https://github.com/Hassamra800/orion-playwright-tests/actions/workflows/playwright.yml)

This repository contains only the tests. ORION itself is downloaded from its own repository.
The tests use a throwaway database and made-up accounts, and there are no AI keys,
so they never touch real data and never cost money.

## How to run

You need Node.js 22, Docker and [uv](https://docs.astral.sh/uv/).

```bash
npm install                 # install Playwright
npx playwright install      # install the three browsers
npm run setup               # download ORION (only once)
npm test                    # run all tests, one at a time
npm run report              # open the results in a browser
```

`npm run test:smoke` runs only the most important tests.

## Folders

| Folder | What is inside |
|---|---|
| `tests/` | The tests |
| `pages/` | One file for each page of ORION: where the buttons are and how to use them |
| `fixtures/` | Ready-made helpers, for example "start already signed in" |
| `test-data/` | Accounts and values used by the tests |
| `recorded/` | The script recorded with Codegen |
| `specs/` | The test plan of the AI planner agent |
| `test-server/` | Starts a private copy of ORION for testing |
| `.github/workflows/` | Runs the tests on GitHub after every push |
