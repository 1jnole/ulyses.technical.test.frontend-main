## Why

The baseline Karma/Jasmine tests characterize component behavior, but they do not prove that the application boots in a real browser, lazy routes resolve, navigation works, and HTTP-driven views connect from the user's perspective.

This change adds one minimal smoke/e2e layer above the component tests before the README-driven refactor work begins.

## What Changes

- Add Playwright test tooling with a single smoke journey.
- Add npm scripts for headless smoke execution and local Playwright UI debugging.
- Start the Angular dev server through Playwright `webServer`.
- Mock the existing `/servers` and `/metrics` API calls in the browser test.
- Verify the current dashboard shell, heatmap, heatmap detail modal, server metrics, and auto-scaling form happy path.
- Fail diagnostically on unexpected mock API endpoints and browser errors.
- Keep the e2e scope intentionally small and avoid visual snapshots.

## Capabilities

### New Capabilities

- `dashboard-smoke-e2e`: Browser-level smoke coverage for dashboard startup, routing, mocked API wiring, and critical navigation.

### Modified Capabilities

- None. This change adds verification coverage without changing product behavior.

## Impact

- Affected tooling: Playwright test dependency, config, and npm script.
- Affected tests: one smoke journey under an e2e test folder.
- No production feature behavior is changed.
- No broad e2e suite, visual regression suite, or screenshot snapshot workflow is introduced.
