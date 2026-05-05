# UlysesSuite Infrastructure Dashboard Technical Implementation Spec

## Summary

This document is the readable companion to the OpenSpec change `ulysesuite-infrastructure-dashboard`. OpenSpec is the formal source for proposal, design, tasks, and capability requirements. This file consolidates the implementation decisions needed before changing Angular code.

The work is limited to the README requirements:

- Optimize `ServerHeatmapComponent` for a large server/day metric dataset.
- Build `AutoScalingFormComponent` as a strictly typed policy builder.
- Refactor `ServerMetricsComponent` networking into a cached, race-safe service flow.

No product features outside the README are included.

## Source of Truth

- Repository README: `README.md`
- Angular package target: `@angular/*` `^20.3.19`
- RxJS target: `~7.8.0`
- TypeScript strict mode: enabled in `tsconfig.json`
- Mock API: `json-server --watch db.json --delay 2500`
- OpenSpec change: `openspec/changes/ulysesuite-infrastructure-dashboard/`

Official Angular references to use during implementation:

- Angular `ChangeDetectionStrategy`: https://v20.angular.dev/api/core/ChangeDetectionStrategy
- Angular Signals guide: https://v20.angular.dev/guide/signals
- Angular control flow guide: https://angular.dev/guide/templates/control-flow
- Angular reactive forms guide: https://v20.angular.dev/guide/forms/reactive-forms
- Angular `FormBuilder`: https://v20.angular.dev/api/forms/FormBuilder
- Angular `FormArray`: https://v20.angular.dev/api/forms/FormArray
- Angular `toSignal`: https://v20.angular.dev/api/core/rxjs-interop/toSignal
- Angular `takeUntilDestroyed`: https://v20.angular.dev/api/core/rxjs-interop/takeUntilDestroyed

Do not use old `v18.angular.dev` material to justify implementation decisions. Do not use Angular 21-only experimental APIs for this Angular 20.3.x repo.

## Decision Flow

```mermaid
flowchart TD
  README["README requirements"] --> OpenSpec["OpenSpec capability specs"]
  ResearchNotes["Supporting research notes"] --> OpenSpec
  AngularDocs["Angular 20 official docs"] --> OpenSpec
  TypeScriptResearch["TypeScript and validation research"] --> OpenSpec
  OpenSpec --> RepoSpec["docs/technical-implementation-spec.md"]
  RepoSpec --> Linear["Linear tasks NEX-37 to NEX-48"]
  Linear --> Code["Implementation"]
  Code --> Verification["Tests, build, and manual verification"]
```

Linear is the execution tracker. OpenSpec and this document are the technical decision source. If a decision is missing during implementation, stop and ask before changing scope, dependencies, domain models, or task order.

## Interview Delivery Notes

Treat this as a scoped frontend interview deliverable: solve the requested behavior, keep the implementation readable, verify edge cases, and leave time for build/test/manual checks. Do not trade a working, reviewable solution for speculative architecture or visual redesign.

Apply that discipline as follows:

- Resolve the highest-risk behavior first: heatmap performance, then metrics cache/race-safety, then the typed auto-scaling form.
- For large data surfaces, preprocess into lookup structures before render and avoid per-cell work in templates.
- For async UI, verify loading, empty, error, cache hit/miss, and rapid interaction behavior.
- For forms, verify dynamic add/remove behavior, derived cost updates, invalid states, and final payload shape.
- At the end of each block, record the command or manual scenario that proved the behavior.

## Current State and Constraints

Current heatmap:

- Uses direct `HttpClient` in the component.
- Uses default change detection.
- Builds `gridData` by filtering and sorting metrics per server.
- Hardcodes 30 day headers in the template.
- Renders from `gridData[server.id]`.

Current metrics viewer:

- Injects `HttpClient` directly in `ServerMetricsComponent`.
- Uses manual subscriptions.
- Has no cache.
- Can render stale responses when selection changes quickly.

Current auto-scaling form:

- Uses untyped `FormGroup`.
- Uses stale fields: `instanceType`, `minInstances`, `maxInstances`.
- Does not match `ScalingPolicy`.
- Uses a static `estimatedCost`.

Known data mismatch:

- README says the seed creates 500 servers x 60 days.
- Current `seed.js` creates 500 servers x 30 days.
- Current `seed.js` log says 300 servers and 3000 metrics.
- Implementation should make heatmap dates data-driven instead of hardcoding 30 or 60 days.

## Target Design

### Heatmap performance

`ServerHeatmapComponent` will use `ChangeDetectionStrategy.OnPush`. Data will be transformed after API load into a render-ready view model:

