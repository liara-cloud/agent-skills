# `liara.json` reference

Use `liara.json` for stable deployment configuration. Keep it small and include
only fields that change deployment behavior for this project.

## Common fields

| Field | Purpose | Important behavior |
| --- | --- | --- |
| `app` | Target app name for CLI deploys | Omit for Git-based deployment when Liara already knows the app |
| `platform` | Native platform or `docker` | Omit only when detection is reliable |
| `port` | Port the application listens on | Must match the actual process |
| `team-id` | Team scope | Omit for personal account; confirm before writes |
| `build.location` | `iran` or `germany` | Query current plan availability before choosing |
| `build.cache` | Enable or disable build cache | Disable only for an evidence-backed cache issue |
| `build.dockerfile` | Non-default Dockerfile path | Resolve relative to the project root |
| `build.args` | Docker build arguments | Do not put secret values here |
| `args` | Container entrypoint arguments | An array of strings |
| `cron` | Cron commands | Supported only by relevant platforms |
| `disks` | Persistent disk mounts | Each entry has `name` and `mountTo` |
| `healthCheck` | Release health command and timing | `command` is required when the object exists |
| `envs` | Environment variables | Replaces the app's complete env set; avoid for secrets |

Minimal native example:

```json
{
  "app": "my-app",
  "platform": "node",
  "port": 3000
}
```

Team-scoped example with health check:

```json
{
  "app": "my-app",
  "platform": "node",
  "port": 3000,
  "team-id": "0123456789abcdef01234567",
  "build": {
    "location": "iran"
  },
  "healthCheck": {
    "command": "CMD curl --fail http://localhost:3000/health || exit 1",
    "interval": 30,
    "timeout": 15,
    "retries": 2,
    "startPeriod": 5
  }
}
```

Disk mount example:

```json
{
  "disks": [
    {
      "name": "uploads",
      "mountTo": "/app/uploads"
    }
  ]
}
```

## Platform-specific objects

Use only the object matching the selected platform. Common keys include:

- `node`: `version`, `mirror`, `npmAudit`, `npmCiFallback`, `timezone`
- `next`: `nodeVersion`, `mirror`, `modifyConfig`, `npmCiFallback`
- `python`: `version`, `mirror`, `timezone`
- `django`: `pythonVersion`, `settingsFile`, `collectStatic`,
  `compileMessages`, `modifySettings`, `geospatial`, `mirror`, `timezone`
- `flask`: `pythonVersion`, `appModule`, `mirror`, `timezone`
- `laravel`: `phpVersion`, `composerMirror`, `npmMirror`, `buildAssets`,
  `configCache`, `routeCache`, `installDevDependencies`, `ssr`, `timezone`
- `php`: `version`, `composerMirror`, `timezone`
- `dotnet`: `version`, `csprojectFile`, `finalDllName`, `timezone`
- `go`: `version`, `mainFile`, `cgoEnabled`, `timezone`
- `react` and `angular`: `mirror`, `sourceMap`
- `vue`: `mirror`

Do not hard-code runtime versions from this reference. Inspect the project's
runtime constraints and current Liara-supported versions first.

## Precedence

CLI flags override values from `liara.json`. The config file overrides CLI
defaults. Avoid supplying the same value in multiple places unless the override
is intentional and explained.

## Secrets

Do not store secrets in `envs`, `build.args`, `args`, or health-check commands.
If an existing file contains secret-looking values, do not print them. Report
only the field paths and recommend rotation if they were committed.
