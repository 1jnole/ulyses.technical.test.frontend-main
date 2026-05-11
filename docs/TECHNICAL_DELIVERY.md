# Technical Delivery Notes

This document summarizes the implementation delivered on top of the original project. The root `README.md` remains the source of truth for the exercise statement.

The goal was to meet the requested Angular behavior without changing the business scope, while keeping the code readable, maintainable, and easy to review.

## How To Review

- Original exercise statement: `README.md`
- Architecture notes: `docs/ARCHITECTURE.md`
- Server Heatmap flow: `docs/SERVER_HEATMAP_FLOW.md`
- Server Metrics flow: `docs/SERVER_METRICS_FLOW.md`
- Main implementation areas:
  - `src/app/dashboard/features/server-heatmap`
  - `src/app/dashboard/features/auto-scaling`
  - `src/app/dashboard/features/server-metrics`
  - `src/app/dashboard/data-access`
- Main local quality gate: `npm run verify`
- Browser-level flows: `npm run test:e2e`

## Executive Summary

- Server Heatmap now moves expensive work out of the template, prepares render-ready grid data, and uses CDK virtual scroll to control DOM size.
- Auto Scaling was rebuilt as a strictly typed reactive form aligned with `ScalingPolicy`, including dynamic rules and live cost calculation.
- Server Metrics now loads through a dedicated service with cache, pending-request sharing, cancellation-friendly selection, and explicit loading/empty/error states.
- Verification was expanded with behavior-focused unit tests, Angular integration tests, Playwright acceptance flows, linting, formatting, type checking, build validation, and CI.

## Requirement Coverage

| Area           | Delivered                                                                                                                                                               | Review focus                                                                                                                         |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Server Heatmap | `OnPush`, no template method calls inside `@for` loops, render-ready rows/cells, O(1) metric lookups, CDK virtual scroll, and a separated detail component.             | Rendering cost is paid once in a mapper instead of repeatedly in the template. The browser does not render the full row set at once. |
| Auto Scaling   | Typed reactive form aligned with `ScalingPolicy`, `FormArray` dynamic rules, Signals-based estimated cost, derived instance options, and valid/invalid submit behavior. | The form models the domain contract without introducing external state management or extra business rules.                           |
| Server Metrics | HTTP moved out of the component, cached loaded metrics by server, shared pending requests, `switchMap` cancellation, and explicit UI states.                            | Fetching, caching, and race-condition handling are owned by services/RxJS instead of template code.                                  |

## Key Decisions

### Server Heatmap

- `createHeatmapGrid` converts the flat API responses into columns, rows, and cells before rendering. Each server/day cell is resolved from a `Map` lookup instead of scanning the full metrics list.
- CDK virtual scroll was chosen over canvas because it stays inside the Angular ecosystem and keeps bindings, table semantics, testing, and accessibility more straightforward. Canvas could reduce DOM pressure further, but would require custom hit-testing, focus behavior, tooltip handling, and more manual browser verification.
- Pagination and region grouping were left out because they change the operator workflow. The implementation preserves the original global heatmap and optimizes its rendering first.
- The heatmap uses a single error state when required data cannot load. The grid needs both servers and metrics; partial rendering would require a product decision for what incomplete data should mean.
- The full heatmap load is not cached yet. The requirement focuses on render performance, O(1) cell lookup, and DOM control; caching all metrics would add stale-data and memory tradeoffs.
- The render-ready grid accepts memory proportional to `servers * date columns` in exchange for a simpler template and cheap reads. If the dataset grows significantly, the next step would be column virtualization, region grouping, or canvas.

### Auto Scaling

- The form uses typed Angular reactive forms rather than a generic `FormGroup`, so the form shape stays aligned with `ScalingPolicy`.
- Dynamic scaling rules use `FormArray` because the user controls how many rules exist.
- Estimated monthly cost is derived with Signals from the selected instance type and base node count.
- Thresholds are required but not bounded to `0..100`. `CPU` and `RAM` look percentage-like, but the exercise does not define that business rule for `ScalingRule.threshold`.
- Submit remains demo behavior because persistence is outside the requested scope.

### Server Metrics

