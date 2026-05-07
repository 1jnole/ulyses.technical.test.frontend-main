## Goal

The root `README.md` asks the heatmap to support `500 servers` and `60 days`
of history, about `30000` metrics, without doing expensive work while Angular
renders the table.

## Investigation Summary

The old implementation built each row by searching all metrics for that server
and then sorting the result. That old `filter`/`sort` code no longer exists.

The important distinction is this:

- Old code: sorted each server's metrics after searching through the full list.
- Current code: only sorts the unique day keys once, so the header columns are
  chronological. It does not mutate the API metrics.

Measured in the browser with `30000` metrics:

| Option                 |         Result |
| ---------------------- | -------------: |
| Old row-by-row search  | about `150 ms` |
| Current grouped lookup |   about `7 ms` |

## Alternatives Considered

| Option                                | Decision         | Reason                                                                            |
| ------------------------------------- | ---------------- | --------------------------------------------------------------------------------- |
| Keep the old row-by-row search        | Rejected         | It repeats the same scan for every server.                                        |
| Flat map with one string key per cell | Rejected         | It works, but the code is less natural for a 2D heatmap.                          |
| Nested lookup by server and day       | Chosen           | It matches the grid shape and was the fastest measured option.                    |
| Full column virtualization            | Rejected for now | `60` days is manageable and this would complicate the sticky header/first column. |
| Facade or state library               | Rejected         | The feature only needs local preparation of one API result.                       |

## Mistakes Corrected

- We avoid changing visual classes or HTML unless needed for the README goal.
- The existing table, modal, `ngClass` status colors, and metric timestamp title
  are preserved.
- The mapper keeps the `Map` mutable only while building the lookup; the
  component and template receive render-ready rows and cells.
- Extra naming/typing ceremony was removed where it made the mapper harder to
  read.

## Final Solution

The heatmap prepares data once before rendering:

1. Build the list of day columns.
2. Group metrics by server and day.
3. Build rows and cells that the template can read directly.

The lookup shape is:

```text
server id
  day key
    metric
```

Example:

```text
server-a
  2026-01-01 -> metric
  2026-01-02 -> metric

server-b
  2026-01-01 -> metric
  2026-01-02 -> metric
```

## Mapper Reading Guide

| Function                                | Purpose                                                             |
| --------------------------------------- | ------------------------------------------------------------------- |
| `createHeatmapGrid`                     | Entry point. Coordinates the full transformation.                   |
| `createChronologicalColumnsFromMetrics` | Creates the day columns and sorts only those day keys.              |
| `indexMetricsByServerAndDay`            | Builds the `server -> day -> metric` lookup.                        |
| `keepLatestMetricForDay`                | If two metrics exist for the same server/day, keeps the latest one. |
| `createHeatmapRows`                     | Creates one row per server.                                         |
| `createHeatmapCell`                     | Reads one metric from the lookup and creates one render-ready cell. |

## Browser Check

Latest check on `/heatmap`:

- `60` day columns.
- `24` rows mounted at once, instead of all `500`.
- `1440` visible metric cells, instead of all `30000`.
- One real scroll container.
- No console errors.
