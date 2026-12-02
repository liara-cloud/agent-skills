# Liara AI optimization and reliability

## Measure first

Use workspace reports and request logs to compare, over a representative
interval:

- request count and success/error rate;
- prompt, completion, reasoning, cached, image, or audio usage when available;
- cost by model and API key/user;
- latency, generation time, and produced tokens per second;
- finish reason, cancellation, and streaming behavior.

Use a response/request ID to retrieve full request metadata only when the user
authorizes it. Full logs can reveal prompts, outputs, user identifiers, and
other private data; do not copy them into a report unnecessarily.

## Model and routing choice

List current models and capabilities live. Compare models on the application's
real quality cases, not only a toy prompt. A smaller model can reduce cost and
latency when it still meets the acceptance criteria.

Liara routing preferences trade off lower price, faster response, or higher
concurrency. The final provider is selected by the service and can change. The
lowest catalog price is not proof of the final request cost; verify actual cost
in request logs after changing the preference.

## Request design

- Bound output tokens and media size/duration.
- Use streaming when time-to-first-output improves the user experience; do not
  add it when a short blocking response is simpler and already fast enough.
- Set an abortable timeout. Retry only transient failures, with bounded
  exponential backoff and jitter; never automatically retry an ambiguous
  expensive generation without an idempotency strategy.
- Avoid setting both `temperature` and `topP` unless the selected model and test
  demonstrate the need. Unsupported parameters may be ignored or rejected.
- Validate structured output and tool arguments before use. Require human
  approval before a model-triggered external side effect.
- Cache only inputs whose authorization, freshness, privacy, and invalidation
  semantics make reuse safe. Never share a private user's cached response.

## Testing and telemetry

Use mock models for deterministic unit tests and a small live evaluation set
for integration and quality. Track model ID, request ID, status, duration, and
aggregate token/cost fields. Do not log authorization headers or full sensitive
prompts and outputs.

Some SDK telemetry modes can capture prompts, responses, headers, embeddings,
or tool arguments. Review and redact exported attributes before enabling them
in production.

## Recommendation standard

Every optimization recommendation must name the observed request group, current
metric, proposed change, quality/cost/latency tradeoff, verification set, and
rollback. Do not promise a percentage improvement without measured before and
after results.

See [Liara AI documentation](https://docs.liara.ir/ai/) for current workspace
reports, request logs, routing preferences, and model behavior.
