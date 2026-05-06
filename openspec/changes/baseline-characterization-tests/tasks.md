## 1. Baseline characterization

- [x] 1.1 Replace brittle starter app assertions with a root router-outlet smoke assertion.
- [x] 1.2 Add shell navigation characterization for the current dashboard routes.
- [x] 1.3 Add heatmap tests for loading servers and metrics, rendering status cells, opening cell details, and closing the detail view.
- [x] 1.4 Add server metrics tests for server options, idle/empty state, loading state, selected-server HTTP request, and rendered metric values.
- [x] 1.5 Add auto-scaling form tests for current shell text, initial submit disabled state, policy-name interaction, and core controls.

## 2. Refactor-safe selectors

- [x] 2.1 Add stable `data-testid` attributes only where tests need a UI contract.
- [x] 2.2 Keep specs free of component state assertions such as `gridData`, `loading`, `serverMetrics`, and `policyForm`.
- [x] 2.3 Keep specs free of functional assertions against Tailwind state classes.
- [x] 2.4 Keep specs free of direct calls to interaction handlers such as `onCellClick` and `onServerChange`.
- [x] 2.5 Add a small DOM test helper for `data-testid` lookup and visible text reads.

## 3. Verification

- [x] 3.1 Run `npx ng test --watch=false --browsers=ChromeHeadless`.
- [x] 3.2 Run `npm run build`.
- [x] 3.3 Run `git diff --check`.
- [x] 3.4 Search specs for fragile implementation couplings before committing.
- [x] 3.5 Commit the baseline as `test: add baseline characterization coverage`.

## 4. Deferred

- [ ] 4.1 Add a minimal smoke/e2e layer in a separate change if desired.
