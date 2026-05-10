# Technical Delivery Notes

This document summarizes the work delivered on top of the original project, using the root `README.md` as the source of truth for the technical test requirements.

The goal was to meet the requested behavior without changing the business scope, while keeping the code readable, maintainable, and easy to review.

## Executive Summary

- The heatmap was optimized by moving work out of the template, preparing render-ready data, and reducing DOM pressure with virtual scroll.
- The auto-scaling form was rebuilt as a strictly typed reactive form with dynamic rules and live cost calculation.
- Server metrics data loading was moved to a service with cache and cancellation-friendly RxJS flow.
- A safety harness was added with unit tests, Playwright smoke tests, formatting, linting, type checking, and CI validation.
- The high-level scaffold evolution and architecture rationale are documented in `docs/ARCHITECTURE.md`.

## Requirement Coverage

| Area           | What was delivered                                                                                                                                                     | Why                                                                                                                                                                                                      |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server Heatmap | `OnPush`, no method calls inside `@for` loops, render-ready grid structure, O(1) metric lookups, CDK virtual scroll for DOM control, and a separated detail component. | The original issue was a mix of repeated template work and too many DOM nodes. Preprocessing data keeps rendering cheap, while virtual scroll keeps the browser from rendering the full dataset at once. |
| Auto Scaling   | Strictly typed reactive form aligned with `ScalingPolicy`, dynamic rules with `FormArray`, live estimated cost with Signals, and explicit option models.               | The README asks for a typed dynamic form. `FormArray` fits user-defined rules, and Signals fit derived cost state from current form values.                                                              |
| Server Metrics | HTTP logic moved to a service, cached loaded server metrics, cancellation-friendly RxJS flow, and managed subscription patterns.                                       | Fetching, caching, and race-condition handling belong outside the UI template. The component stays focused on selection and rendering.                                                                   |

## Safety Harness

| Safety layer           | What it covers                                                                                                        | Why it was added                                                                                |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Unit tests             | Component behavior, service behavior, mappers, typed form behavior, cache and async flows.                            | To protect the expected behavior while refactoring implementation details.                      |
| Playwright smoke tests | App boot, navigation, heatmap rendering, metric detail modal, server metrics selection, and auto-scaling submit flow. | To freeze the main browser-level user flows from the initial app and catch runtime regressions. |
| Browser/runtime checks | Console errors and unexpected API calls in the smoke flow.                                                            | Some regressions only appear in the browser even when TypeScript compiles.                      |
| CI workflow            | Clean install, build, Angular unit tests, Playwright browser install, and smoke tests.                                | To confirm the project works outside the local development environment.                         |

The tests were added before and during the refactor, not only at the end. As the implementation became more structured, the tests were updated and extended to keep the feedback loop useful.

## Tooling

| Tooling            | Why                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| Prettier           | Keeps formatting consistent across the repository, independent of editor settings.                 |
| ESLint             | Enforces Angular and TypeScript rules so code style and common mistakes are checked automatically. |
| `typecheck` script | Validates strict TypeScript compilation for app and spec code.                                     |
| `verify` script    | Groups the main local checks so the reviewer can run a single command for the usual quality gate.  |
| GitHub Actions CI  | Runs the important checks in a clean environment to avoid hidden local setup assumptions.          |

## Code Quality Decisions

| Decision                                            | Why                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Use `protected readonly` for template-only members. | Angular templates can access `protected` members, so they do not need to be public. This keeps the component API smaller and makes intent clearer. `readonly` also prevents accidental reassignment.                                                                                                |
| Keep a consistent class member order.               | Dependencies first, then template state, then template handlers, then private helpers. This makes components faster to scan without adding unnecessary architecture.                                                                                                                                |
| Prefer strict TypeScript over loose shapes.         | Typed forms, typed mappers, `satisfies`, `Record<Union, Value>`, and no `any` make invalid states harder to introduce while keeping the code understandable.                                                                                                                                        |
| Derive auto-scaling instance types once.            | `BASE_INSTANCE_TYPES` keeps the same valid values and prices from the original `ScalingPolicy`, but derives `BaseInstanceType` from a single tuple and checks `INSTANCE_PRICES` with `satisfies Record<BaseInstanceType, number>`. This is a typing/maintainability change, not new business logic. |
| Do not add Zod.                                     | Zod is useful for unknown external data, but the README does not request a runtime schema dependency and the mock API contract is defined by the project. Angular validators, strict models, typed mapping, and tests provide a practical safety net without overengineering.                       |
| Keep new rules empty until completed.               | The form should not silently invent business values. The user creates the scaling rule, and the form only allows submit once the rule is valid.                                                                                                                                                     |

## Scope Decisions

| Decision                                                                                          | Why                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The mock backend contract and data shape were not redesigned.                                     | They are part of the original exercise and make the solution comparable to the README requirements.                                                                                                                                                                                                                                                                                               |
| The root `README.md` was left unchanged.                                                          | It is the statement of the technical test and should remain comparable for review.                                                                                                                                                                                                                                                                                                                |
| Domain models moved under the dashboard boundary.                                                 | The original README references the initial `src/app/models` location. The contract is preserved, but the files now live under `src/app/dashboard/models` as part of the feature-oriented scaffold.                                                                                                                                                                                                |
| The heatmap optimization does not rely on changing the seed.                                      | The expected approach is to run the provided seed and fix the application behavior. The README and seed volume are not perfectly aligned, but that inconsistency was treated as part of the exercise input instead of being solved by editing the generator. If the data volume grows, the browser can become the incident point, so the fix belongs in the app rendering/data-preparation layer. |
| No external state management library was added.                                                   | The README asks to use native Angular, RxJS, and Signals patterns.                                                                                                                                                                                                                                                                                                                                |
| Auto-scaling submit remains demo behavior.                                                        | The requested scope is typed form, dynamic rules, and cost calculation, not API persistence.                                                                                                                                                                                                                                                                                                      |
| Auto-scaling threshold percentage bounds were detected but not added.                             | `CPU` and `RAM` thresholds look percentage-like, but the root `README.md` and original form do not define a `0..100` rule for `ScalingRule.threshold`. The form keeps the required-field validation needed to build a typed rule and avoids adding extra business validation.                                                                                                                     |
| Heatmap uses a general error state when required data cannot be loaded.                           | The grid needs both servers and metrics. A partial experience would require an extra product decision.                                                                                                                                                                                                                                                                                            |
| Heatmap preprocessing was kept in a feature mapper instead of directly inside the component body. | The README asks for O(1) rendering reads. Keeping that transformation in a pure mapper satisfies the behavior while keeping the Angular component smaller and easier to test.                                                                                                                                                                                                                     |
| Visual changes were kept functional rather than brand-led.                                        | Some layout and Tailwind markup changed to support the delivered behavior and reviewability, but the work was not treated as a full visual redesign or rebranding exercise.                                                                                                                                                                                                                       |

## Future Improvements

| Improvement                             | Why it was left for later                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Cache the full heatmap load.            | Useful for repeated navigation, but the README focuses on render performance and O(1) grid reads.                   |
| Add partial heatmap error states.       | Needs a product decision for what to show when only part of the data is available.                                  |
| Calculate real Server Metrics averages. | The inherited static values could be replaced, but that changes displayed business data beyond the requested scope. |
| Persist auto-scaling policies.          | A valid next step, but persistence is not requested by the original README.                                         |

## Verification

The following checks were run successfully:

```bash
npm run typecheck
npm run lint
npm run test:ci
npm run build
npm run format:check
```

Relevant result: the Angular unit test suite completed with `49 SUCCESS`.
