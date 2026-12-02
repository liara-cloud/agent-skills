# Liara framework guidance

Load only the section matching the detected platform. Verify version-sensitive
examples against the current project and official Liara documentation.

## Node.js and Next.js

- Use a production `start` command and keep the package-manager lockfile. Do not
  deploy a development server or delete a lockfile to bypass an install error.
- Bind the server to the externally reachable interface and the port configured
  for the app.
- Liara places a reverse proxy in front of the process. Configure the framework
  to trust only the expected proxy path so forwarded protocol and client IP are
  interpreted correctly; do not blindly trust arbitrary forwarded headers.
- For modern Next.js deployments, consider standalone output when it matches
  the installed Next version and deployment method. Build it locally first.
- Files under a framework's static/public directory are deployment artifacts.
  User uploads created at runtime need object storage or a persistent disk.
- Next.js caches written to temporary storage disappear on restart. Attach a
  disk only when persistent cache/ISR behavior is required and the mount path
  matches the installed Next version.
- For WebSocket traffic, use secure `wss` on the public domain and verify the
  production process actually handles upgrades.

Relevant docs: [Node.js](https://docs.liara.ir/paas/nodejs/) and
[Next.js](https://docs.liara.ir/paas/nextjs/).

## Django, Flask, and Python

- Select WSGI or ASGI deliberately. WebSockets and async workloads require a
  compatible ASGI application and server, not only an async view.
- When several Django settings modules exist, set the intended settings file in
  `liara.json`; do not rely on discovery order.
- Tune worker count from plan memory, concurrency, and observed usage. Increasing
  workers multiplies memory. A worker timeout can hide slow database or external
  calls, so find the cause before raising it.
- Configure allowed hosts, proxy-aware HTTPS behavior, and CORS as allowlists.
  Do not enable all origins in production as a generic fix.
- Serve immutable static assets through the deployment/static path. Store user
  media on a disk or object storage and configure its CORS intentionally.
- Run background processes under the supported supervisor configuration, send
  logs to stdout/stderr, and handle termination cleanly.
- If imports fail, confirm dependency declaration, module path, project root,
  case sensitivity, and selected Python version before changing `PYTHONPATH`.

Relevant docs: [Django](https://docs.liara.ir/paas/django/),
[Flask](https://docs.liara.ir/paas/flask/), and
[Python](https://docs.liara.ir/paas/python/).

## Laravel and PHP

- Configure trusted proxy and forwarded HTTPS behavior for Liara's reverse
  proxy. Mixed-content and redirect problems should be fixed at that boundary,
  not by forcing insecure application URLs.
- A Laravel `419` commonly involves CSRF, cookie, proxy, or session persistence.
  Inspect those inputs before changing the session driver.
- Keep `APP_KEY`, database credentials, mail credentials, and other secrets in
  Liara environment variables. Do not bake them into source or images.
- Direct logs to the supported runtime stream unless file retention is needed;
  retained files require a persistent mount and rotation.
- Queue workers need a supervised process, bounded retries, observable logs,
  and graceful shutdown. Do not run an unmanaged infinite loop from a request.
- Upload-size changes can involve PHP, framework, and reverse-proxy limits.
  Change the smallest layer proven to reject the request.

Relevant docs: [Laravel](https://docs.liara.ir/paas/laravel/) and
[PHP](https://docs.liara.ir/paas/php/).

## Docker

- Liara PaaS deploys one application image; a Docker Compose stack is not a
  single PaaS deployment. Split services into apps and managed resources, or
  choose a VM/other supported composition flow when the stack must stay intact.
- Use a small build context, multi-stage builds when useful, an explicit
  production command, correct signal handling, and a non-root runtime user when
  the application permits it.
- `EXPOSE` documents a port but does not make the process listen. Bind to the
  configured port and external interface.
- Image and container filesystem changes are ephemeral. An image `VOLUME`
  instruction does not create Liara persistence; attach a Liara disk at an
  absolute application path or use object storage.
- Do not pass credentials as build arguments or copy `.env` into the image.
- If several processes are necessary, define supervision and shutdown behavior
  explicitly. A cron helper must not prevent the main process from receiving
  signals or expose secrets in its command line.

Relevant docs: [Docker](https://docs.liara.ir/paas/docker/).

## .NET and Go

- A .NET `502` commonly means the process is not running or listens only on
  localhost/the wrong port. Match the Liara port and external bind address
  before changing the plan.
- Keep CORS origins explicit and environment-specific.
- For Go, confirm the main package and build locally. Enable cgo only when a
  real native dependency requires it and the current Liara schema supports the
  selected setting; otherwise prefer a pure Go build.
- Add system dependencies through documented hooks or a Docker image, not by
  installing them interactively in an ephemeral shell.

Relevant docs: [.NET](https://docs.liara.ir/paas/dotnet/) and
[Go](https://docs.liara.ir/paas/go/).

## Static and frontend platforms

- Produce a deterministic production build and deploy only the intended build
  output. Do not upload source maps or secrets unintentionally.
- Frontend environment values are public once bundled. Never place API tokens,
  database credentials, or private service keys in build-time client variables.
- Configure SPA fallback only for client-side routes; do not mask missing asset
  paths or server errors with `index.html`.
- Use cache headers appropriate to content-hashed assets and avoid long-lived
  caching for mutable HTML unless invalidation is defined.

Relevant docs: [Static](https://docs.liara.ir/paas/static/),
[React](https://docs.liara.ir/paas/react/),
[Vue](https://docs.liara.ir/paas/vue/), and
[Angular](https://docs.liara.ir/paas/angular/).