- Date columns derived from metric timestamps.
- Server rows derived from loaded servers.
- Cells pre-resolved from an indexed structure such as `Map<serverId, Map<dateKey, Metric>>`.

The template will iterate rows and cells using `@for` with stable `track` expressions. It will not call lookup or calculation methods inside heatmap loops.

First pass uses Angular core only: indexed data, immutable assignments, stable tracking, and native scroll containers. If that still freezes with the intended dataset, the fallback is to add Angular CDK virtual scroll rather than implement custom virtual scrolling.

### Metrics network cache

Create a dedicated service for server and metrics HTTP access. `ServerMetricsComponent` must not inject `HttpClient` directly.

The service will cache metrics by `serverId` for the current browser session. Preferred implementation:

- `Map<string, Observable<Metric[]>>`
- cache miss creates an HTTP request
- shared in-flight request via `shareReplay({ bufferSize: 1, refCount: false })`
- cache hit returns the cached observable instantly
- failed metric requests do not become successful cache entries

The component will model selected server id as reactive state and derive the current view with `switchMap`. The view must show idle, loading, loaded, empty, and error states. Subscriptions should be managed with `async`, `toSignal`, or `takeUntilDestroyed`.

HTTP error handling is part of the metrics networking feature, but a global HTTP interceptor is not a first-pass requirement. Keep errors recoverable locally in the metrics service/component flow. Add a minimal global error-normalization interceptor only as an optional follow-up if implementation exposes duplicated cross-cutting behavior and time remains.

### Auto-scaling policy form

The form must match `ScalingPolicy` from `src/app/models/scaling-policy.model.ts`:

```ts
interface ScalingPolicy {
  policyName: string;
  baseInstanceType: 't3.medium' | 'm5.large' | 'c6g.xlarge';
  baseNodes: number;
  rules: ScalingRule[];
}
```

Rules must be represented by a typed `FormArray`, where each rule has:

- `metric: 'CPU' | 'RAM'`
- `operator: '>' | '<'`
- `threshold: number`
- `adjustment: number`

Estimated cost must be derived with Angular Signals and `INSTANCE_PRICES`. Default formula:

```ts
baseNodes * INSTANCE_PRICES[baseInstanceType]
```

Rules do not affect cost because the README does not define rule-based pricing. `rules: []` is valid because the README does not require a minimum rule count.

## TypeScript and Validation Decisions

Do not add Zod for this technical test.

Reason:

- `package.json` does not include Zod.
- The README does not request runtime validation or new dependencies.
- The evaluated work is Angular performance, strict typing, typed reactive forms, RxJS caching, request cancellation, and Signals.
- Zod is useful at real API boundaries, config boundaries, and persisted payload boundaries, but it would be optional scope here.
- Large metric payloads must not be parsed repeatedly or validated inside render paths.

Implementation will rely on:

- Strict TypeScript interfaces from `src/app/models`.
- Typed `HttpClient.get<T>()` calls at service/component boundaries.
- Pure typed helpers for data transformation.
- Angular Reactive Forms validators for local form validation.
- RxJS and Signals for async and derived UI state.

TypeScript patterns:

- Use `Map` for runtime dynamic keys such as `serverId`, date keys, and per-server metric cache.
- Use `Record` only for finite key unions, such as `INSTANCE_PRICES`.
- Use literal unions or discriminated unions for finite UI states such as `idle`, `loading`, `loaded`, `empty`, and `error`.
- Do not introduce `any`.
- Use `unknown` only at real untrusted boundaries if one appears, and narrow it before use.
- Do not replace `any` with broad casts such as `as SomeType` unless the code has already established that shape.
- Avoid generic helpers unless the generic type appears in the function contract in a way that connects input and output.
- Keep data helpers pure and testable outside Angular components.
- Derive local types from existing model contracts instead of duplicating domain definitions.
- Use explicit typed form aliases for `ScalingPolicy` and `ScalingRule` controls to keep reactive forms readable without weakening strictness.
- Prefer finite unions from the models for UI options, rather than stringly-typed arrays that can drift from the domain.

Implementation-specific application:

- Heatmap: type the view model separately from API models, for example `HeatmapColumn`, `HeatmapRow`, and `HeatmapCell`, while keeping `Server` and `Metric` as source contracts.
- Metrics: type cache keys and observables explicitly, for example `Map<string, Observable<Metric[]>>`, and model UI state as a finite union when adding `idle/loading/loaded/empty/error`.
- Auto-scaling: derive form control types from `ScalingPolicy` and `ScalingRule`; do not use `UntypedFormGroup`, `UntypedFormArray`, broad casts, or `any`.
- Zod: do not add it for this test; it remains a future option for real external boundaries, not for the local mock API or hot render paths.

