## Why

Before refactoring the UlysesSuite Infrastructure Dashboard for the README requirements, the current front-end behavior needs a stable safety net. The existing app is functional enough to characterize visible behavior, but the tests should avoid implementation details that would make safe refactors fail for the wrong reasons.

This change documents the baseline characterization coverage that was added before starting the production refactor work.

## What Changes

- Freeze current visible behavior with Karma/Jasmine component tests.
- Use rendered DOM interactions instead of direct component method calls.
- Use `HttpTestingController` for deterministic server and metrics flows.
- Add stable `data-testid` contracts for key UI elements that tests need to target.
- Keep the lightweight DOM helper used by the specs.
- Defer smoke/e2e coverage to a later change.

## Capabilities

### New Capabilities

- `baseline-characterization`: Front-end characterization baseline for the current dashboard behavior before refactor.

### Modified Capabilities

- None. This change records test coverage and stable test selectors without changing product behavior.

## Impact

- Affected tests: app shell, dashboard navigation, heatmap, server metrics, and auto-scaling form specs.
- Affected templates: stable `data-testid` attributes on test-relevant UI surfaces.
- No production feature behavior is changed.
- No new dependencies are introduced.
- No Playwright, Cypress, Testing Library, or e2e setup is added in this change.
