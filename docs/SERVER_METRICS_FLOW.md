# Server Metrics Flow

This document explains the cache and race-condition handling for `ServerMetricsComponent`.

## Problem

The mock API has an intentional delay. When a user selects a server, the app should:

- load metrics from the API the first time;
- return instantly when the same server is selected again;
- avoid duplicate requests while one request is already pending;
- avoid rendering stale data if the user changes server quickly.

## Flow

```mermaid
sequenceDiagram
  participant User
  participant Component as ServerMetricsComponent
  participant Service as ServerMetricsService
  participant Api as DashboardApiService
  participant Cache as In-memory cache

  User->>Component: Select server
  Component->>Component: switchMap starts latest load
  Component->>Service: getMetricsByServerId(serverId)

  alt Metrics already cached
    Service->>Cache: Read resolved metrics by serverId
    Cache-->>Service: Metrics
    Service-->>Component: Return cached metrics immediately
  else Request already pending
    Service->>Cache: Read pending request by serverId
    Cache-->>Service: Shared request
    Service-->>Component: Return same pending request
  else Cache miss
    Service->>Api: Request metrics for serverId
    Service->>Cache: Store pending request
    Api-->>Service: Return metrics
    Service->>Cache: Store resolved metrics
    Service->>Cache: Remove pending request
    Service-->>Component: Return metrics
  end

  Component->>Component: Map metrics to UI state
  Component-->>User: Render selected server metrics
```

## Why This Shape

The responsibility is split in two places:

- `ServerMetricsComponent` owns user selection and uses `switchMap`, so only the latest selected server can update the UI.
- `ServerMetricsService` owns the cache, so repeated selections do not repeat the same network call.

## Cache Rules

| Case                         | Behavior                                                     |
| ---------------------------- | ------------------------------------------------------------ |
| Server metrics are cached    | Return them immediately with `of(...)`.                      |
| Same server request pending  | Return the existing pending Observable.                      |
| Server metrics are not known | Call the API and store the pending request.                  |
| API request succeeds         | Store the resolved metrics by `serverId`.                    |
| API request fails            | Do not cache the failure; a later selection can try again.   |
| User changes server quickly  | `switchMap` cancels the obsolete selection from the UI flow. |

## Code Pointers

| Code                            | What to look for                                                 |
| ------------------------------- | ---------------------------------------------------------------- |
| `ServerMetricsComponent`        | `selectedServerControl.valueChanges`, `switchMap`, UI states.    |
| `ServerMetricsService`          | `resolvedMetricsCache`, `pendingMetricsRequests`, `shareReplay`. |
| `DashboardApiService`           | Raw HTTP calls for `/servers` and `/metrics`.                    |
| `server-metrics.component.spec` | Loading, cache hit, error recovery, and cancellation coverage.   |
