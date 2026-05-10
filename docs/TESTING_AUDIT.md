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

The main risk is not missing coverage. The main risk was a few tests becoming too coupled to layout details or demo-only behavior. The follow-up branch keeps the coverage but removes the most fragile assertions.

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

| Area                         | Risk                                                                                                                                                   | Recommendation                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Heatmap component DOM tests  | Geometry checks and manual virtual-scroll scrolling can become layout-coupled.                                                                         | The geometry assertion was removed. One virtual-scroll guard remains because it protects the README performance requirement. |
| Heatmap modal test           | Looping through cells until a status is found is coupled to grid ordering.                                                                             | The modal test now opens one known rendered metric cell. The mapper tests keep the status/date permutations covered.         |
| Auto Scaling submit feedback | `console.log` and `window.alert` are demo behavior. Testing them is acceptable because the original demo path remains, but it is not product-critical. | The assertion was simplified to check the save action without depending on the exact alert copy.                             |
| Playwright smoke test        | A broad smoke test is efficient, but harder to diagnose if it fails.                                                                                   | The smoke test now covers boot, main route navigation, and one representative data render. Full flows stay in acceptance.    |
| Playwright API mock          | Smoke and acceptance should intercept the same local API hosts.                                                                                        | The smoke mock now uses the same flexible matcher for `localhost` and `127.0.0.1` as acceptance.                             |
| `app.component.spec.ts`      | Very shallow.                                                                                                                                          | Acceptable as a basic smoke test. No need to expand unless app-level behavior is added.                                      |

## Edge Cases Already Covered

- Heatmap loading, error, empty data, missing metric cells, unordered metric dates, large dataset rendering.
- Auto Scaling blank dynamic rule, invalid threshold lower/upper bounds, completed dynamic rule payload.
- Server Metrics server-list error, metrics empty state, metrics error recovery, cache reuse, cancelled request retry, duplicate selection.
- Service-level request sharing, cache hit, failed request retry, cancellation cleanup.
- E2E browser runtime errors and unexpected API calls.

This is enough maturity for the scope. More edge cases should be added only when they protect a real requirement.

## Recommended Next Test Changes

The cleanup pass applied from this audit did only these:

1. Replaced the Playwright smoke API route matcher with the same flexible local-host matcher used by acceptance tests.
2. Reduced the smoke spec to the minimum boot/navigation/render path.
3. Removed the heatmap geometry assertion because clipping is not an explicit acceptance requirement.
4. Added one Auto Scaling negative browser-level assertion: adding a blank rule keeps submit disabled.

Do not add a large matrix of e2e cases. The current unit/component tests already cover most edge behavior faster and more directly.

## Final Recommendation

Keep the current strategy:

- mapper logic tested as pure unit tests;
- HTTP/cache/cancellation behavior tested at service level;
- component states tested through the DOM;
- only a few Playwright tests for critical user flows.

This gives a mature test suite without turning the technical test into a testing framework exercise.
