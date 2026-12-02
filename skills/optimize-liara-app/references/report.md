# Optimization report format

Keep the report ranked and auditable.

## Scope and evidence

- app and personal/team scope;
- deployed release and source revision when known;
- observation windows and timezone;
- metrics, events, logs, configuration, and files inspected;
- missing or incomparable evidence.

## Findings

For each finding include:

1. **Finding**: one specific issue or opportunity.
2. **Evidence**: metric interval, event, sanitized log pattern, config, or file.
3. **Impact**: reliability, latency, throughput, cost, security, or operations.
4. **Confidence**: high, medium, or low, with the remaining uncertainty.
5. **Recommendation**: the smallest actionable change.
6. **Tradeoff and risk**: cost, restart, data, complexity, or behavior change.
7. **Verification**: the same signal to compare after the change.
8. **Rollback**: how to return to the previous release or configuration.

## Priority

Use this order unless evidence supports another:

1. active data-loss, exposure, or availability risk;
2. repeated failures and capacity bottlenecks;
3. high-confidence cost waste;
4. measured performance opportunities;
5. maintainability suggestions that enable later measurement.

Separate observed facts from estimates. A price from the live catalog is still
an estimate until usage and billing terms are applied. Do not invent savings or
latency percentages; state a measurable target instead.

