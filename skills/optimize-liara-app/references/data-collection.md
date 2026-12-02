# Optimization data collection

Use the connected server's current tool schema. The names below describe the
current Liara MCP catalog; do not invent a replacement when a tool is absent.

## Required baseline

1. Resolve identity and team with `liara_account_get_me`.
2. Resolve the exact app with `liara_apps_list` and `liara_apps_get`.
3. Record platform, plan, port, power state, runtime settings, latest release,
   and attached resource identifiers.
4. Read `liara_apps_get_events` around the target interval.
5. Read bounded `liara_apps_get_logs` for the same interval.
6. Read CPU, memory, network receive, and network transmit with
   `liara_apps_get_metrics` over comparable windows.
7. Read releases with `liara_apps_list_releases`. Use
   `liara_apps_get_build_logs` only for a relevant failed or suspicious build.

Use at least one representative busy window. For right-sizing, compare it with
a longer window that includes ordinary and peak traffic. State the timezone,
window, missing samples, and whether traffic changed.

## Optional context

- `liara_disks_list` and backup state for persistent or cache-heavy paths;
- `liara_domains_list`, `liara_domains_get`, and `liara_domains_check` for
  routing, TLS, or domain-specific failures;
- `liara_networks_list` and database details for private connectivity;
- database events and CPU, memory, storage, and network metrics when the app
  symptom points to its database;
- `liara_account_list_plans` and billing data for a cost or resize decision.

Do not fetch unrelated products merely because access exists.

## Source handoff

After forming a candidate, inspect only its likely control points:

| Candidate | Source or configuration to inspect |
| --- | --- |
| Boot or health failure | start command, port binding, health check, required env names |
| CPU saturation | hot route/job, serialization, worker count, build/runtime mode |
| Memory pressure | worker count, in-memory cache, leak-prone lifecycle, payload size |
| High network usage | asset delivery, response size, repeated downloads, proxying |
| Slow requests | app logs, database calls/pool, external calls, request timeout |
| Lost files | write paths, disk mounts, object-storage integration |
| Cost mismatch | actual resource usage, live plan, disks, traffic, dependent services |

Never expose environment values while inspecting configuration.

## Data-quality gates

Stop or narrow the conclusion when:

- the app or team is ambiguous;
- metrics do not cover the claimed incident or peak;
- a release/configuration change splits the observation window;
- logs lack timestamps needed for correlation;
- live prices or plan properties are unavailable for a cost claim;
- the source revision does not match the deployed release.

