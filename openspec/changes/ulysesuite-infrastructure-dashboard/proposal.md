## Why

The technical test asks for three focused improvements in the UlysesSuite Infrastructure Dashboard: a heatmap that does not freeze under a massive dataset, a typed auto-scaling policy form, and a metrics viewer that handles latency, cache, and rapid server selection safely.

This change captures the implementation contract before code changes so the work stays limited to the README requirements and avoids adding unrelated product scope.

## What Changes

- Optimize `ServerHeatmapComponent` for the generated server metrics dataset.
- Build `AutoScalingFormComponent` around the existing `ScalingPolicy` model with typed reactive forms and dynamic rules.
- Refactor `ServerMetricsComponent` networking into a dedicated service with cache and race protection.
- Add selective tests and verification guidance for deterministic behavior, while keeping visual and framework internals out of fragile unit tests.
- Document the implementation approach in OpenSpec artifacts and a readable repository summary.

## Capabilities

### New Capabilities

- `heatmap-performance`: Server heatmap rendering for large server/day metric datasets without template lookup work or unnecessary change detection.
- `metrics-network-cache`: Server metrics loading through a dedicated cached data service with latest-selection-wins behavior.
- `auto-scaling-policy-form`: Strictly typed auto-scaling policy form with dynamic scaling rules and real-time estimated cost.

### Modified Capabilities

- None. This repository has no existing OpenSpec capabilities to modify.

## Impact

- Affected Angular surfaces: `ServerHeatmapComponent`, `ServerMetricsComponent`, and `AutoScalingFormComponent`.
- Affected model contracts: `ScalingPolicy`, `ScalingRule`, `INSTANCE_PRICES`, `Server`, and `Metric`.
- Expected new implementation code after this spec step: one metrics data service and focused test coverage for heatmap indexing, metrics cache behavior, and form/cost behavior.
- No product features outside the README are introduced.
- No external state management library is introduced.
