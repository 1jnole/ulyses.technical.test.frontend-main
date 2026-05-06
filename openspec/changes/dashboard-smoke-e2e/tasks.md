## 1. OpenSpec

- [x] 1.1 Document the minimal smoke/e2e scope.
- [x] 1.2 Keep this change separate from the baseline characterization OpenSpec slug.

## 2. Playwright setup

- [x] 2.1 Add `@playwright/test` as a dev dependency.
- [x] 2.2 Add a `test:e2e` npm script.
- [x] 2.3 Add Playwright config that starts the Angular app with `npm start`.
- [x] 2.4 Use the installed Chrome channel for local smoke execution instead of adding browser binaries to the repo.

## 3. Smoke journey

- [x] 3.1 Mock `http://localhost:3000/servers` and `http://localhost:3000/metrics*` from the browser test.
- [x] 3.2 Verify the app boots at the default heatmap route and shows the dashboard shell.
- [x] 3.3 Verify heatmap data renders from mocked API responses.
- [x] 3.4 Navigate to Server Metrics, select a server, and verify loading-to-data behavior.
- [x] 3.5 Navigate to Auto-Scaling, type a policy name, and verify submit enablement.

## 4. Verification

- [x] 4.1 Run `npm run test:e2e`.
- [x] 4.2 Run `npx ng test --watch=false --browsers=ChromeHeadless`.
- [x] 4.3 Run `npm run build`.
- [x] 4.4 Run `openspec validate dashboard-smoke-e2e`.
- [x] 4.5 Run `git diff --check`.
