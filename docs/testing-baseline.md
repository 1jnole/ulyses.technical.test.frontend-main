# Testing Baseline

This document explains the current test baseline before the README migration work starts. The goal is to freeze visible behavior while keeping tests resilient to implementation refactors such as services, RxJS, Signals, view models, or `OnPush`.

## Smoke E2E

The smoke test is the browser-level confidence check. It proves that the app boots, lazy routes resolve, mocked API data reaches the UI, and the main user journey still works.

```mermaid
flowchart TD
    A["npm run test:e2e"] --> B["Playwright starts Angular app"]
    B --> C["Browser opens /"]
    C --> D["App redirects to /heatmap"]

    D --> E["Dashboard shell visible"]
    E --> F["Nav entries visible"]

    C --> G["Mock API in browser"]
    G --> G1["GET /servers"]
    G --> G2["GET /metrics"]
    G --> G3["Unexpected API request fails test"]

    D --> H["Heatmap route"]
    H --> H1["Server names visible"]
    H --> H2["Metric cells visible"]
    H2 --> H3["Open Healthy detail"]
    H2 --> H4["Open Warning detail"]
    H2 --> H5["Open Critical detail"]
    H3 --> H6["Assert status, CPU, RAM"]
    H4 --> H6
    H5 --> H6
    H6 --> H7["Close detail"]

    F --> I["Navigate to Server Metrics"]
    I --> I1["Empty state visible"]
    I1 --> I2["Select server from DOM"]
    I2 --> I3["Loading state visible"]
    I3 --> I4["Metric row visible"]

    F --> J["Navigate to Auto-Scaling"]
    J --> J1["Submit initially disabled"]
    J1 --> J2["Fill policy name"]
    J2 --> J3["Submit enabled"]

    C --> K["Browser error guard"]
    K --> K1["pageerror fails test"]
    K --> K2["console error fails test"]
```

### Smoke Scope

- Covers one composed happy path across shell, heatmap, metrics, and auto-scaling.
- Uses Playwright with deterministic `page.route` API mocks.
- Uses real browser navigation and rendered DOM interactions.
- Uses `data-testid` only as a stable test hook where semantic locators are not enough.
- Does not use snapshots, screenshots as assertions, visual regression, or the real delayed `json-server`.

## Unit And Component Tests

The Karma/Jasmine tests are the characterization layer. They freeze current component behavior in a faster and more focused way than the smoke test.

```mermaid
flowchart TD
    A["npx ng test --watch=false --browsers=ChromeHeadless"] --> B["Angular TestBed"]
    B --> C["Root App Spec"]
    B --> D["Shell Layout Spec"]
    B --> E["Server Heatmap Spec"]
    B --> F["Server Metrics Spec"]
    B --> G["Auto-Scaling Form Spec"]

    C --> C1["router-outlet exists"]

    D --> D1["UlysesSuite branding visible"]
    D --> D2["Navigation labels visible"]

    E --> E1["HttpTestingController"]
    E1 --> E2["Flush /servers"]
    E1 --> E3["Flush /metrics"]
    E2 --> E4["Server names visible"]
    E3 --> E5["Metric cells visible"]
    E5 --> E6["Open Healthy detail"]
    E5 --> E7["Open Warning detail"]
    E5 --> E8["Open Critical detail"]
    E6 --> E9["Assert status, CPU, RAM"]
    E7 --> E9
    E8 --> E9
    E9 --> E10["Close detail"]

    F --> F1["HttpTestingController"]
    F1 --> F2["Flush server options"]
    F2 --> F3["Initial empty state visible"]
    F3 --> F4["Select server through DOM"]
    F4 --> F5["Loading state visible"]
    F5 --> F6["Flush selected metrics"]
    F6 --> F7["Metric values visible"]

    G --> G1["Form shell visible"]
    G --> G2["Submit disabled initially"]
    G2 --> G3["Type policy name through DOM"]
    G3 --> G4["Submit enabled"]
    G --> G5["Instance and capacity controls visible"]
```

### Component Test Scope

- Uses Angular TestBed and `HttpTestingController` instead of the real mock API.
- Drives interactions through rendered DOM controls.
- Asserts visible text, rendered controls, loading states, and user-facing values.
- Avoids component internals such as `gridData`, `loading`, `serverMetrics`, `policyForm`, or method calls like `onServerChange()`.
- Avoids Tailwind classes and nonessential attributes as functional selectors.

## Migration Contract

During the README migration, these tests should keep passing if behavior is preserved:

- State may move to Signals, RxJS streams, services, or view models.
- Components may switch to `ChangeDetectionStrategy.OnPush`.
- HTTP logic may move into dedicated services.
- Data structures may change for O(1) heatmap rendering and metrics caching.

If a test fails, first decide whether the refactor changed visible behavior. If behavior changed intentionally, update the test with a product decision. If behavior did not intentionally change, treat the failure as a regression.
