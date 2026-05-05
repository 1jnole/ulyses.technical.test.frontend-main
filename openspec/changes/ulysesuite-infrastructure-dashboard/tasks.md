## 1. Spec and setup

- [ ] 1.1 Validate the README requirements against current Angular, model, component, and seed files; align findings to Linear task `NEX-37`.
- [ ] 1.2 Keep OpenSpec artifacts, `docs/technical-implementation-spec.md`, and Linear implementation comments aligned before app code changes.

## 2. Heatmap performance

- [ ] 2.1 `NEX-38`: Add focused tests for heatmap indexing, missing metrics, date ordering, and stable row/cell output in a pure view-model spec near `src/app/components/server-heatmap/`.
- [ ] 2.2 `NEX-38`: Build an indexed heatmap view model with date columns, server rows, and pre-resolved cells using `Map<ServerId, Map<DateKey, Metric>>` internally.
- [ ] 2.3 `NEX-39`: Apply `ChangeDetectionStrategy.OnPush`, immutable assignments, and stable `@for track` expressions in `server-heatmap.component.ts/html`.
- [ ] 2.4 `NEX-39`: Remove hardcoded day rendering and template lookup/calculation methods from heatmap loops.
- [ ] 2.5 `NEX-40`: Verify scrollability and cell detail interaction with the seeded 500-server / 60-day dataset.

## 3. Metrics network cache

- [ ] 3.1 `NEX-41`: Create a dedicated metrics data service that owns server and metric HTTP requests.
- [ ] 3.2 `NEX-42`: Add service tests for cache miss, cache hit, shared in-flight request, and retry after error.
- [ ] 3.3 `NEX-42`: Implement per-server in-memory cache with `Map<string, Observable<Metric[]>>` and `shareReplay`.
- [ ] 3.4 `NEX-43`: Refactor the component selection flow to use `switchMap` and latest-selection-wins behavior.
- [ ] 3.5 `NEX-44`: Add explicit idle, loading, loaded, empty, and error UI states.

## 4. Auto-scaling policy form

- [ ] 4.1 `NEX-45`: Add tests for initial typed form value and replace the untyped form with a strictly typed reactive `FormGroup` matching `ScalingPolicy`.
- [ ] 4.2 `NEX-46`: Implement typed `FormArray` controls and tests for dynamic `ScalingRule` add/remove behavior.
- [ ] 4.3 `NEX-47`: Derive estimated cost with Angular Signals using `INSTANCE_PRICES` and verify cost updates.
- [ ] 4.4 `NEX-48`: Ensure submitted payload has no extra fields and introduces no `any`.
- [ ] 4.5 Document that Zod is not used; runtime schema validation is out of scope for this technical test.

## 5. Final verification

- [ ] 5.1 Run `npm test` when dependencies and browser test runner are available.
- [ ] 5.2 Run `npm run build` as minimum final verification.
- [ ] 5.3 Review static constraints: no direct `HttpClient` in `ServerMetricsComponent`, no `any`, no heatmap template lookup methods, and `OnPush` applied.
