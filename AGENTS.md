# Coding rules

Use [CONTEXT.md](CONTEXT.md) as the source of truth for project architecture, configuration, commands, implemented coverage, and known limitations. Use its [test strategy](CONTEXT.md#test-strategy), [test data requirements](CONTEXT.md#test-data-and-assertions), and [completion criteria](CONTEXT.md#ci-and-completion-criteria) when designing or reviewing tests. Follow the user's request first and keep changes scoped.

Before adding coverage, inspect the existing specs and fixtures, identify the available test data and supported application behavior, and document material assumptions or blockers. Reuse an existing page object, fixture, or helper where it fits.

## Page Object Model

- Keep specs focused on scenario intent and orchestration. Put reusable UI actions, selectors, and assertions in the relevant page object or component under `pages/`.
- Use the extended `test` and existing page-object fixtures from `tests/fixtures.ts` when applicable. Extend fixtures when introducing reusable page objects.
- Prefer semantic Playwright locators and stable test IDs. Keep locators encapsulated; use Playwright actions and auto-waiting assertions rather than fixed sleeps.
- Use shared route and test data constants from `utils/TestData.ts`. Use direct navigation for setup; exercise behavior under test through page-object actions and verify the resulting route/state.

## Test design and data isolation

- Use descriptive `test.describe`, test names, and meaningful `test.step` stages for setup, actions, and verification.
- Keep each test independent of run order. Use the existing scheduler labels when a test needs exclusive access within a run. A new browser context keeps client state separate, while remote accounts and balances persist. Use dedicated test data for mutations.
- Prefer UI login tests for authentication behavior. API-assisted login is a setup shortcut and calls the fixed production API; consider the environment mismatch before using it with a non-production UI.
- Update relevant specs when changing page behavior. Do not claim a flow is covered just because its page object or route exists.

## Feature-test workflow

For a new or changed UI workflow, use this sequence unless the user explicitly requests a different approach:

1. Inspect the relevant live UI in the browser before writing selectors or assertions. Record only observed controls, routes, option values, result states, and limitations; do not infer unsupported behavior.
2. Classify the scenario as `@smoke` or `@regression`, using both tags for shared coverage. Add `@serial` for sensitive cases that need exclusive access and `@mutation` when the test intentionally changes persistent remote state.
3. Add or extend a page object/component and its fixture before adding test orchestration. Do not put reusable selectors, helper functions, or business assertions in a `.spec.ts` file.
4. Assert the user-visible business outcome, not merely clicks or URLs. For transfers, verify the source and destination account histories and both resulting balances when the application supports them.
5. Give mutable workflows unique controlled data. If the available remote data is shared and cannot support safe parallel execution, isolate the workflow to one browser/project or document the required serial execution; do not hide data races with fixed waits or retries.
6. Use bounded Playwright polling for eventually consistent results. Treat a verified mismatch between expected behavior and the observed UI as an application defect; do not weaken the expected result merely to make the test pass.
7. After changes, run the supported static checks and only safe, non-mutating relevant tests. Do not execute a state-changing workflow without the user's request and an intentionally safe test account/environment. Report both completed validation and any execution blocker clearly.

## Diagnostics and safe execution

- Add `testInfo.attach` only for useful, minimal diagnostics. Use an appropriate content type and descriptive name. Never attach passwords, tokens, `.env` contents, private account data, or unnecessary identifying information; mask secrets if credential context is essential.
- Use Playwright steps, reports, and configured traces to debug failures; do not add fixed delays as a debugging workaround.
- Before running tests, account for the remote environment, production API authentication, credentials, parallel workers, retries, and any persistent external state the test can change. Do not run tests or install dependencies unless requested or required by the task. Never expose or commit `.env` values.
- Do not add lint/type-check commands unless project configuration and dependencies support them. Do not edit generated test reports, traces, or browser artifacts as source.
