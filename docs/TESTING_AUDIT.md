# Testing Audit

This audit reviews the current test suite against the project scope, the root `README.md`, and official Angular/Jasmine/Playwright testing guidance.

The goal is not to make the suite large. The goal is to keep it mature enough for a technical test: clear, behavior-focused, simple to maintain, and with a few meaningful edge cases.

## Sources Checked

- Angular component testing: https://angular.dev/guide/testing/components-basics
- Angular service testing: https://angular.dev/guide/testing/services
- Angular HTTP testing: https://angular.dev/guide/http/testing
- Jasmine spies and async matchers: https://jasmine.github.io/pages/docs_home.html
- Playwright best practices: https://playwright.dev/docs/best-practices
- Playwright locators: https://playwright.dev/docs/locators
- Playwright API mocking: https://playwright.dev/docs/mock

## Overall Verdict

The suite is in a good state for this technical test.

It covers the requested behavior at the right levels:

- pure mappers are tested as pure functions;
- HTTP services are tested with `HttpTestingController`;
- components are mostly tested through rendered DOM and user-facing state;
- Playwright tests cover the main dashboard flows with mocked API data;
- CI runs build, unit tests, and browser smoke coverage.

The main risk is not missing coverage. The main risk is a few tests becoming too coupled to layout details or demo-only behavior.

## What Is Strong

| Area                             | Assessment                                                                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ServerMetricsService` tests     | Strong. They test active request sharing, resolved cache, failed-request retry behavior, and cancellation cleanup. This is the best reference pattern in the repo for service tests. |
| `DashboardApiService` tests      | Solid. They use `HttpTestingController`, verify URLs/methods, and cover server-list caching.                                                                                         |
| `createHeatmapGrid` mapper tests | Strong and simple. They cover chronological columns, stable cell keys, neutral missing cells, populated metrics, and no input mutation.                                              |
| `ServerMetricsComponent` tests   | Good balance. They cover loading, empty, error, cache, cancellation, and visible rendered states.                                                                                    |
| Auto Scaling form tests          | Good coverage of typed form behavior, dynamic rules, cost calculation, invalid thresholds, and submit payload shape.                                                                 |
| Playwright acceptance tests      | Useful browser-level confidence for heatmap, metrics, auto-scaling, runtime console errors, and unexpected API calls.                                                                |

## What To Improve If We Touch Tests Again

| Area                         | Risk                                                                                                                                                   | Recommendation                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| Heatmap component DOM tests  | A few tests are coupled to layout implementation, especially geometry checks and manual virtual-scroll scrolling.                                      | Keep one performance/virtual-scroll guard, but avoid testing exact geometry unless layout clipping is a known product risk. |
| Heatmap modal test           | It loops through cells until a status is found. That works, but it is coupled to grid ordering.                                                        | Prefer a more direct fixture or mapper-level guarantee if this becomes flaky. Do not add more modal permutations.           |
| Auto Scaling submit feedback | `console.log` and `window.alert` are demo behavior. Testing them is acceptable because the original demo path remains, but it is not product-critical. | Keep one small smoke-style assertion only. Avoid expanding tests around alert copy.                                         |
| Playwright smoke test        | It currently covers a lot in one test. That is efficient, but harder to diagnose if it fails.                                                          | Keep smoke small: app boots, main navigation works, one representative data render. Leave full flows to acceptance tests.   |
| Playwright API mock          | One smoke mock only matches `localhost:3000`, while acceptance uses a more flexible host matcher.                                                      | Use the flexible matcher everywhere if the e2e tests are edited again.                                                      |
| `app.component.spec.ts`      | Very shallow.                                                                                                                                          | Acceptable as a basic smoke test. No need to expand unless app-level behavior is added.                                     |

## Edge Cases Already Covered

- Heatmap loading, error, empty data, missing metric cells, unordered metric dates, large dataset rendering.
- Auto Scaling blank dynamic rule, invalid threshold lower/upper bounds, completed dynamic rule payload.
- Server Metrics server-list error, metrics empty state, metrics error recovery, cache reuse, cancelled request retry, duplicate selection.
- Service-level request sharing, cache hit, failed request retry, cancellation cleanup.
- E2E browser runtime errors and unexpected API calls.

This is enough maturity for the scope. More edge cases should be added only when they protect a real requirement.

## Recommended Next Test Changes

If we decide to make one small cleanup pass, do only these:

1. Replace the Playwright smoke API route matcher with the same flexible `localhost|127.0.0.1` matcher used by acceptance tests.
2. Reduce the smoke spec to the minimum boot/navigation/render path, or split the broader flow into named acceptance tests.
3. Remove or downgrade the heatmap geometry assertion unless clipping is a known acceptance requirement.
4. Add one Auto Scaling negative browser-level assertion only if we want an e2e edge case: adding a blank rule keeps submit disabled.

Do not add a large matrix of e2e cases. The current unit/component tests already cover most edge behavior faster and more directly.

## Final Recommendation

Keep the current strategy:

- mapper logic tested as pure unit tests;
- HTTP/cache/cancellation behavior tested at service level;
- component states tested through the DOM;
- only a few Playwright tests for critical user flows.

This gives a mature test suite without turning the technical test into a testing framework exercise.