```mermaid
flowchart LR
  ExternalData["json-server API data"] --> TypedBoundary["Typed HttpClient boundary"]
  TypedBoundary --> PureHelpers["Pure TS helpers"]
  PureHelpers --> ViewModels["Typed view models"]
  ViewModels --> AngularTemplates["Angular templates"]
  AngularTemplates --> UserInteraction["User interaction"]

  Zod["Zod runtime schemas"] -. "not used in this test" .-> TypedBoundary
```

## File-Level Implementation Map

### US1 / NEX-34: Heatmap performance

| Linear task | Files to inspect | Files to edit | Technical pattern | Verification |
| --- | --- | --- | --- | --- |
| `NEX-37` | `README.md`, `seed.js`, `src/app/components/server-heatmap/server-heatmap.component.ts`, `src/app/components/server-heatmap/server-heatmap.component.html`, `src/app/models/server.model.ts`, `src/app/models/metric.model.ts` | Linear comment only unless findings require docs update | Audit current data flow, hardcoded dates, repeated `filter/sort`, DOM/render cost, and seed mismatch | Findings tied to README only |
| `NEX-38` | Heatmap component files and model files | `src/app/components/server-heatmap/server-heatmap.viewmodel.ts`, `src/app/components/server-heatmap/server-heatmap.viewmodel.spec.ts`, `src/app/components/server-heatmap/server-heatmap.component.ts` | `Map<ServerId, Map<DateKey, Metric>>` internally; materialized `HeatmapColumn[]`, `HeatmapRow[]`, `HeatmapCell[]` for render | Pure tests for ordering, missing metrics, known cell mapping, and no `any` |
| `NEX-39` | `server-heatmap.component.ts`, `server-heatmap.component.html` | Same component TS and HTML, optionally SCSS only if dense-grid styles hurt performance | `ChangeDetectionStrategy.OnPush`, immutable view-model assignment, stable `@for track`, no template lookup methods | Build, static template inspection, cell detail still works |
| `NEX-40` | `seed.js`, generated `db.json`, scripts in `package.json` | `seed.js`, generated `db.json` if committed/needed by workflow | 500 servers x 60 days, truthful log, verify generated scale | `npm run seed`, count data, `npm run build`, browser smoke if available |

Heatmap data flow:

```mermaid
flowchart TD
  ServersAPI["GET /servers"] --> ComponentLoad["ServerHeatmapComponent load"]
  MetricsAPI["GET /metrics"] --> ComponentLoad
  ComponentLoad --> Index["Build Map<serverId, Map<dateKey, Metric>>"]
  Index --> Columns["Derive sorted HeatmapColumn[]"]
  Index --> Rows["Materialize HeatmapRow[] with HeatmapCell[]"]
  Columns --> Template["@for columns"]
  Rows --> Template["@for rows and cells"]
  Template --> Detail["Click populated cell -> selected Metric detail"]
```

### US2 / NEX-35: Metrics network cache

| Linear task | Files to inspect | Files to edit | Technical pattern | Verification |
| --- | --- | --- | --- | --- |
| `NEX-41` | `src/app/components/server-metrics/server-metrics.component.ts`, `.html`, `src/app/models/server.model.ts`, `src/app/models/metric.model.ts` | `src/app/services/server-metrics.service.ts` or colocated `src/app/components/server-metrics/server-metrics.service.ts`, plus service spec | Dedicated service owns servers and metrics API calls | Component no longer injects `HttpClient` directly |
| `NEX-42` | Service from `NEX-41` | Service and service spec | `Map<string, Observable<Metric[]>>` with `shareReplay({ bufferSize: 1, refCount: false })`; do not cache failed requests | Cache miss, cache hit, shared in-flight request, retry after error |
| `NEX-43` | `server-metrics.component.ts`, `.html` | Component TS and template | selected server as stream/signal, `switchMap` latest-selection-wins, `async` or `toSignal` consumption | Rapid A -> B selection never shows stale A |
| `NEX-44` | Metrics component files | Component TS/HTML, possibly small typed state helper | Discriminated union for `idle/loading/loaded/empty/error` if state complexity warrants it; local recoverable HTTP error handling first, optional interceptor only if duplicated cross-cutting normalization appears | UI states visible and stream remains usable after error |

Metrics state flow:

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> loading: server selected
  loading --> loaded: metrics returned with rows
  loading --> empty: metrics returned empty
  loading --> error: request failed
  loaded --> loading: different uncached server selected
  loaded --> loaded: cached server selected
  empty --> loading: different server selected
  error --> loading: user retries/selects server
