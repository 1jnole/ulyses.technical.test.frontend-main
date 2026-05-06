## ADDED Requirements

### Requirement: Dashboard smoke test boots the app in a browser
The smoke/e2e layer MUST verify that the Angular app starts and renders the dashboard shell in a real browser.

#### Scenario: User opens the app root
- **WHEN** the smoke test navigates to the app root
- **THEN** the dashboard shell renders
- **AND** the Heatmap Grid, Auto-Scaling, and Server Metrics navigation entries are visible

### Requirement: Smoke test uses deterministic mocked API responses
The smoke/e2e layer MUST avoid depending on the delayed json-server process.

#### Scenario: Heatmap and metrics requests occur
- **WHEN** the app requests the current `/servers` or `/metrics` endpoints
- **THEN** the smoke test fulfills those requests with deterministic fixture data

### Requirement: Smoke test covers critical dashboard routing
The smoke/e2e layer MUST cover the current happy path across the dashboard surfaces without becoming a broad e2e suite.

#### Scenario: Heatmap route renders data
- **WHEN** the default route loads the heatmap view
- **THEN** mocked server and known metric data are visible enough to prove the route is wired
- **AND** the smoke test does not depend on the exact total number of rendered heatmap cells

#### Scenario: Heatmap cell opens detail
- **WHEN** the user clicks a rendered heatmap metric cell
- **THEN** the metric detail dialog opens with the selected status, CPU, and RAM values
- **AND** the user can close the dialog

#### Scenario: Server metrics route renders selected data
- **WHEN** the user navigates to Server Metrics and selects a server
- **THEN** the loading state appears
- **AND** mocked metric data is rendered after the response

#### Scenario: Auto-scaling route accepts basic input
- **WHEN** the user navigates to Auto-Scaling and enters a policy name
- **THEN** the create policy submit button becomes enabled

### Requirement: Smoke/e2e scope remains minimal
The smoke/e2e layer MUST NOT introduce broad visual regression, large snapshots, or exhaustive per-component assertions.

#### Scenario: Smoke test is committed
- **WHEN** this change is complete
- **THEN** it contains only the minimal smoke journey needed to cover bootstrap, routing, mocked API wiring, and one happy-path interaction per relevant surface

#### Scenario: Smoke test fails diagnostically
- **WHEN** the app calls an unexpected mocked API endpoint or emits a browser error during the smoke journey
- **THEN** the smoke test fails with captured diagnostic information
