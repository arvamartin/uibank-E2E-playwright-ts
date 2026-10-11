# UI Bank Playwright TypeScript

## Overview

This project demonstrates end-to-end test automation for the UI Bank demo application by UiPath.

The test suite is implemented with Playwright and TypeScript, using a Page Object Model structure, custom test fixtures, environment-based configuration, and API-assisted authentication setup for faster and more stable test execution.

The goal of this repository is to practice and demonstrate modern web test automation patterns in a banking-style application domain.

## Test Coverage

The automated tests currently cover the following areas:

- Authentication scenarios with valid and invalid credentials
- Logout flow validation
- Session token verification after login and logout
- Account overview page validation
- Account card visibility and clickability checks
- Account balance visibility checks
- Account details page validation
- Account overview to account details navigation
- Account details data consistency checks
- Transaction table and account action visibility checks
- Navigation from account details to the Transfer Money page
- Transfer Funds form controls, account choices, and amount entry
- API-based login setup for authenticated tests

The Transfer Funds tests stop before reviewing or submitting a transaction so they do not mutate shared remote account balances. The Apply For New Account submission flow is not implemented. Planned or in-progress areas:

- Apply for new account flow
- Additional negative and edge case coverage
- CI execution workflow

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

## Running the Tests

Run the full test suite:

```bash
npx playwright test
```

Run tests in headed mode:

```bash
npx playwright test --headed
```

Run a specific test file:

```bash
npx playwright test tests/authentication/login.spec.ts
```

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

This project is currently in progress. Core authentication and account overview/detail scenarios are implemented, while additional banking flows and CI integration are planned.
