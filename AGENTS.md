# AGENTS.md

## Repository Expectations
- This repository is an Angular 20+ standalone application for a UlysesSuite Infrastructure Dashboard.
- Main application code lives in `src/app`; feature views live under `src/app/components`; shared domain models live in `src/app/models`.
- Product and implementation notes live in `docs/` and `openspec/`.
- Use the existing Angular, RxJS, Signals, and TailwindCSS patterns before introducing new abstractions.

## Commands
- Install dependencies with `npm install`.
- Generate the large mock dataset with `npm run seed`; this creates `db.json`.
- Start the delayed mock API with `npm run api`; it serves `db.json` on port 3000 with a 2.5 second delay.
- Start the Angular app with `npm start`.
- Build with `npm run build`.
- Run unit tests with `npm test`.

## Commit Convention
- Prefer one final PR for the technical test, with commits grouped by coherent implementation block.
- Use concise Conventional Commit style: `docs:`, `test:`, `feat:`, `fix:`, `refactor:`, or `chore:`.
- Suggested commit grouping: spec/baseline, heatmap performance, metrics cache/race-safety, auto-scaling typed form, final verification cleanup.
- Do not create one PR per Linear child task unless the user explicitly asks for that workflow.

## Planning Sources
- Treat `README.md` as the product requirement source.
- Treat `openspec/changes/ulysesuite-infrastructure-dashboard/` as the formal technical spec.
- Treat `docs/technical-implementation-spec.md` as the readable implementation spec.
- Treat Linear tasks `NEX-37` through `NEX-48` as the execution tracker.
- If implementation reveals a missing decision, update OpenSpec, docs, or Linear before expanding scope.

## Implementation Constraints
- Use Angular 20+ standalone components and the new template control flow.
- Keep TypeScript strict. Do not introduce `any`.
- Do not add Zod, Signal Forms, `httpResource`, SignalStore, NgRx, Akita, or external state management for this technical test.
- Do not add CDK virtual scroll in the first pass; use it only as a measured fallback if the optimized Angular implementation still freezes.
- Keep HTTP errors recoverable locally; a global HTTP interceptor is optional follow-up only if duplicated cross-cutting normalization appears.
- Use `Map` for runtime keys, `Record` for finite unions, discriminated unions for finite UI states, and avoid broad unsafe casts.
- Prefer native Angular Signals and RxJS for local state, derived state, cancellation, and caching.
- Keep generated or heavy files such as `db.json`, `dist/`, `.angular/cache/`, and `node_modules/` out of agent context and source control.

## Feature Guidance
- For `ServerHeatmapComponent`, avoid template method calls inside `@for` loops, use `ChangeDetectionStrategy.OnPush`, preprocess flat API data into O(1) lookup structures, and keep massive DOM rendering under control with Angular-compatible techniques.
- For `AutoScalingFormComponent`, implement a strictly typed reactive form matching `ScalingPolicy`, use a `FormArray` for dynamic rules, and calculate estimated cost with Signals from `INSTANCE_PRICES`.
- For `ServerMetricsComponent`, keep HTTP logic in a dedicated service, cache previously loaded server data, use cancellation-friendly RxJS operators such as `switchMap`, and manage subscriptions with `async`, `toSignal`, or `takeUntilDestroyed`.

## Done When
- Treat this as a frontend interview deliverable: prefer a scoped, working, verified solution over speculative architecture or visual redesign.
- For each completed block, record the relevant edge cases checked and the command or manual scenario used to verify it.
- The relevant build or test command has been run when practical, or the reason it was not run is documented.
- Changes are scoped to the requested behavior and preserve existing project conventions.
- User-facing behavior handles loading, empty, error, and rapid-interaction states where the touched surface needs them.
