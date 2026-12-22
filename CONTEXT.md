# Project context

This repository contains TypeScript end-to-end tests for the public UiPath UiBank demo. The tests exercise user-facing banking workflows and check that displayed data matches the expected outcome.

## Architecture

- `tests/` contains Playwright specs, grouped under `authentication/`, `accounts/`, and `loans/`.
- `tests/fixtures.ts` extends Playwright's `test` with page objects and the automatic scheduler fixture.
- `pages/` contains page objects and reusable UI components. `BasePage` provides shared URL and session-token checks.
- `utils/TestData.ts` contains route constants, test user values, and the invalid-login message.
- `utils/config.ts` loads dotenv, validates `ENV`, selects the UI base URL, and provides required environment-variable lookup.
- `utils/api/` contains API-assisted authentication.
- `utils/TestRunScheduler.ts` coordinates workers within a Playwright run.
- `playwright.config.ts` is the source for runner settings.

The implementation uses Playwright Test, TypeScript, dotenv, and `csv-parse` for transaction export checks. `package.json` provides read-only smoke and regression scripts and does not declare a lint tool or TypeScript compiler dependency. `tsconfig.json` enables strict checking options and includes `pages/**/*.ts`, `tests/**/*.ts`, `utils/**/*.ts`, and `playwright.config.ts`, but there is no project-provided type-check command.

## Configuration and environments

The supported target for this suite is [the public UiBank demo](https://uibank.uipath.com). The optional `ENV` setting defaults to `prod`, which selects that URL. The other hosts in `utils/config.ts` are placeholders.

`utils/TestData.ts` reads `E2E_VALID_USER_EMAIL`, `E2E_VALID_USER_USERNAME`, and `E2E_VALID_USER_PASSWORD` when a test accesses the corresponding valid user field. Public loan lookup tests run without those credentials. Keep local credentials in `.env` and exclude them from source, reports and attachments.

`utils/api/AuthApi.ts` posts login credentials to the fixed demo API endpoint `https://uibank-api.azurewebsites.net/api/users/login`. A different browser URL still uses this API, so supporting another target would require verifying its API and test identity first.

## Playwright settings

Verified from `playwright.config.ts`:

- Test directory: `./tests`. Playwright starts a fresh browser context for each test.
- Projects: Chromium (`Desktop Chrome`), Firefox (`Desktop Firefox`), and WebKit (`Desktop Safari`).
- `headless: false` (headed by default); `baseURL` comes from `utils/config.ts`.
- Test timeout: 30 seconds; expect timeout: 5 seconds.
- Retries: one locally and two when `CI` is truthy. All entry points default to three workers. The scheduler makes `@serial` and `@mutation` tests exclusive within a run.
- `forbidOnly` is enabled when `CI` is truthy.
- Reporters: `list` and HTML (`open: 'never'`). Trace collection is `on-first-retry`; screenshots are retained `only-on-failure`.
- No `webServer` is configured.

## Commands

The npm suite commands apply the smoke and regression filters and exclude `@mutation`. An unfiltered direct Playwright run includes account creation and transfer confirmation. Both entry points use the same scheduler and HTML report.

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

## Test strategy

- **Smoke** checks availability, sign-in, core navigation, account balances, and transaction history. Keep it short and independently runnable. The default smoke suite uses read-only banking flows.
- **Regression** covers positive, negative, and boundary cases, including recovery after a failure and consistency between the UI, exported files, and persisted records where the application exposes them. Reuse the same test across suites by tagging it with both `@smoke` and `@regression`.
- Use feature tags such as `@authentication`, `@accounts`, `@transactions`, `@transfers`, and `@loans` for selection. Use `@serial` when a scenario requires exclusive access within the run. Use `@mutation` for tests that intentionally write remote data. Both npm suites omit mutations.
- Cover features and business rules verified in the demo. Authentication coverage focuses on user-facing behavior such as successful sign-in, rejection, and logout.

## Test data and assertions

- Use synthetic data with a dedicated demo identity. Account scenarios need two distinct accounts and a funded source for the positive transfer path. Pagination requires at least six transactions on the first account. Keep shared account data stable while verifying balances or transaction history.
- Document mutation preconditions, the records the test changes, and any cleanup the demo supports. Use unique records where possible and keep the tests independent of previous runs. Execute a mutation only in an explicitly authorized demo or isolated test environment.
- Prefer API setup where supported and assert user-visible outcomes in the browser. For completed transfers, compare source and destination balances and transaction histories against the pre-transfer state. Verify the resulting status or transaction reference when the UI exposes it.
- Use stable locators and bounded polling for asynchronous results. Keep credentials, tokens, and unnecessary account details out of diagnostics. Use steps, traces, and screenshots to distinguish application defects from setup, test-data, or service failures.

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
- `tests/loans/loan-lookup.spec.ts`: keyboard navigation from Products to Loan Lookup, no-match guidance, browser Back to a blank lookup, and retrying with a different nonexistent ID.

The eight smoke cases also belong to the 40 read-only regression cases. Two more regression cases carry `@mutation`. Application and transfer tests that use `blockWrites` reject unexpected write requests locally. The [README troubleshooting section](README.md#troubleshooting) lists the observed application defects.

## Navigation and known limitations

`utils/TestData.ts` is the route source used by current page objects and specs. Direct `page.goto()` is used for setup; tested user navigation is performed through page-object actions and verified against a route or page-loaded assertion. Account details have a dynamic account ID in the URL. Account overview navigation coverage currently lives in `tests/accounts/account-overview-navigation.spec.ts`.

Each context has its own local storage and cookies. Playwright global setup starts a local scheduler for runs with multiple workers. An automatic fixture acquires a slot before test hooks and releases it after teardown. An exclusive test waits for active tests to finish, and subsequent tests wait until it releases its slot. The scheduler uses Playwright run metadata and a loopback connection. Parallel read-only tests can still call the API with the same demo credentials. Separate runner invocations share remote account data when they use the same credentials. The transfer and account-application mutations change persistent state and require an intentionally selected, safe test account and environment.

## Coverage gaps

- Controlled session expiry, an empty account overview, and an account with no transaction history need dedicated fixtures or a reproducible demo state. The existing no-match filter test starts with populated history.
- Positive Loan Lookup coverage needs a known demo loan and an expected status. Add successful registration or account recovery coverage only with controlled identities and delivery channels.
- Add beneficiary management, transaction detail views, or non-USD currency coverage when the demo exposes those features. Transfer fees, limits, server-side rejection, duplicate submission handling, and status transitions require confirmed business rules and a controlled environment.

## CI and completion criteria

The [README](README.md#running-in-ci-mode) documents CI mode. A hosted workflow remains planned. Run smoke checks on pull requests and after deployments, with broader regression scheduled and used for release validation. Propagate the test exit status and publish the HTML report and relevant failure artifacts with the commit and target environment. Keep artifacts private when they contain demo account data.

Coverage is ready when the smoke and regression suites can run independently, scenarios verify observable business outcomes, setup is reproducible with controlled test data, and failures include actionable diagnostics. Run relevant cases with their intended concurrency and record known app defects or environment blockers. Keep the README aligned with the implemented specs.
