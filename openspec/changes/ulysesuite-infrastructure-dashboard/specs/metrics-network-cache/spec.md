## ADDED Requirements

### Requirement: Metrics HTTP access is service-owned
Server metrics and server list fetching MUST be owned by a dedicated Angular service rather than direct `HttpClient` usage inside `ServerMetricsComponent`.

#### Scenario: Component loads server options
- **WHEN** `ServerMetricsComponent` needs server data
- **THEN** it requests the data through the dedicated service

#### Scenario: Component loads selected server metrics
- **WHEN** `ServerMetricsComponent` needs metrics for a selected server
- **THEN** it requests the data through the dedicated service without injecting `HttpClient` directly

### Requirement: Metrics are cached per server
The metrics service MUST cache metric responses by `serverId` for the current browser session.

#### Scenario: First visit to a server
- **WHEN** metrics for a selected `serverId` are not cached
- **THEN** the service calls the API and waits for the delayed response

#### Scenario: Return to a visited server
- **WHEN** metrics for a selected `serverId` are already cached
- **THEN** the service returns cached data without waiting for another delayed API response

#### Scenario: Duplicate selection while request is in flight
- **WHEN** multiple consumers request the same uncached `serverId` before the first response completes
- **THEN** the service shares the in-flight request rather than issuing duplicate API calls

#### Scenario: Request fails
- **WHEN** an API request for a server fails
- **THEN** the failed response is not retained as a successful cache entry and future selections can retry

### Requirement: Rapid server selection is race-safe
The metrics viewer MUST ensure that rapid server selection changes render only the latest selected server's data.

#### Scenario: Earlier request resolves after later selection
- **WHEN** the user selects server A and then server B before server A resolves
- **THEN** the UI renders server B's state and does not replace it with stale server A data

### Requirement: Metrics view exposes explicit states
The metrics view MUST represent idle, loading, loaded, empty, and error states without leaking subscriptions.

#### Scenario: No server is selected
- **WHEN** the page loads before a server selection
- **THEN** the UI shows an idle state and does not call the metrics endpoint

#### Scenario: Selected server is loading
- **WHEN** a selected server's metrics are waiting on the API
- **THEN** the UI shows a loading state for the current selection

#### Scenario: Selected server has no metrics
- **WHEN** the API returns an empty metrics array
- **THEN** the UI shows an empty state rather than a broken table

#### Scenario: Selected server request errors
- **WHEN** the API returns an error
- **THEN** the UI shows an error state and the selection stream remains usable
