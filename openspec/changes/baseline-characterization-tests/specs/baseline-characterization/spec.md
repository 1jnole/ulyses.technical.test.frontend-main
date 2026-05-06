## ADDED Requirements

### Requirement: Baseline tests characterize visible dashboard behavior
The front-end baseline MUST cover the current user-visible behavior of the dashboard surfaces that will be refactored for the README requirements.

#### Scenario: App root renders the dashboard host
- **WHEN** the root component is rendered
- **THEN** the app exposes the router outlet used to host the dashboard shell

#### Scenario: Dashboard shell renders navigation
- **WHEN** the shell layout is rendered
- **THEN** the user can see the UlysesSuite branding and the Heatmap Grid, Auto-Scaling, and Server Metrics navigation entries

#### Scenario: Heatmap renders current loaded data
- **WHEN** server and metric HTTP responses are flushed in the test
- **THEN** the heatmap shows the current title, server hostnames, and metric cells for Healthy, Warning, and Critical states

#### Scenario: Heatmap cell detail remains interactive
- **WHEN** the user clicks a rendered populated heatmap cell
- **THEN** the UI shows the cell detail with status, CPU, RAM, and timestamp-derived information
- **AND** closing the detail view removes it from the rendered UI

#### Scenario: Server metrics renders current flow
- **WHEN** server options are loaded and a server is selected through the rendered select control
- **THEN** the UI shows loading while fetching metrics
- **AND** the metrics endpoint is requested for the selected server
- **AND** the rendered result shows the current metric values and status

#### Scenario: Auto-scaling form exposes current form behavior
- **WHEN** the auto-scaling form is rendered
- **THEN** the current form shell, cost summary, instance control, min/max controls, and submit button are visible
- **AND** the submit button is disabled until a policy name is entered through the rendered input

### Requirement: Baseline tests avoid implementation-detail coupling
The baseline tests MUST fail on meaningful behavior regressions rather than expected implementation refactors.

#### Scenario: Internal component state changes during refactor
- **WHEN** component state fields are renamed, converted to signals, moved to services, or replaced with view models
- **THEN** the baseline tests do not rely on those internal field names

#### Scenario: Styling implementation changes during refactor
- **WHEN** visual classes or Tailwind color tokens change
- **THEN** the baseline tests do not use those classes as functional selectors

#### Scenario: Interaction implementation changes during refactor
- **WHEN** event handlers are renamed or replaced
- **THEN** the baseline tests still drive interactions through rendered DOM controls

### Requirement: Baseline HTTP behavior is deterministic
HTTP-driven baseline tests MUST use Angular HTTP testing utilities rather than the real mock API.

#### Scenario: Heatmap data is loaded
- **WHEN** the heatmap baseline test starts data loading
- **THEN** it expects the current server and metrics requests and flushes controlled responses
- **AND** it verifies no unexpected HTTP requests remain

#### Scenario: Metrics data is loaded
- **WHEN** the metrics baseline test selects a server
- **THEN** it expects the current selected-server metrics request and flushes a controlled response
- **AND** it verifies no unexpected HTTP requests remain

### Requirement: Smoke/e2e coverage is deferred
This baseline change MUST NOT introduce e2e tooling or new test dependencies.

#### Scenario: Baseline is closed
- **WHEN** the baseline characterization change is committed
- **THEN** no Playwright, Cypress, Testing Library, or additional dependency setup is included
- **AND** any smoke/e2e layer is tracked as a separate future change
