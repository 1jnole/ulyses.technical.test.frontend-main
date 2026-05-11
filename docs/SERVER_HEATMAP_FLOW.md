# Server Heatmap Flow

This document explains the heatmap solution without going deeper than needed. The root `README.md` remains the source of truth for the exercise.

## Problem

The heatmap must show about `500` servers across about `60` days of metrics. The starter version searched and sorted metric data while Angular was rendering the table, which made the browser do repeated work.

## Solution

The app prepares the heatmap once before rendering it:

1. Build the date columns.
2. Group metrics by server and day.
3. Build rows and cells that the template can read directly.
4. Render only the visible server rows with CDK virtual scroll.

```mermaid
sequenceDiagram
  participant Component as ServerHeatmapComponent
  participant Api as DashboardApiService
  participant Mapper as createHeatmapGrid
  participant Template as Angular template
  participant Viewport as CDK virtual scroll

  Component->>Api: Request servers and metrics
  Api-->>Component: Return flat API data
  Component->>Mapper: createHeatmapGrid(servers, metrics)
  Mapper->>Mapper: Build columns
  Mapper->>Mapper: Index metrics by server and day
  Mapper->>Mapper: Build render-ready rows and cells
  Mapper-->>Component: Return HeatmapGrid
  Component-->>Template: Expose prepared grid
  Template-->>Viewport: Render visible rows only
```

The key idea is that the template no longer asks, "which metric belongs to this server and day?" for every cell. That answer is prepared before the table is rendered.

## Data Shape

The prepared lookup works like this:

```text
server
  day
    metric
```

Example:

```text
api-01
  2026-01-01 -> Healthy metric
  2026-01-02 -> Warning metric
```

So one cell can be found by server and day, instead of searching the full metrics list.

## Why CDK Virtual Scroll

Prepared data reduces calculation work, but rendering `500` rows at once is still unnecessary.

CDK virtual scroll keeps the full heatmap scrollable while mounting only the visible rows and a small buffer. This stays inside Angular, keeps normal click handling for the detail modal, and is easier to test than a canvas implementation.

## Tradeoffs

| Decision             | Reason                                                                                          |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| Use prepared cells   | Uses some extra memory, but keeps the template simple and fast.                                 |
| Virtualize rows only | `60` day columns are manageable; column virtualization would add header and scroll complexity.  |
| Avoid canvas         | Canvas would need custom click handling, focus, tooltips, and more manual browser verification. |
| Avoid pagination     | Pagination would change the heatmap from one scrollable overview into separate pages.           |
| Keep one error state | Partial server/metric failures need a product rule for what should be shown.                    |

## Code Pointers

| Code                            | What to look for                          |
| ------------------------------- | ----------------------------------------- |
| `createHeatmapGrid`             | Builds the complete prepared grid.        |
| `indexMetrics`                  | Groups metrics by server and day.         |
| `createHeatmapRows`             | Builds rows for the template.             |
| `server-heatmap.component`      | Loads data and renders the prepared grid. |
| `server-heatmap.component.html` | Uses CDK virtual scroll for the row list. |

## Verification

The behavior is covered by mapper tests, component tests, and the Playwright acceptance flow. The important browser check is that the heatmap remains scrollable and interactive without mounting all `500` server rows at once.
