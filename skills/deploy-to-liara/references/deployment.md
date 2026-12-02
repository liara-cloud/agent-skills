# Deployment workflow

## Choose the execution surface

| Need | Preferred surface |
| --- | --- |
| Inspect account, plans, apps, networks, or existing releases | Liara MCP read tools |
| Create the target app | Liara MCP `liara_apps_create` or `liara app create` |
| Package and upload local source | Official `@liara/cli` with `liara deploy` |
| Deploy an existing Docker image | CLI `liara deploy --image` or MCP `liara_apps_deploy_release` |
| Deploy from a connected Git repository | Git push or Liara Git integration API |
| Read build/runtime evidence | MCP app tools first; CLI logs when streaming is needed |

MCP currently does not package a local working tree. Do not replace source
deployment with a hand-written archive uploader when the official CLI already
handles ignore rules, upload progress, source size, build logs, and release
polling.

## CLI setup

Check availability without installing anything:

```bash
liara --version
```

If absent and the user approves installation:

```bash
npm install -g @liara/cli
```

Authenticate on the user's trusted machine:

```bash
liara login
liara whoami --json
```

`liara login` opens the Liara console and stores the selected account in
`~/.liara-auth.json`. That file is sensitive and must not be copied into a
project or shown in output.

## Create or select an app

Read existing apps first. If the target does not exist:

1. Determine the platform from project evidence.
2. Query current plans, feature plans, and networks.
3. Show the user the selected plan and its cost.
4. Ask for approval.
5. Create one app.

App names are lowercase, 3-50 characters, start and end with a letter or
number, and may contain hyphens.

The CLI command surface is:

```bash
liara app create --help
```

Use the installed CLI's help rather than relying on stale plan IDs.

## Local source deployment

The CLI reads `liara.json`, archives the source while applying ignore rules,
uploads it, creates a release, follows the build, and can stream runtime logs.

```bash
liara deploy
```

Useful explicit forms include:

```bash
liara deploy --app <app> --platform <platform> --port <port>
liara deploy --detach
liara deploy --no-app-logs
```

Run from the intended project root. Do not deploy a parent monorepo by accident;
set `--path` or `build.location` only after confirming the application root.

## Docker image deployment

```bash
liara deploy --app <app> --image <registry/image:tag> --port <port>
```

Use immutable tags or digests for repeatability. Confirm that Liara can pull a
private image before deploying. Do not print registry credentials.

## Git-connected deployment

A connected repository can deploy automatically on push or after CI succeeds.
Before pushing:

- inspect the current branch and remote;
- explain whether the push reaches production;
- ensure secrets are not staged;
- ask for explicit permission to commit and push.

Do not create a GitHub integration or broaden repository access without the
user's authorization.

## Environment variables

Prefer MCP `liara_apps_update_envs` or CLI `liara env set` for secrets. Show only
keys. Environment changes restart the app.

The `envs` object in `liara.json` replaces all existing environment variables
during deployment and is easy to commit accidentally. Use it only when the user
specifically wants versioned non-secret configuration and understands the
replacement behavior.

## Verification

After the deploy command returns, verify the release rather than assuming that
source upload means success:

- release reaches `READY`;
- build did not end in `FAILED`, `UNHEALTHY`, or `CANCELED`;
- runtime logs do not show immediate crashes;
- the configured health check passes;
- the reported URL belongs to the intended app/team.
