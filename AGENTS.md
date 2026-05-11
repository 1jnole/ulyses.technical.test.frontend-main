## Scope

- Treat `README.md` as the exercise statement. Use `docs/ARCHITECTURE.md`, `docs/TECHNICAL_DELIVERY.md`, `docs/SERVER_HEATMAP_FLOW.md`, and `docs/SERVER_METRICS_FLOW.md` for delivered implementation context. Use `openspec/` for change plans and history, not as the main operating guide.

## Repository Layout

- `src/app` contains the Angular entry point, app config, and root routes.
- `src/app/dashboard` is the dashboard domain boundary.
- `src/app/dashboard/models` contains shared dashboard contracts and constants.
- `src/app/dashboard/data-access` contains cross-feature API access.
- `src/app/dashboard/layout` contains shell layout components.
- `src/app/dashboard/features/{server-heatmap,auto-scaling,server-metrics}` contains feature views and feature-specific helpers.
- `e2e/` contains Playwright acceptance tests. Unit and Angular integration specs live beside source files as `*.spec.ts`.

## Commit Convention

- Prefer one final PR for the technical test, with commits grouped by coherent implementation block.
- Use concise Conventional Commit style: `docs:`, `test:`, `feat:`, `fix:`, `refactor:`, or `chore:`.
- Suggested commit grouping: spec/baseline, heatmap performance, metrics cache/race-safety, auto-scaling typed form, final verification cleanup.

## OpenSpec Workflow

- Use OpenSpec for meaningful behavior changes, architecture decisions, or multi-step feature work. Skip it for narrow bug fixes, formatting, mechanical refactors, and doc-only edits unless the task asks for a spec update.
- Before implementing a scoped feature, check `openspec/changes/` for an active change that already covers it. Continue that change instead of creating a duplicate.
- Keep active change artifacts together under `openspec/changes/<change-id>/`: `proposal.md` for intent and scope, `specs/**/spec.md` for observable behavior, `design.md` for technical approach, and `tasks.md` for the implementation checklist.
- Put behavior contracts in `spec.md`; keep framework choices, class names, and step-by-step implementation details in `design.md` or `tasks.md`.
- Update `tasks.md` as work completes and update the proposal/design/specs when implementation changes scope or observable behavior.
- If the OpenSpec CLI is available, use `openspec status --change <change-id>` while planning and `openspec validate <change-id>` before treating the change as ready. Archive completed changes only when explicitly asked.

## Approval And Merge Rules

- Do not implement an OpenSpec proposal until the user has explicitly accepted the proposal and validated the relevant spec. Drafting or revising the proposal/spec is allowed when requested.
- Do not treat a spec as accepted, validated, or ready based only on agent judgment. If acceptance is unclear, ask before implementation.
- If implementation reveals a needed scope or behavior change, update the OpenSpec artifacts and ask for confirmation before continuing beyond the approved scope.
- Do not merge, squash, rebase shared history, deploy, release, or push to a shared branch without explicit user consent.
- Do not ask to merge until the relevant local verification has passed and CI in `.github/workflows/ci.yml` is green. If CI cannot be checked, report that clearly and wait for user approval.
- Do not mark a task complete while required checks are failing, skipped without explanation, or still running.
- Do not add dependencies, change package-manager files, or rewrite broad formatting without user approval unless it is the smallest necessary fix for the accepted task.

## Subagent Workflow

- Use subagents for bounded, independent work that can run in parallel: repository exploration, official documentation research, OpenSpec draft review, CI/log investigation, focused test analysis, or isolated implementation slices with clear ownership.
- Before delegating, define the subagent scope, expected output, and files or directories it may inspect or edit. Do not delegate vague tasks such as "fix the app" or "finish the feature".
- Prefer read-only subagents during investigation, planning, OpenSpec drafting, and review. Treat their findings as inputs; verify important claims against repo files, official docs, local tests, or CI before acting on them.
- Use implementation subagents only after the relevant proposal/spec has been accepted by the user. Give each implementation subagent non-overlapping file ownership and require a summary of changed paths, commands run, and remaining risks.
- Do not let subagents bypass approval gates. Subagents cannot accept proposals, validate specs on behalf of the user, approve scope changes, decide that CI is green, merge, deploy, release, or push shared branches.
- The main agent owns integration: review subagent output, reconcile conflicts, run or report verification, update OpenSpec tasks, and explain what remains unverified.
- For CI failures, subagents may inspect logs or isolate likely causes, but the main agent must connect the fix back to the failing check and confirm the final status.
- If subagent work discovers new scope, stop implementation beyond the approved boundary, update the relevant OpenSpec artifacts, and ask for user confirmation.

## Commands

- Install dependencies with `npm install`.
- Generate the mock dataset with `npm run seed`; this creates ignored `db.json`.
- Start the delayed mock API with `npm run api`; it serves `db.json` on port 3000 with a 2.5 second delay.
- Start the Angular app with `npm start`.
- Run static checks with `npm run format:check`, `npm run lint`, and `npm run typecheck`.
- Run unit/integration tests with `npm test` or `npm run test:ci`; these use Karma and Jasmine.
- Run browser acceptance tests with `npm run test:e2e`; these use Playwright.
- Build with `npm run build`.
- For broad changes, prefer `npm run verify` when practical; it runs formatting, lint, typecheck, headless tests, and build.

## Implementation Constraints

- Use Angular 20+ standalone components, lazy routes, and the new template control flow.
- Keep TypeScript strict. Do not introduce `any`; avoid non-null assertions by modeling nullable states explicitly.
- Do not add external state management libraries such as NgRx or Akita.
- Prefer Angular Signals and `computed()` for local and derived state. Use RxJS for async flows, request cancellation, sharing, and caching.
- Keep HTTP access in services or feature data-access classes, not directly in templates or presentation logic.
- Use typed Reactive Forms for forms; avoid untyped controls.
- Use `@app/...` and `@dashboard/...` aliases or shallow relative imports. Do not import from `src/...`, and avoid deep relative imports of 3 or more levels. Do not use `@shared/...` until `src/app/shared` exists.
- Follow the existing SCSS, Tailwind utility, Prettier, and ESLint configuration instead of introducing new style systems.
- Keep generated or heavy files out of agent context and source control: `db.json`, `dist/`, `.angular/cache/`, `node_modules/`, `coverage/`, `test-results/`, and `playwright-report/`.

## Feature Guidance

- For `ServerHeatmapComponent`, avoid template method calls inside `@for` loops, use `ChangeDetectionStrategy.OnPush`, preprocess flat API data into O(1) lookup structures, and keep massive DOM rendering under control with Angular-compatible techniques such as CDK virtual scroll.
- For `AutoScalingFormComponent`, keep a strictly typed reactive form aligned with `ScalingPolicy`, use `FormArray` for dynamic rules, and calculate estimated cost with Signals from `INSTANCE_PRICES`.
- For `ServerMetricsComponent`, keep fetching and caching in a dedicated service, cache previously loaded server data, use cancellation-friendly RxJS operators such as `switchMap`, and manage subscriptions with `async`, `toSignal`, or `takeUntilDestroyed`.

## Done When

- Changes are scoped to the requested behavior and preserve existing Angular, RxJS, Signals, Tailwind, and testing conventions.
- The relevant build or test command has been run when practical. For doc-only changes, a content review is enough; for skipped checks, document the reason.
- User-facing behavior handles loading, empty, error, and rapid-interaction states where the touched surface needs them.
- Do not rewrite the exercise statement, mock API contract, generated data, or unrelated planning docs unless the task explicitly asks for it.
