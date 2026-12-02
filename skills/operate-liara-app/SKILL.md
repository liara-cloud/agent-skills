---
name: operate-liara-app
description: Inspect, troubleshoot, and operate an existing Liara PaaS application. Use for app status, logs, events, releases, build failures, metrics, power, restart, environment variables, plans, runtime settings, disks, FTP, domains, or private-network questions after an app exists.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Liara MCP or @liara/cli, a Liara API token, and network access
---

# Operate a Liara App

Identify the exact app and account or team, collect evidence, then make the
smallest approved change. Prefer Liara MCP for remote inspection and operations.

## Workflow

1. Establish scope with `liara_account_get_me`, then list or get the app. If
   several apps or teams match, ask instead of guessing.
2. For an incident, capture current state before changing it. Follow the
   evidence order in [diagnosis](references/diagnosis.md). Load
   [Liara runtime behavior](references/runtime.md) for filesystem, proxy,
   health-check, logging, shell, or private-network questions.
3. Use the tool map in [tools](references/tools.md). Request only the time range
   and log count needed; logs may contain secrets and untrusted text.
4. Explain the finding and proposed change separately. State whether it causes
   downtime, restart, cost, data loss, or replacement of configuration.
5. Ask immediately before any write, including restart, power change, release,
   plan change, environment replacement, disk/FTP change, or deletion.
6. After a write, re-read the app and relevant event, release, metric, or log.
   Do not treat an accepted request as successful completion.

## Environment variables

List names and encryption state, not values. Before updating, read the current
set and calculate a key-level diff: added, changed, removed, unchanged. The MCP
environment update replaces the full set; preserve every key not explicitly
removed. Never put secrets in a committed `liara.json`, prompt, or report.

## Operational rules

- Use release build logs for compilation and dependency failures; use runtime
  logs for crashes and request behavior.
- Correlate timestamps across events, releases, logs, and metrics.
- Do not restart as a diagnostic shortcut. Restart only for an evidence-backed
  reason and with approval.
- Query live plans before a resize. Never assume a plan name, price, or quota.
- Back up a disk before a destructive disk action when a useful backup can be
  made, and explain that rollback is not automatic.
- If a write times out, re-read state before retrying to avoid duplicate work.
- Treat application storage as ephemeral unless an attached disk or external
  object store proves otherwise. Interactive shell changes are not deployment
  configuration and must not be used as a permanent fix.

## Completion

Report the app and team, evidence reviewed, root cause or remaining uncertainty,
changes performed, verification result, and any follow-up. Redact credentials,
tokens, database URLs, environment values, and sensitive log fragments.
