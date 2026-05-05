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

## Implementation Constraints
- Use Angular 20+ standalone components and the new template control flow.
- Keep TypeScript strict. Do not introduce `any`.
- Do not add external state management libraries such as NgRx or Akita.
- Prefer native Angular Signals and RxJS for local state, derived state, cancellation, and caching.
- Keep generated or heavy files such as `db.json`, `dist/`, `.angular/cache/`, and `node_modules/` out of agent context and source control.

## Feature Guidance
- For `ServerHeatmapComponent`, avoid template method calls inside `@for` loops, use `ChangeDetectionStrategy.OnPush`, preprocess flat API data into O(1) lookup structures, and keep massive DOM rendering under control with Angular-compatible techniques.
- For `AutoScalingFormComponent`, implement a strictly typed reactive form matching `ScalingPolicy`, use a `FormArray` for dynamic rules, and calculate estimated cost with Signals from `INSTANCE_PRICES`.
- For `ServerMetricsComponent`, keep HTTP logic in a dedicated service, cache previously loaded server data, use cancellation-friendly RxJS operators such as `switchMap`, and manage subscriptions with `async`, `toSignal`, or `takeUntilDestroyed`.

## Done When
- The relevant build or test command has been run when practical, or the reason it was not run is documented.
- Changes are scoped to the requested behavior and preserve existing project conventions.
- User-facing behavior handles loading, empty, error, and rapid-interaction states where the touched surface needs them.
