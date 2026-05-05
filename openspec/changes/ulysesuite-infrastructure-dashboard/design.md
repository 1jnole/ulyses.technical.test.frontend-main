## Context

The repository is an Angular 20.3.x standalone application for a UlysesSuite Infrastructure Dashboard. The README requires Angular 20+ features, RxJS, Signals, TailwindCSS, strict typing, no `any`, and no external state management libraries.

Current implementation issues found in the repo:

- `ServerHeatmapComponent` uses default change detection, fetches data directly with `HttpClient`, stores mutable arrays, and maps metrics through repeated `filter` and `sort` work.
- The heatmap template hardcodes 30 day headers and renders cells from `gridData[server.id]`, while the README describes 500 servers and 60 days.
- `seed.js` currently generates 500 servers x 30 days and logs an incorrect 300/3000 message, which conflicts with the README's 60 day statement.
- `AutoScalingFormComponent` uses an untyped `FormGroup`, fields that do not match `ScalingPolicy`, stale instance types, and a static cost.
- `ServerMetricsComponent` injects `HttpClient` directly, uses manual subscriptions, has no cache, and can render stale responses if selections change quickly.

## Goals / Non-Goals

**Goals:**

- Make heatmap rendering data-driven, indexed, and compatible with Angular `OnPush`.
- Make metrics fetching service-owned, cached per server, and race-safe.
- Make the auto-scaling form strictly typed against `ScalingPolicy`.
- Use Angular 20 stable APIs and RxJS 7.8 patterns already aligned with the repo.
- Add selective TDD coverage for deterministic behavior.

**Non-Goals:**

- Do not introduce NgRx, Akita, SignalStore, IndexedDB, service workers, WebSockets, polling, or offline behavior.
- Do not add Zod or convert the app to schema-first runtime validation for this technical test.
- Do not use Signal Forms or `httpResource`; they are not required by the README and are not the stable Angular 20 fit for this project.
- Do not redesign the product UI beyond small readability, focus, loading, empty, and error-state improvements.
- Do not implement custom virtual scrolling as a first pass.
- Do not add features outside the README, such as persisted policies or server-side policy execution.

## Decisions

### Interview delivery discipline

Treat this as a frontend interview deliverable: prioritize correctness, scoped implementation, explicit edge-case handling, and observable verification over speculative architecture or visual redesign. Each completed block should record what was verified and which command or manual scenario proved it.

This discipline does not add new product scope. It only affects how implementation is sequenced, verified, and communicated.

### Heatmap data shape and rendering

Use `ChangeDetectionStrategy.OnPush` and move all per-cell lookup work out of the template. Build a view model after data load with stable server rows, date columns, and pre-resolved cells. The implementation can use `Map<string, Map<string, Metric>>` internally, but the template should iterate arrays of rows and cells so render-time reads are direct property reads.

Alternatives considered:

- Template methods such as `getMetricsForServer(server.id)`: rejected because the README explicitly forbids lookup methods inside `@for`.
- Keeping `gridData[server.id]` only: insufficient because it still encourages data-shape coupling and hardcoded day count.
- Adding CDK virtual scroll immediately: deferred because `@angular/cdk` is not in `package.json`; first pass should avoid new dependencies.

Fallback: if optimized core Angular still freezes with the intended generated dataset, add `@angular/cdk` and virtualize rows rather than writing custom virtual scroll.

### Metrics data ownership and cache

Create a dedicated metrics data service that owns `HttpClient` access for servers and metrics. Cache metrics by `serverId` in memory for the current browser session. Prefer `Map<string, Observable<Metric[]>>` with `shareReplay({ bufferSize: 1, refCount: false })` so simultaneous subscribers share the same in-flight request and later visits resolve instantly.

The component should represent selected server id as a stream or signal, derive metrics with `switchMap`, and expose view states for idle, loading, loaded, empty, and error. Errors should be handled inside the inner request path so one failed selection does not kill future selections. Failed metric requests should not poison the cache; the user should be able to retry by selecting again.

Alternatives considered:

- Cache resolved arrays only: acceptable, but observable caching better covers shared in-flight requests.
- Manual subscriptions in the component: rejected unless paired with `takeUntilDestroyed`; `async` or `toSignal` is preferred.
- TTL or persistence: not required by the README.
- Global HTTP error interceptor: optional follow-up only if implementation reveals duplicated cross-cutting error normalization. The first pass should keep recoverable error handling local to the metrics networking flow, because the README asks for race-safe cached metrics rather than a global HTTP policy.

### Auto-scaling form model

Use strictly typed reactive forms. The form value must match `ScalingPolicy`:

- `policyName: string`
- `baseInstanceType: 't3.medium' | 'm5.large' | 'c6g.xlarge'`
- `baseNodes: number`
- `rules: ScalingRule[]`

Use a typed `FormArray` for `rules`. Each rule contains `metric`, `operator`, `threshold`, and `adjustment`. The existing form fields `instanceType`, `minInstances`, and `maxInstances` should not appear in the submitted payload because they are not part of `ScalingPolicy`.

Estimated cost is a Signal-derived value. Default formula is `baseNodes * INSTANCE_PRICES[baseInstanceType]` because the README says to use `INSTANCE_PRICES` but does not define rule-based pricing. `rules: []` is valid because the interface allows an empty array and the README does not require at least one rule.

Alternatives considered:

- Signal Forms: rejected because the README explicitly asks for a typed reactive `FormGroup`.
- Adding cost effects from rules: rejected as invented behavior.

