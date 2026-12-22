# UI Bank Playwright TypeScript

## Overview

This project demonstrates end-to-end test automation for the UI Bank demo application by UiPath.

The test suite is implemented with Playwright and TypeScript, using a Page Object Model structure, custom test fixtures, environment-based configuration, and API-assisted authentication setup for faster and more stable test execution.

The goal of this repository is to practice and demonstrate modern web test automation patterns in a banking-style application domain.

## Test Coverage

The eight `@smoke` tests check guest access to the login form, UI sign-in, the account overview and USD balances, navigation to transfers and account applications, transfer controls, populated transaction history, and navigation to the public Loan Lookup form.

The 40 read-only `@regression` tests include the smoke suite. They also cover the following scenarios.

- Login errors, correction and retry, session persistence, logout, password recovery navigation and the initial registration form
- Account detail consistency, browser navigation and transfer links
- Application fields, account types, abandoning a savings application and preventing empty submissions
- Transaction dates and currency, both date sort directions, keyword filtering, empty results, clearing filters, pagination, and PDF statement downloads
- CSV transaction export headers and comparison of the visible dates, USD amounts, balances and descriptions with the exported records
- Dispute Transaction maintenance message and return to the same account and transaction history
- Required transfer account choices and reviewing, editing and cancelling a one-cent transfer with both balances checked after reload
- Transfer confirmation validation for empty, zero, negative and above-balance amounts
- Loan lookup with a nonexistent ID, followed by a return to the blank form and a second lookup

Two additional `@regression @mutation` tests submit an account application and confirm a transfer. They change shared remote data. Both npm commands exclude them.

## Built With

The project uses the following technologies and tools:

- TypeScript
- Playwright Test
- Node.js
- dotenv
- Page Object Model
- Playwright fixtures
- API request context for test setup
- HTML test reports
- Trace collection on retry

## Project Structure

```text
pages/
  account/
  components/
tests/
  accounts/
  authentication/
utils/
  api/
playwright.config.ts
```

- `pages/` contains page objects and reusable page components.
- `tests/` contains Playwright test specifications grouped by feature area.
- `utils/` contains shared configuration, test data, and API helpers.
- `playwright.config.ts` contains the Playwright test runner configuration.

## Setup Instructions

### Prerequisites

Install Node.js and npm, then verify the installation:

```bash
node -v
npm -v
```

Install project dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```bash
E2E_VALID_USER_EMAIL=
E2E_VALID_USER_USERNAME=
E2E_VALID_USER_PASSWORD=
ENV=
```

Supported `ENV` values:

- `dev`
- `qa`
- `prod`

If `ENV` is not provided, the tests use the production UI Bank URL by default.

Use a dedicated demo identity with two distinct accounts and at least six transactions on its first account for pagination. The account list and transaction history should remain stable during a run. The API login helper always calls the public UiBank demo API, including when a different UI host is selected. Use the matching demo environment for API-assisted tests.

## Running the Tests

Run the read-only suites across the configured projects with two workers.

```bash
npm run test:smoke
npm run test:regression
```

Select a browser or feature, or list the selected tests before running.

```bash
npm run test:smoke -- --project=chromium
npm run test:regression -- --project=webkit
npm run test:regression -- --list
npx playwright test --grep @transactions --grep-invert @mutation
```

Unfiltered `npx playwright test` includes the two remote writes. Use only a dedicated, approved demo environment for those tests. Run each mutation separately on Chromium with one worker and retries disabled, with no other tests accessing those accounts.

## Troubleshooting

- The empty application test blocks outgoing writes and fails if the UI attempts to create an account. UiBank currently attempts a POST even when no account type is selected. The test cannot establish whether the server would accept that request.
- UiBank currently leaves **Confirm Transfer** enabled for empty, zero, negative and above-balance amounts. The four regressions flag this UI behavior without confirming a transfer, and the write guard blocks unexpected requests. Server-side validation, limits, fees and final status are outside read-only coverage. No beneficiary-management UI or controlled session-expiry mechanism was established.
- If the login helper reports HTTP 500, the authenticated scenario failed during setup. Check the demo service before investigating the subsequent page assertions.
- Reports, downloads and traces can contain demo account data. Keep them private.

Open the Playwright HTML report:

```bash
npx playwright show-report
```

## Test Reports and Debugging

The project is configured to generate a Playwright HTML report after test execution.

Traces are collected on the first retry, which helps with debugging failed or flaky tests:

```bash
npx playwright show-trace path/to/trace.zip
```

## Project Status

Smoke and regression tests can run independently. CI integration is still planned.
