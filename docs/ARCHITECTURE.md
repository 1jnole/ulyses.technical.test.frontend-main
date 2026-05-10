# Architecture Notes

This document gives a high-level view of how the project structure evolved while implementing the requirements from the root `README.md`.

The goal was to improve the application without changing the business scope defined by the exercise. The root `README.md` remains the source of truth, and the application adapts to the provided mock API shape instead of solving performance by changing the seed generator.

## Angular Alignment

The implementation follows the Angular patterns that are relevant for this technical test:

- standalone components;
- lazy-loaded routes/components;
- `ChangeDetectionStrategy.OnPush`;
- Signals and `computed()` for local and derived state;
- Reactive Forms for form behavior;
- simple templates with native control flow such as `@if` and `@for`;
- services for data access and caching;
- strict TypeScript and no `any`.

These choices match the original README constraints and keep the solution close to the Angular stack instead of adding unnecessary libraries.

## Scaffold Evolution

The initial project was mostly organized around a flat `components/` folder.

Simplified initial view:

```txt
src/app/
  components/
  models/
  app.routes.ts
```

That structure was enough for the starter app, but the requested changes introduced feature-specific logic, mappers, services, typed form helpers, tests, and browser smoke coverage.

The delivered version groups the application around the dashboard domain.

Simplified delivered view:

```txt
src/app/
  dashboard/
    dashboard.routes.ts
    layout/
    models/
    data-access/
    features/
      server-heatmap/
      auto-scaling/
      server-metrics/

e2e/
docs/
.github/workflows/
```

Why: this keeps related files close together without turning the project into an oversized enterprise structure. Each requested feature has a clear home, while shared dashboard contracts and API access stay under the same dashboard boundary.

The diagrams are intentionally high-level. Feature internals such as mappers, child components, and feature-specific data-access folders stay inside their corresponding feature folder.

## Main Structure Decisions

| Decision                                               | Why                                                                                                                                                            |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Add a `dashboard/` boundary.                           | The whole app belongs to the infrastructure dashboard domain, so grouping routes, layout, models, data access, and features together keeps ownership clear.    |
| Move shared dashboard models under `dashboard/models`. | The original README mentions the initial `src/app/models` location. The domain contracts are preserved, but their location now matches the dashboard boundary. |
| Keep feature-specific logic inside each feature.       | Heatmap mappers, metrics cache logic, and auto-scaling form helpers are easier to review when they live near the component that uses them.                     |
| Add `e2e/` for browser tests.                          | Smoke flows validate the dashboard as a user experiences it, not as isolated components.                                                                       |
| Add `.github/workflows/ci.yml`.                        | CI checks the project from a clean environment and reduces reliance on local setup.                                                                            |

## Exercise Inputs And Constraints

| Input / constraint | Decision                                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Root `README.md`   | Left unchanged so the original test statement remains comparable for review.                                                                |
| Mock API contract  | Left unchanged. The app adapts to the provided API shape instead of changing the exercise data.                                             |
| `seed.js`          | Kept aligned with the provided starter project. The README/seed volume mismatch is treated as an exercise input, not something to fix here. |

The high-volume scenario was treated as part of the challenge. If the volume grows, the browser can become the incident point, so the fix belongs in rendering and data preparation: preprocess the data, keep lookups cheap, and avoid rendering more DOM than necessary.

## Boundary

This is still a technical-test project, so the architecture intentionally stays lightweight.

The result is a middle ground:

- clearer than the initial flat component folder;
- still small enough to navigate quickly;
- aligned with Angular standalone and lazy-loading practices;
- focused on the requirements from the original README.
