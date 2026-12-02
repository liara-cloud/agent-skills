# Platform selection

Select from project evidence. When Docker and a native platform are both
plausible, ask the user instead of choosing silently.

| Evidence | Likely platform | Required checks |
| --- | --- | --- |
| `package.json` with `next` | `next` | Build and start scripts; compatible Node version |
| `package.json` with Angular | `angular` | Production build output and configured port behavior |
| `package.json` with Vue/Vite | `vue` | Production build succeeds |
| `package.json` with React/Vite or react-scripts | `react` | Production build succeeds |
| Other server `package.json` | `node` | `scripts.start` exists and server listens on configured port |
| `composer.json` with Laravel | `laravel` | PHP version, writable/persistent paths, app key and DB envs |
| Other `composer.json` or `index.php` | `php` | Entrypoint and document-root assumptions |
| Python dependencies containing Django | `django` | WSGI/ASGI settings, static files, allowed hosts, migrations |
| Python dependencies containing Flask | `flask` | Correct `appModule` and listening port |
| Other Python project | `python` | Explicit process entrypoint and dependency install |
| `*.csproj` with `Program.cs` or `Startup.cs` | `dotnet` | Project path, final DLL, listening URL |
| `go.mod` | `go` | Main package, build succeeds, port binding |
| `Dockerfile` | `docker` | Exposed/listening port, non-root behavior, health command |
| No runtime evidence | `static` | Built assets are in the selected project root |

## General runtime checks

- The application must listen on the port declared to Liara.
- A server must bind to an externally reachable interface rather than only
  `127.0.0.1`.
- Generated files that must survive a release belong on a Liara disk or an
  external object store, not the ephemeral application filesystem.
- Use `.gitignore`, `.liaraignore`, or Docker ignore rules to exclude local
  dependencies, build caches, credentials, editor files, and large artifacts.
- Do not upload `.env`, `.git`, `node_modules`, virtual environments, local
  databases, or cloud credential files.

## Monorepos

Identify the deployable application root before creating `liara.json`. Inspect
workspace configuration and build scripts. Use `--path` for CLI deployment or a
deliberate build context; do not archive the entire monorepo by default.