- `DashboardApiService` owns the raw HTTP calls, while `ServerMetricsService` owns server-metrics cache behavior.
- Resolved metrics are cached by server id, and pending requests are shared so duplicate selections do not create duplicate network calls.
- `switchMap` keeps rapid server selection cancellation-friendly; obsolete requests are cancelled and cannot overwrite the latest selected server state.
- The metrics table keeps the starter project's five-row preview behavior. The original template used `serverMetrics.slice(0, 5)` directly; this implementation moves that non-mutating preview slice into the load mapper so the template receives render-ready rows and avoids calling array methods from the view.
- Failed metrics requests are not cached. The user can recover by selecting another server or selecting the same server again later.
- No retry button was added. It is a useful UX enhancement, but the requested scope was service extraction, cache, cancellation, and state handling.

### Project Scope

- The root `README.md` was left unchanged so the exercise statement remains comparable for review.
- The mock API contract and `seed.js` behavior were not redesigned. The app adapts to the provided API shape instead of changing the exercise input.
- The README and `seed.js` volume mismatch was detected but not corrected. Following the exercise guidance, both files were left unchanged and the application was optimized to handle the provided/generated data shape. If the dataset volume increases, the browser becomes the risk point, so the heatmap solution focuses on data preparation and DOM control.
- The API base URL remains `http://localhost:3000` because the README defines the mock server on port `3000`. A production app would move this behind environment configuration.
- Domain models moved under the dashboard boundary. The contracts are preserved, but their location now matches the feature-oriented structure.
- No external state management library was added. The implementation stays with Angular, RxJS, and Signals as requested.
- Zod or other runtime schema libraries were not added. The mock API contract is known, and strict TypeScript, typed mappers, Angular validators, and tests are enough for this exercise.
- Visual changes were kept functional rather than brand-led.

## Testing And Verification

The test suite is split by intent and risk, matching the course guidance to choose the smallest test shape that proves the behavior:

- Focused unit tests cover pure mappers, typed form behavior, service cache behavior, and async flows that do not need a browser.
- Angular integration tests cover real standalone components with their templates, services, Angular change detection, and controlled HTTP responses through `HttpTestingController`.
- Playwright acceptance coverage checks the browser-level feature flows: shell boot, route navigation, heatmap detail, server metrics selection, and auto-scaling submission.
- Browser/runtime checks assert no unexpected API calls or console errors during e2e flows.

There is no separate smoke suite. The former smoke checks were folded into the Playwright acceptance tests because, for this exercise size, they did not represent a separate quality gate or a distinct risk from the existing browser-level flows.

Representative integration coverage:

| Test surface             | File                                                                                   | Boundary covered                                                                                              |
| ------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Heatmap component        | `src/app/dashboard/features/server-heatmap/server-heatmap.component.spec.ts`           | Component + template + API data + grid mapping + virtual scroll + detail modal.                               |
| Server Metrics component | `src/app/dashboard/features/server-metrics/server-metrics.component.spec.ts`           | Component + service-driven HTTP state + loading/empty/error states + cache and cancellation interactions.     |
| Server Metrics service   | `src/app/dashboard/features/server-metrics/data-access/server-metrics.service.spec.ts` | Service cache, shared pending requests, failed-request behavior, cancellation, and HTTP request expectations. |
| Dashboard API service    | `src/app/dashboard/data-access/dashboard-api.service.spec.ts`                          | API boundary URLs, methods, request sharing, and cached server-list behavior.                                 |

Checks run successfully during delivery:

| Command                | Result       |
| ---------------------- | ------------ |
| `npm run format:check` | Passed       |
| `npm run lint`         | Passed       |
| `npm run typecheck`    | Passed       |
| `npm run test:ci`      | `44 SUCCESS` |
| `npm run test:e2e`     | `4 passed`   |
| `npm run build`        | Passed       |

## Future Improvements

| Improvement                                                           | Why it was left for later                                                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Cache the full heatmap load.                                          | Useful for repeated navigation, but the README focuses on render performance and O(1) grid reads.                        |
| Add partial heatmap error states.                                     | Needs a product decision for what to show when only part of the data is available.                                       |
| Replace inherited static Server Metrics summary with real aggregates. | Useful follow-up, but the requested Server Metrics scope focused on HTTP separation, cache, cancellation, and UI states. |
| Add richer form validators and inline error messages.                 | Useful for production UX, but the exercise scope focused on typed form structure, dynamic rules, and cost calculation.   |
| Persist auto-scaling policies.                                        | A valid next step, but persistence is not requested by the original README.                                              |
