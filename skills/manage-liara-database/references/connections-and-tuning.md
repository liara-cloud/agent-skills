# Database connections and tuning

## Connection choice

Liara can expose public and private connection information. Prefer the private
connection when the app and database are on the same private network. Use a
public endpoint only for an intentional external client and only with the
narrowest supported exposure.

A private URI is network-scoped. If connectivity fails, verify app network,
database network, hostname, port, TLS requirements, and credentials separately.
Do not expose the database publicly as the first diagnostic step.

Private-network selection may not be editable after resource creation. A
network move can require a new database, backup/restore or logical migration,
application cutover, verification, and rollback.

## Pooling and timeouts

Opening a database connection per request adds latency and can exhaust the
server connection limit. Use a bounded pool appropriate to total application
instances and framework workers. Validate connections, release them on every
path, and set connect/query/idle timeouts deliberately.

Do not multiply the per-process pool size by workers without checking the total.
A larger pool is not a fix for slow queries and can make contention worse.

## Evidence-first performance work

Correlate database CPU, memory, storage, and network with application errors and
latency over the same interval. Then inspect:

- slow or repeated queries and missing indexes;
- lock contention or long transactions;
- connection count and pool wait time;
- storage growth and temporary work;
- backup, migration, or maintenance activity;
- application retry storms.

For PostgreSQL query analysis, use supported observability extensions such as
`pg_stat_statements` only after confirming the engine version and Liara's live
extension catalog. Do not install or enable an extension based on a stale list.

## Resize and settings

Read live plans, current utilization, disk use, and peak behavior before a
resize. Disk expansion or engine constraints can make a later downgrade
unavailable. Take and verify an appropriate backup before a risky resize or
parameter change.

Custom parameters are engine- and version-specific and may require restart.
Change one justified setting at a time, record its old value, and define the
metric or query result that will verify it.

See [Liara DBaaS documentation](https://docs.liara.ir/dbaas/) for current engine
procedures and supported settings.