### TypeScript modeling and validation

Use TypeScript contracts from the existing models as the source of truth. Do not introduce `any`. Use `Map` for runtime dynamic keys such as server ids, date keys, and metric caches. Use `Record` for finite key unions such as `INSTANCE_PRICES`. Use discriminated unions for UI states when the state has meaningful variants.

Do not add Zod for this technical test. TypeScript-only typing is enough for the README requirements because the data source is a local `json-server` mock generated by `seed.js`, and runtime validation is not requested. Zod would be reasonable as a future enhancement at real API or persistence boundaries, but not in the heatmap render path or as a duplicate of Angular form validators.

TypeScript implementation guardrails:

- Derive local helper types from existing model interfaces where possible instead of duplicating domain contracts.
- Use literal unions already present in the models for finite choices such as scaling metrics, operators, and instance types.
- Use `unknown` only at a real untrusted boundary if one appears; narrow it before use. Do not replace `any` with unsafe casts.
- Keep generic helpers small and only introduce generics when the type parameter connects input and output.
- Prefer typed pure functions for transformations that will be tested outside Angular components.
- Keep UI state variants explicit, for example a discriminated union for metrics `idle/loading/loaded/empty/error`.
- For typed forms, prefer explicit control/group aliases derived from `ScalingPolicy` and `ScalingRule` rather than broad casts.

Alternatives considered:

- Zod schemas at API boundaries: rejected for this test because it adds a dependency and runtime parsing outside the README scope.
- Zod schemas in heatmap rendering: rejected because validating large payloads repeatedly or inside render paths would work against the performance goal.
- Broad casts or generic helpers to force types: rejected because they hide the risk the README explicitly asks us to avoid with strict typing.

## Linear Execution Map

Linear is the execution tracker. OpenSpec and this design are the technical decision source.

```mermaid
flowchart TD
  NEX34["NEX-34 US1 Heatmap"] --> NEX37["NEX-37 Audit files and bottlenecks"]
  NEX37 --> NEX38["NEX-38 Build typed O(1) view model"]
  NEX38 --> NEX39["NEX-39 Apply OnPush and template changes"]
  NEX39 --> NEX40["NEX-40 Verify 500 x 60 dataset"]

  NEX35["NEX-35 US2 Metrics"] --> NEX41["NEX-41 Dedicated service"]
  NEX41 --> NEX42["NEX-42 Cache with Map/shareReplay"]
  NEX42 --> NEX43["NEX-43 switchMap selection"]
  NEX43 --> NEX44["NEX-44 UI states"]

  NEX36["NEX-36 US3 Form"] --> NEX45["NEX-45 Typed FormGroup"]
  NEX45 --> NEX46["NEX-46 Typed FormArray"]
  NEX46 --> NEX47["NEX-47 Signal cost"]
  NEX47 --> NEX48["NEX-48 Submit payload"]
```

## File-Level Implementation Map

### US1 Heatmap

- `NEX-37` inspects `README.md`, `seed.js`, `src/app/components/server-heatmap/server-heatmap.component.ts`, `src/app/components/server-heatmap/server-heatmap.component.html`, `src/app/models/server.model.ts`, and `src/app/models/metric.model.ts`.
- `NEX-38` creates a pure typed heatmap view-model helper and tests near `src/app/components/server-heatmap/`.
- `NEX-39` edits the heatmap component TS/HTML to consume the prepared view model with `OnPush` and stable `@for track`.
- `NEX-40` corrects and verifies `seed.js` so the generated dataset matches the README scale.

### US2 Metrics

- `NEX-41` creates a metrics data service and removes direct `HttpClient` ownership from `ServerMetricsComponent`.
- `NEX-42` implements per-server cache in the service.
- `NEX-43` refactors server selection in `ServerMetricsComponent` with `switchMap`.
- `NEX-44` adds explicit typed UI states in the metrics component/template.

### US3 Auto-scaling

- `NEX-45` uses `src/app/models/scaling-policy.model.ts` as the source of truth for the typed form.
- `NEX-46` implements the typed dynamic `FormArray` in the auto-scaling component.
- `NEX-47` derives estimated cost with Signals and `INSTANCE_PRICES`.
- `NEX-48` verifies that submit payloads match `ScalingPolicy` and include no extra fields.

## Risks / Trade-offs

- Full 500 x 60 DOM rendering may still be heavy even with `OnPush` and precomputed cells -> mitigate with CDK virtual scroll only if measured behavior remains poor.
- README says 60 days but current `seed.js` generates 30 -> make heatmap columns data-driven from metrics instead of hardcoded.
- `shareReplay` without invalidation can serve stale data within a session -> acceptable because README asks for instant return to visited servers and does not define invalidation.
- `switchMap` cancels client subscriptions, not server processing -> acceptable for read-only json-server requests.
- Strict typed forms can become verbose -> prefer small type aliases derived from `ScalingPolicy`, not `any`.
- Skipping Zod means API payloads are trusted at the local mock boundary -> acceptable because runtime validation is not a README requirement; revisit only if a real backend or untrusted input boundary appears.

## Migration Plan

- This is a local technical test application, so no runtime migration is needed.
- Implement in order: deterministic tests and helpers, heatmap view model, metrics service/cache, metrics component flow, typed auto-scaling form, final build.
- If adding `@angular/cdk` becomes necessary, update `package.json` and document why the fallback was triggered.

## Open Questions

- None for the first implementation pass. Defaults are documented in this design and in the repository summary.
