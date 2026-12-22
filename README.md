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


[![TypeScript][typescript-badge]](https://www.typescriptlang.org/)

[![Playwright Test][playwright-badge]](https://playwright.dev/)

[![Node.js][nodejs-badge]](https://nodejs.org/)

[![dotenv][dotenv-badge]](https://github.com/motdotla/dotenv)

[![csv-parse][csv-parse-badge]](https://csv.js.org/parse/)

[![Page Object Model][pom-badge]](https://playwright.dev/docs/pom)

[![Playwright Fixtures][fixtures-badge]](https://playwright.dev/docs/test-fixtures)

[![API Request Context][api-request-badge]](https://playwright.dev/docs/api/class-apirequestcontext)

[![HTML Test Reports][html-report-badge]](https://playwright.dev/docs/test-reporters#html-reporter)

[![Trace on First Retry][trace-badge]](https://playwright.dev/docs/trace-viewer-intro#recording-a-trace)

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
ENV=prod
```

Run the suite against the [public UiBank demo](https://uibank.uipath.com). The `ENV` setting is optional and defaults to `prod`, which selects this URL.

Use a dedicated demo identity with two distinct accounts and at least six transactions on its first account for pagination. The account list and transaction history should remain stable during a run. The API login helper calls the public UiBank demo API.

## Running the Tests

Playwright uses up to three workers by default. Each test has its own browser context. The fixture lets ordinary tests run together and grants `@serial` and `@mutation` tests exclusive access for the duration of their setup, test and teardown. This applies to direct Playwright, smoke and regression runs.

The `@serial` tag marks successful sign-in, session recovery, logout, the balance comparison after cancelling a transfer, and the guarded account-application submission. Both npm commands exclude `@mutation`. Separate runner invocations still share remote account data when they use the same credentials.

```bash
npm run test:smoke
npm run test:regression
```

Select a browser or feature, or list the selected tests before running.

```bash
npm run test:smoke -- --project=chromium
npm run test:regression -- --project=webkit
npm run test:regression -- --project=chromium --grep "@serial"
npm run test:regression -- --list
npx playwright test --grep-invert "@mutation"
npx playwright test --grep "@transactions" --grep-invert "@mutation"
```

Unfiltered `npx playwright test` includes the two remote writes. Use only a dedicated, approved demo environment for those tests. Run each mutation separately on Chromium with one worker and retries disabled, with no other tests accessing those accounts.

## Running in CI mode

The repository does not yet have a hosted CI workflow. To use the CI settings locally, run this from the project directory in PowerShell with your existing `.env` and an installed Chromium browser.

```powershell
$env:CI = "true"
npm run test:smoke -- --project=chromium
```

For the broader suite, replace `test:smoke` with `test:regression`. CI mode forbids `test.only` and allows two retries. The scheduler still uses up to three workers and runs sensitive tests exclusively. Both npm commands exclude `@mutation`.

On a Linux CI runner, configure `E2E_VALID_USER_EMAIL`, `E2E_VALID_USER_USERNAME`, and `E2E_VALID_USER_PASSWORD` as CI secrets and expose them to the test job. The current config launches browsers in headed mode, so Linux runners need a virtual display. [Playwright CI guide](https://playwright.dev/docs/ci#running-headed)

```bash
npm ci
npx playwright install --with-deps chromium
CI=true xvfb-run -a npm run test:smoke -- --project=chromium
```

The HTML report is available at `playwright-report/index.html`. The current regression suite reports the known app failures listed below.

## Troubleshooting

- The empty application test blocks outgoing writes and fails if the UI attempts to create an account. UiBank currently attempts a POST even when no account type is selected. The test cannot establish whether the server would accept that request.
- UiBank currently leaves **Confirm Transfer** enabled for empty, zero, negative and above-balance amounts. The four regressions flag this UI behavior without confirming a transfer, and the write guard blocks unexpected requests. Server-side validation, limits, fees and final status are outside read-only coverage. No beneficiary-management UI or controlled session-expiry mechanism was established.
- If the login helper reports HTTP 401 or 500, the authenticated scenario failed during API setup. The public Loan Lookup scenarios run without a test account.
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

[typescript-badge]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[playwright-badge]: https://img.shields.io/badge/Playwright_Test-2EAD33?style=for-the-badge&logo=playwright&logoColor=white
[nodejs-badge]: https://img.shields.io/badge/Node.js-3C873A?style=for-the-badge&logo=nodedotjs&logoColor=white
[dotenv-badge]: https://img.shields.io/badge/dotenv-ECD53F?style=for-the-badge&logo=dotenv&logoColor=black
[csv-parse-badge]: https://img.shields.io/badge/csv--parse-4654A3?style=for-the-badge
[pom-badge]: https://img.shields.io/badge/Page_Object_Model-1D4ED8?style=for-the-badge
[fixtures-badge]: https://img.shields.io/badge/Playwright_Fixtures-177F61?style=for-the-badge
[api-request-badge]: https://img.shields.io/badge/API_Request_Context-0E7490?style=for-the-badge
[html-report-badge]: https://img.shields.io/badge/HTML_Test_Reports-4338CA?style=for-the-badge
[trace-badge]: https://img.shields.io/badge/Trace_on_First_Retry-7C3AED?style=for-the-badge
