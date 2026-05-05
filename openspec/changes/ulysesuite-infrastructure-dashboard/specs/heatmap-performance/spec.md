## ADDED Requirements

### Requirement: Heatmap renders from precomputed indexed data
The heatmap MUST preprocess server metrics into an indexed view model before rendering so cell data can be read in O(1) or equivalent direct property access during template iteration.

#### Scenario: Generated dataset is prepared for rendering
- **WHEN** servers and metrics are loaded from the API
- **THEN** the component prepares server rows, date columns, and cell values before the template renders the grid

#### Scenario: Missing metric for a server and day
- **WHEN** a server has no metric for a rendered date column
- **THEN** the corresponding cell renders an empty or neutral state without throwing an error

#### Scenario: Metrics arrive out of chronological order
- **WHEN** the metrics response is not sorted by timestamp
- **THEN** the rendered date columns use a stable chronological order derived from the data

### Requirement: Heatmap avoids per-cell template computation
The heatmap template MUST NOT call lookup or calculation methods inside `@for` loops used to render server rows or metric cells.

#### Scenario: Template renders a metric cell
- **WHEN** Angular evaluates a cell inside the heatmap `@for` loops
- **THEN** the template reads already prepared properties rather than invoking lookup methods such as `getMetricsForServer`

### Requirement: Heatmap uses Angular performance primitives
`ServerHeatmapComponent` MUST use `ChangeDetectionStrategy.OnPush`, immutable view-model replacement, and stable `@for track` expressions for rows, columns, and cells.

#### Scenario: Heatmap data changes after API load
- **WHEN** servers and metrics have been transformed into the heatmap view model
- **THEN** the component assigns new references so `OnPush` can render the updated grid

#### Scenario: User scrolls the heatmap
- **WHEN** the generated dataset is rendered
- **THEN** the grid remains scrollable and usable with native scroll containers or, if needed, an Angular CDK virtual-scroll fallback

### Requirement: Heatmap cell detail interaction remains available
The heatmap MUST preserve the existing ability to inspect a metric cell's detail.

#### Scenario: User clicks a populated cell
- **WHEN** the user selects a metric cell
- **THEN** the UI shows the selected metric's status, CPU, RAM, and timestamp details

#### Scenario: User closes the detail view
- **WHEN** the user closes the selected metric detail
- **THEN** the heatmap returns to its normal grid state without losing loaded data
