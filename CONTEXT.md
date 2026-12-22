# Project context

This repository contains TypeScript end-to-end tests for the UiPath UI Bank application. It does not contain the application or a local application server; tests use remote application environments.

## Architecture

- `tests/` contains Playwright specs, grouped under `authentication/`, `accounts/`, and `loans/`.
- `tests/fixtures.ts` extends Playwright's `test` with page-object fixtures.
- `pages/` contains page objects and reusable UI components. `BasePage` provides shared URL and session-token checks.
- `utils/TestData.ts` contains route constants, test user values, and the invalid-login message.
- `utils/config.ts` loads dotenv, validates `ENV`, selects the UI base URL, and provides required environment-variable lookup.
- `utils/api/` contains API-assisted authentication.
- `playwright.config.ts` is the source for runner settings.

The implementation uses Playwright Test, TypeScript, dotenv, and `csv-parse` for transaction export checks. `package.json` provides read-only smoke and regression scripts and does not declare a lint tool or TypeScript compiler dependency. `tsconfig.json` enables strict checking options and includes `pages/**/*.ts`, `tests/**/*.ts`, `utils/**/*.ts`, and `playwright.config.ts`, but there is no project-provided type-check command.

## Configuration and environments

`ENV` accepts `dev`, `qa`, or `prod`; absent `ENV` defaults to `prod`. `utils/config.ts` maps these to the UI hosts `https://dev-uibank.uipath.com`, `https://qa-uibank.uipath.com`, and `https://uibank.uipath.com`.

`utils/TestData.ts` reads `E2E_VALID_USER_EMAIL`, `E2E_VALID_USER_USERNAME`, and `E2E_VALID_USER_PASSWORD` when a test accesses the corresponding valid user field. Public loan lookup tests run without those credentials. Keep local credentials in `.env` and exclude them from source, reports and attachments.

Important environment limitation: `utils/api/AuthApi.ts` posts login credentials to the fixed production API host `https://uibank-api.azurewebsites.net/api/users/login`, while the browser UI host follows `ENV`. API-assisted login against a non-production UI therefore still calls production API. Treat this as a cross-environment risk when selecting `ENV` and test accounts.

## Playwright settings

Verified from `playwright.config.ts`:

- Test directory: `./tests`; `fullyParallel: true`.
- Projects: Chromium (`Desktop Chrome`), Firefox (`Desktop Firefox`), and WebKit (`Desktop Safari`).
- `headless: false` (headed by default); `baseURL` comes from `utils/config.ts`.
- Test timeout: 30 seconds; expect timeout: 5 seconds.
- Retries: one locally and two when `CI` is truthy; workers: set by the local config and one when `CI` is truthy.
- `forbidOnly` is enabled when `CI` is truthy.
- Reporters: `list` and HTML (`open: 'never'`). Trace collection is `on-first-retry`; screenshots are retained `only-on-failure`.
- No `webServer` is configured.

## Commands

The npm suite commands use two workers and exclude both remote mutations. An unfiltered Playwright run includes account creation and transfer confirmation.

```bash
npm install
npx playwright install
npm run test:smoke
npm run test:regression
npm run test:regression -- --project=chromium
npx playwright show-report
npx playwright show-trace path/to/trace.zip
```

No lint command is configured. Although `tsconfig.json` exists, the repository does not declare `typescript` or define a type-check script, so do not present `tsc --noEmit` as a supported project command.

## Implemented test coverage

Coverage is determined by nonempty specs, not filenames or page-object methods:

- `tests/authentication/login.spec.ts`: welcome-to-login navigation, successful UI login, invalid and missing credentials, recovery after failure, reload, password reset and registration entry points.
- `tests/authentication/logout.spec.ts`: API-assisted login followed by logout, guest navigation and session removal across reload.
- `tests/accounts/account-overview.spec.ts`: API-assisted setup and account overview/cards visibility, clickability, and formatted USD balances for multiple accounts.
- `tests/accounts/account-overview-navigation.spec.ts`: navigation from overview to Transfer Funds and Apply For New Account routes, and browser-back navigation to overview.
- `tests/accounts/account-details.spec.ts`: account detail display and consistency with overview, transaction table/actions visibility, and navigation to Transfer Money.
- `tests/accounts/transfer-funds.spec.ts`: required account choices, confirmation validation for empty, zero, negative and above-balance amounts, review, edit and cancellation with balance checks, plus a controlled first-account-to-second-account workflow that verifies both accounts' resulting balances and transfer-history rows. The mutating workflow is Chromium-only because it uses a shared remote account pair.
- `tests/accounts/apply-account.spec.ts`: account-application navigation, form controls, account-type choices, back navigation, discarding a savings draft, a write guard that flags attempted incomplete submissions, and a tagged `@mutation` account-creation workflow that verifies the creation result and account overview.
- `tests/accounts/transaction-history.spec.ts`: populated transactions, dates, currency, statement PDF, CSV content matched to the visible history in UTC, filters, empty results, reset, date sorting, pagination, and return from dispute maintenance to the same account history.
- `tests/loans/loan-lookup.spec.ts`: guest navigation from Products to Loan Lookup, no-match guidance, returning to a blank lookup, and retrying with a different nonexistent ID.

The eight smoke cases also belong to the 40 read-only regression cases. Two more regression cases carry `@mutation`. Pagination needs at least six transactions on the first account. Application and transfer tests that use `blockWrites` reject unexpected write requests locally. See README for observed UI limitations.

## Navigation and known limitations

`utils/TestData.ts` is the route source used by current page objects and specs. Direct `page.goto()` is used for setup; tested user navigation is performed through page-object actions and verified against a route or page-loaded assertion. Account details have a dynamic account ID in the URL. Account overview navigation coverage currently lives in `tests/accounts/account-overview-navigation.spec.ts`.

Tests run fully parallel against external state. A dedicated browser context does not isolate or reset remote bank data. The current authenticated account specs use the configured valid user, so concurrent or repeated runs can access the same account. The transfer and `@mutation` account-application workflows mutate persistent state; run them only with an intentionally selected, safe test account and environment.

The README is user-facing project documentation; keep its coverage and planned-work statements aligned with the implemented specs described above.
