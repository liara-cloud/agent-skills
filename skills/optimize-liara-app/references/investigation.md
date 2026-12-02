# Investigation paths

These are decision paths, not automatic diagnoses. Require matching evidence.

## Reliability and deployment

- Correlate restarts and unhealthy events with release time, runtime logs, and
  memory. Check start command, external bind address, declared port, health
  command, and startup duration before changing resources.
- Use a health check with zero-downtime deployment when the app has a stable,
  dependency-aware readiness endpoint. Keep liveness checks cheap and avoid an
  endpoint that performs expensive work on every probe.
- A successful build does not prove a healthy runtime. Build and runtime logs
  answer different questions.
- Do not restart to hide an unknown failure. Find the first failing event and
  preserve evidence before an approved restart.

## CPU and concurrency

- Sustained CPU near capacity during representative demand can indicate hot
  code, too many workers, CPU-heavy jobs, or insufficient CPU.
- Compare throughput and errors with CPU. A short spike without user impact is
  not enough to resize.
- Move long background work out of request handling when the platform and
  framework support a supervised worker. Keep its process lifecycle and logs
  observable.

## Memory

- A rising baseline that does not recover after traffic falls suggests retained
  memory or an oversized cache. A flat high baseline can instead be worker or
  runtime overhead.
- Check framework worker count and per-worker memory before increasing it.
  More workers can reduce concurrency problems while multiplying memory use.
- Correlate out-of-memory events with request size, jobs, deployment, and
  traffic before recommending a larger plan.

## Network, files, and caching

- Large outbound traffic can come from assets, downloads, API payloads, or the
  app proxying object data. Inspect the routes indicated by logs and traffic.
- The application filesystem is not durable across releases or restarts.
  Temporary files belong in the runtime's writable temporary path; durable
  uploads and generated data belong on an attached disk or object storage.
- A disk is appropriate for filesystem semantics and a single app mount;
  object storage is usually better for independently served objects, large
  uploads, and shared access.
- Cache recommendations must name the cache, invalidation behavior, durability
  need, and expected hit-rate signal. Do not prescribe a persistent disk for a
  cache that is safe and cheaper to rebuild.

## Database and private networking

- Prefer a private database connection when app and database share the same
  Liara private network. Public access is not a performance troubleshooting
  shortcut.
- Check connection pooling, query behavior, and application timeouts before a
  database resize. Correlate database and app metrics over the same interval.
- A private network generally cannot be changed in place after resource
  creation; plan a new resource and migration when topology must change.

## Framework-specific checks

- Node and Next.js: production start script, trusted reverse proxy, standalone
  output when appropriate, bounded in-process caches, and persistent Next cache
  only when its benefit justifies a disk.
- Django, Flask, and Python: WSGI/ASGI selection, worker count and timeout,
  static/media separation, proxy headers, and background-worker lifecycle.
- Laravel and PHP: trusted proxy, session/CSRF storage, queue supervision,
  writable paths, and logs directed to the supported runtime stream or disk.
- Docker: one production process model, correct signal handling, non-root user
  where feasible, explicit port, small build context, and no durable data in
  the image layer. Docker Compose itself is not a PaaS deployment unit.
- .NET and Go: bind to the external interface and configured port; confirm
  native build requirements before enabling cgo or adding system dependencies.

Use the current [Liara PaaS documentation](https://docs.liara.ir/paas/) for the
selected framework and verify version-sensitive examples against the project.

