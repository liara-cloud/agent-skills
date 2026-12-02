---
name: manage-liara-database
description: Create, inspect, troubleshoot, resize, back up, expose, stop, start, or delete a managed Liara database. Use for PostgreSQL, MySQL, MariaDB, MongoDB, Redis, database credentials, metrics, events, backups, control panel, public networking, plans, or linking a database to an app.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Liara MCP or @liara/cli, a Liara API token, and network access
---

# Manage a Liara Database

Protect data first. Resolve the account or team and database exactly, inspect
current state, query live choices, and obtain approval for consequential writes.

## Workflow

1. Establish account and team scope, then list databases. Match by exact ID or
   hostname; ask if ambiguous.
2. Read database details, events, metrics, and backups needed for the task.
3. Use [tools](references/tools.md) to select the narrowest MCP call. Query live
   versions and plans before creation or resize; never hard-code availability.
   Load [connections and tuning](references/connections-and-tuning.md) for app
   connectivity, pooling, query performance, storage pressure, or extensions.
4. Present a change summary containing engine/version, plan, region or team,
   networking effect, expected restart or downtime, cost class, and backup plan.
5. Apply [data safety](references/safety.md) and ask immediately before a write.
6. Re-read state and events until the requested transition reaches a terminal
   state. Do not retry an uncertain create, backup, or resize without checking.

## Creation and app connection

Confirm name, engine, supported version, plan, disk or storage settings, and
team. After creation, do not print the password or connection string. When an
app needs access, prefer the platform's database-to-app linking capability or a
secret environment variable; never commit credentials.

## Diagnosis

Correlate database events and CPU, memory, storage, and network metrics with the
incident interval. Check app-side connection pool and timeouts before assuming
the database needs a larger plan. Do not enable a public network merely to test
connectivity when private app-to-database access is available.

## Completion

Report the database identifier, engine/version, team, prior and final state,
operation performed, verification evidence, and remaining risk. Never include
passwords, connection strings, backup URLs, or control-panel credentials.
