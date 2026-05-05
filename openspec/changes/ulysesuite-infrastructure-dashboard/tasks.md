## 1. Spec and setup

- [x] 1.1 Validate the README requirements against current Angular, model, component, and seed files; align findings to Linear task `NEX-37`.
- [ ] 1.2 Keep OpenSpec artifacts, `docs/technical-implementation-spec.md`, and Linear implementation comments aligned before app code changes.
- [ ] 1.3 Apply TypeScript guardrails across all tasks: derive types from existing models, use `Map` for runtime keys, `Record` for finite unions, discriminated unions for UI states, `unknown` only at real untrusted boundaries, no broad casts, no `any`, and no Zod for this test.
- [ ] 1.4 Treat the work as a frontend interview deliverable: keep scope tight, solve the README behavior first, and record edge cases plus command/manual verification for each completed block.

## 2. Heatmap performance

Implementation guardrails: apply OnPush, derived/preprocessed state, immutable view-model replacement, and stable `@for (...; track ...)`. Do not introduce zoneless Angular or CDK virtual scroll in the first pass; virtual scroll remains a fallback only if the README-required optimization still freezes.

- [x] 2.1 `NEX-38`: Add focused tests for heatmap indexing, missing metrics, date ordering, and stable row/cell output in a pure view-model spec near `src/app/components/server-heatmap/`.
- [x] 2.2 `NEX-38`: Build an indexed heatmap view model with date columns, server rows, and pre-resolved cells using `Map<ServerId, Map<DateKey, Metric>>` internally.
- [x] 2.3 `NEX-39`: Apply `ChangeDetectionStrategy.OnPush`, immutable assignments, and stable `@for track` expressions in `server-heatmap.component.ts/html`.
- [x] 2.4 `NEX-39`: Remove hardcoded day rendering and template lookup/calculation methods from heatmap loops.
- [ ] 2.5 `NEX-40`: Verify scrollability and cell detail interaction with the seeded 500-server / 60-day dataset.

## 3. Metrics network cache

Implementation guardrails: apply the Angular data-service boundary, RxJS latest-selection-wins flow, and recoverable stream error handling. Keep `shareReplay` because the README names it. Do not introduce `httpResource`, SignalStore, `rxMethod`, or external state management.

- [ ] 3.1 `NEX-41`: Create a dedicated metrics data service that owns server and metric HTTP requests.
- [ ] 3.2 `NEX-42`: Add service tests for cache miss, cache hit, shared in-flight request, and retry after error.
- [ ] 3.3 `NEX-42`: Implement per-server in-memory cache with `Map<string, Observable<Metric[]>>` and `shareReplay`.
- [ ] 3.4 `NEX-43`: Refactor the component selection flow to use `switchMap` and latest-selection-wins behavior.
- [ ] 3.5 `NEX-44`: Add explicit idle, loading, loaded, empty, and error UI states.
- [ ] 3.6 `NEX-44`: Keep HTTP errors recoverable locally; add a global HTTP error interceptor only as an optional follow-up if duplicated cross-cutting error normalization appears and time remains.

## 4. Auto-scaling policy form

Implementation guardrails: use a typed form model, dynamic array controls, and computed-derived-state patterns, implemented with Angular 20 typed reactive forms because the README requires `FormGroup` and `FormArray`. Do not use Signal Forms, Zod, or runtime schema validation for this technical test.

- [ ] 4.1 `NEX-45`: Add tests for initial typed form value and replace the untyped form with a strictly typed reactive `FormGroup` matching `ScalingPolicy`.
- [ ] 4.2 `NEX-46`: Implement typed `FormArray` controls and tests for dynamic `ScalingRule` add/remove behavior.
- [ ] 4.3 `NEX-47`: Derive estimated cost with Angular Signals using `INSTANCE_PRICES` and verify cost updates.
- [ ] 4.4 `NEX-48`: Ensure submitted payload has no extra fields and introduces no `any`.
- [ ] 4.5 Document that Zod is not used; runtime schema validation is out of scope for this technical test.

## 5. Final verification

- [ ] 5.1 Run `npm test` when dependencies and browser test runner are available.
- [ ] 5.2 Run `npm run build` as minimum final verification.
- [ ] 5.3 Review static constraints: no direct `HttpClient` in `ServerMetricsComponent`, no `any`, no heatmap template lookup methods, and `OnPush` applied.
- [ ] 5.4 Summarize verified interview-delivery scenarios: heatmap large dataset usability, metrics cache/race/error behavior, auto-scaling dynamic rules/cost/payload, and any verification that could not be run.
