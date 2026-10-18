# Coding rules

Use [CONTEXT.md](CONTEXT.md) as the source of truth for project architecture, configuration, environments, commands, implemented coverage, navigation, and known limitations. Follow the user's request first and keep changes scoped.

Use [implementation_plan.md](implementation_plan.md) as the source of truth when proposing, designing, or creating tests. Before adding coverage, map the scenario to the plan's smoke or regression scope, implementation phases, and definition of done. Implement only scenarios supported by this repository and application; respect its test-data, environment, and financial-safety constraints. Treat the plan as a guide to apply incrementally within existing project conventions, not as permission to invent unsupported capabilities or expand the current request. If the plan and `CONTEXT.md` disagree about current project facts, use `CONTEXT.md` for those facts and document material gaps or assumptions.

## Page Object Model

- Keep specs focused on scenario intent and orchestration. Put reusable UI actions, selectors, and assertions in the relevant page object or component under `pages/`.
- Use the extended `test` and existing page-object fixtures from `tests/fixtures.ts` when applicable. Extend fixtures when introducing reusable page objects.
- Prefer semantic Playwright locators and stable test IDs. Keep locators encapsulated; use Playwright actions and auto-waiting assertions rather than fixed sleeps.
- Use shared route and test data constants from `utils/TestData.ts`. Use direct navigation for setup; exercise behavior under test through page-object actions and verify the resulting route/state.

## Test design and data isolation

- Use descriptive `test.describe`, test names, and meaningful `test.step` stages for setup, actions, and verification.
- Make each test independent and safe under full parallel execution. Do not rely on ordering or assume a new browser context resets remote application data. Avoid shared mutable test data; use a dedicated account/environment when a scenario can mutate persistent state.
- Prefer UI login tests for authentication behavior. API-assisted login is a setup shortcut and calls the fixed production API; consider the environment mismatch before using it with a non-production UI.
- Update relevant specs when changing page behavior. Do not claim a flow is covered just because its page object or route exists.

## Feature-test workflow

For a new or changed UI workflow, use this sequence unless the user explicitly requests a different approach:

1. Inspect the relevant live UI in the browser before writing selectors or assertions. Record only observed controls, routes, option values, result states, and limitations; do not infer unsupported behavior.
2. Map the scenario to `@smoke`, `@regression`, and, when it changes persistent remote state, `@mutation`. Keep the smoke case fast and navigation-focused; use regression tests for form behavior, validations, and meaningful business outcomes.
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