```

### US3 / NEX-36: Auto-scaling policy form

| Linear task | Files to inspect | Files to edit | Technical pattern | Verification |
| --- | --- | --- | --- | --- |
| `NEX-45` | `src/app/models/scaling-policy.model.ts`, `auto-scaling-form.component.ts`, `.html` | Auto-scaling component TS and spec | Strictly typed `FormGroup` matching `ScalingPolicy`; remove old fields not in model | Initial `getRawValue()` conforms to `ScalingPolicy` |
| `NEX-46` | Auto-scaling component files | Component TS/HTML and spec | Typed `FormArray` for `ScalingRule[]`; factory for rule groups | Add/remove rule preserves typed payload |
| `NEX-47` | `INSTANCE_PRICES`, auto-scaling component files | Component TS/HTML and cost helper if useful | Signal-derived cost using `INSTANCE_PRICES`; no invented rule pricing | Cost updates with `baseInstanceType` and `baseNodes` |
| `NEX-48` | Auto-scaling component and model files | Component TS/spec | Submit payload exactly matches `ScalingPolicy`; no `any`; no extra fields | Build and submit payload test |

Auto-scaling form shape:

```mermaid
classDiagram
  class ScalingPolicy {
    string policyName
    baseInstanceType
    number baseNodes
    ScalingRule[] rules
  }
  class ScalingRule {
    metric
    operator
    number threshold
    number adjustment
  }
  class INSTANCE_PRICES {
    t3.medium
    m5.large
    c6g.xlarge
  }
  ScalingPolicy "1" --> "*" ScalingRule
  ScalingPolicy --> INSTANCE_PRICES : baseInstanceType prices
```

## Edge Cases

Heatmap:

- Missing metric for a server/day renders a neutral or empty cell.
- Metrics can arrive unsorted.
- Servers can have no metrics.
- Date count must be data-driven.
- Cell detail must still open and close.
- Scroll must remain usable on the generated dataset.

Metrics:

- Empty `serverId` must not call metrics API.
- First server visit waits for API delay.
- Returning to a visited server uses cache.
- Duplicate requests for the same uncached server share the in-flight request.
- Rapid selection A -> B must only show B.
- Error state must not break future selections.
- Failed requests must not remain permanently cached.
- A global HTTP interceptor is optional only if local error handling becomes duplicated across unrelated HTTP flows.

Auto-scaling:

- No `any`.
- Instance type options must come from the model/pricing values, not stale UI values.
- Empty rules array remains valid.
- Removing the last rule must not break the form.
- Invalid or incomplete cost inputs must not throw.
- Submitted payload must not include old fields.

## Selective TDD Plan

Use TDD where behavior is deterministic and valuable to lock down:

- Heatmap indexing and row/cell view model.
- Metrics service cache miss, cache hit, shared in-flight request, and retry after error.
- Metrics latest-selection-wins behavior.
- Auto-scaling form initialization, add/remove rules, cost calculation, and submitted payload shape.

Do not write brittle unit tests for framework internals:

- Do not test Angular's own `OnPush`, Signals, Reactive Forms, or `@for` implementation.
- Do not snapshot the full 500 x 60 DOM.
- Do not test Tailwind colors or pixel-perfect layout.
- Verify static constraints by code review and build: no direct `HttpClient` in `ServerMetricsComponent`, no `any`, no heatmap lookup methods in template, `OnPush` present.

Minimum final verification after code implementation:

```bash
npm run build
```

Run `npm test` when dependencies and browser test runner are installed and available.

## Non-Goals

- No NgRx, Akita, SignalStore, or external state management.
- No Signal Forms or `httpResource`.
- No Zod or schema-first rewrite for this technical test.
- No IndexedDB, service worker, offline mode, polling, WebSockets, or persistent cache.
- No product redesign.
- No policy persistence or server-side scaling execution.
- No invented rule-based pricing formula.

## OpenSpec Traceability

- Heatmap capability: `openspec/changes/ulysesuite-infrastructure-dashboard/specs/heatmap-performance/spec.md`
- Metrics capability: `openspec/changes/ulysesuite-infrastructure-dashboard/specs/metrics-network-cache/spec.md`
- Auto-scaling capability: `openspec/changes/ulysesuite-infrastructure-dashboard/specs/auto-scaling-policy-form/spec.md`
- Technical design: `openspec/changes/ulysesuite-infrastructure-dashboard/design.md`
- Implementation checklist: `openspec/changes/ulysesuite-infrastructure-dashboard/tasks.md`
