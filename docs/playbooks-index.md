# Playbooks Index

This file is the lightweight routing layer for the local course-derived playbooks. The full playbooks are ignored from default agent context through `.aiignore`; open them only when the task touches the matching topic.

## Default Rule

- Do not read full `docs/*-playbook.md` files during routine repo exploration.
- Use this index first, then open only the relevant playbook and section.
- Prefer `rg` searches and heading-targeted reads over loading a whole playbook.
- The README remains the source of truth for the technical test requirements; playbooks are implementation guidance.

## Topic Map

| When the task touches | Consult |
| --- | --- |
| TypeScript domain models, DTOs, mappers, immutable transformations, narrowing, generics, strict typing, service data boundaries | `docs/typescript-coding-playbook.md` |
| Angular standalone components, templates, signals, forms, DI, services, RxJS interop, change detection, Angular performance | `docs/angular-coding-playbook.md` |
| Feature architecture, front-end system design, data ownership, scalability, resilience, latency, complexity tradeoffs | `docs/frontend-system-design-playbook.md` |
| Choosing unit vs integration vs e2e, CI gates, test pyramid, smoke coverage, quality strategy | `docs/testing-strategy-playbook.md` |
| Jasmine/Karma specs for this repo: `describe`/`it`, matchers, TestBed, `fakeAsync`, `HttpTestingController`, ChromeHeadless, Angular CLI Karma builder | `docs/jasmine-karma-playbook.md` |
| Angular component unit tests, TestBed, signal/component behavior tests, template interaction tests | `docs/angular-unit-component-testing-playbook.md` |
| HTTP service tests, async state, caching, cancellation, retry/error paths, `HttpTestingController` | `docs/angular-http-async-cache-testing-playbook.md` |
| Playwright smoke/e2e, web-first assertions, locators, route mocking, browser-level flows | `docs/playwright-smoke-e2e-playbook.md` |

## Practical Flow

1. Read the README and the relevant source files first.
2. Check this index for the matching playbook.
3. Search the selected playbook with targeted terms, for example `rg -n "mapper|immut|DTO" docs/typescript-coding-playbook.md`.
4. Apply the smallest relevant rule from the playbook.
5. Verify with the command that matches the touched surface.
