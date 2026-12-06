# Liara Agent Skills and Plugin

Official task-oriented skills and local plugin integration for AI agents
working with Liara. The repository combines Liara-specific workflows with the
hosted Liara MCP server, so a supported agent can understand a task and perform
the corresponding operation with the user's own Liara permissions.

The skills follow the
[Agent Skills specification](https://agentskills.io/specification). Each skill
is self-contained under `skills/<skill-name>/` and loads detailed references
only when the current task needs them.

## Available skills

| Skill | Use it for |
| --- | --- |
| `connect-liara-mcp` | Connecting a Streamable HTTP MCP client to the hosted Liara MCP server |
| `deploy-to-liara` | Preparing a local project, creating or selecting an app, and deploying source code |
| `operate-liara-app` | Inspecting apps, logs, metrics, events, releases, environment variables, domains, disks, and runtime state |
| `optimize-liara-app` | Auditing a deployed app for measured cost, performance, reliability, sizing, storage, and configuration opportunities |
| `manage-liara-database` | Creating, inspecting, resizing, backing up, and securing managed databases |
| `configure-liara-domain` | Connecting domains to apps and managing DNS records, verification, redirects, and TLS |
| `manage-liara-infrastructure` | Managing VMs, object storage, mail servers, and private networks through the supported Liara interface |
| `use-liara-ai` | Creating AI workspaces and keys and integrating Liara's OpenAI-compatible inference APIs |
| `manage-liara-account` | Inspecting billing and plans and managing teams, permissions, support, and notifications |

## Install the complete plugin

The complete plugin installs the skills and configures the hosted Liara MCP
connection. It does not install a local server or require an npm package.

### Codex and ChatGPT Desktop

Add this repository as a local plugin marketplace:

```bash
codex plugin marketplace add liara-cloud/agent-skills --ref master
codex plugin add liara@liara
```

The second command installs the plugin from the registered marketplace. You can
also restart or refresh ChatGPT Desktop, open the plugin directory, select the
`Liara` source, and install it there. When prompted, paste the raw API token
from the Liara console without adding `Bearer`.

The token is handled as an installation credential and is sent only in the
`Authorization` header when the client connects to:

```text
https://mcp.liara.ir/mcp
```

### Claude Code

Add the repository as a marketplace and install the plugin:

```bash
claude plugin marketplace add liara-cloud/agent-skills
claude plugin install liara@liara
```

Open Claude Code and run:

```text
/plugin configure liara@liara
```

Paste the raw Liara API token in the masked field. Claude stores this sensitive
value in its secure credential store. Start a new session or run
`/reload-plugins`, then use `/mcp` to confirm that `plugin:liara:liara` is
connected.

## Install skills only

### ChatGPT web

ChatGPT web cannot complete the API-token authentication used by the hosted
Liara MCP server. Build and upload the dedicated skills-only archive instead:

```bash
node scripts/package-chatgpt-web.mjs
```

Upload `dist/liara-skills-0.1.0.zip` as a new plugin. This package contains the
nine skills and their references, scripts, and artwork. It intentionally omits
`mcp.json`, client marketplaces, and credentials, so it can be installed and
invoked in a new web chat as `@Liara Skills`.

The web package provides guidance and reusable workflows. It cannot read or
change account resources until the hosted MCP server supports a web-compatible
authentication flow.

### Other agents

Agents that support the shared Agent Skills format can install the workflows
without the bundled MCP configuration.

List the available skills:

```bash
npx skills add liara-cloud/agent-skills --list
```

Install all Liara skills:

```bash
npx skills add liara-cloud/agent-skills --skill '*'
```

Install only the skills needed for a project:

```bash
npx skills add liara-cloud/agent-skills \
  --skill connect-liara-mcp \
  --skill deploy-to-liara
```

The installer selects or prompts for a supported agent. MCP access is separate
in this mode, so configure `https://mcp.liara.ir/mcp` and bearer authentication
using that agent's native MCP settings.

## Usage

Start a new agent session after installation, then describe the task normally:

```text
Show me my Liara applications and their current status.
```

```text
Review this project for Liara, show me the deployment plan, and do not deploy
until I approve the final operation.
```

```text
Investigate the recent errors in my production app using Liara logs, metrics,
events, and releases. Do not change anything.
```

When the agent supports explicit skill invocation, name the skill directly:

```text
Use $deploy-to-liara to deploy this project safely.
```

Claude Code namespaces installed plugin skills. For example:

```text
/liara:deploy-to-liara
```

The agent matches the request to a skill, reads its `SKILL.md`, and loads only
the relevant references or helper scripts. It then uses the configured Liara
MCP connection, the official Liara CLI, or a documented Liara API for real
operations.

A skill provides workflow and safety knowledge. It does not contain
credentials, connect to Liara by itself, or bypass the user's permissions.

## What gets installed

- Nine task-specific Liara skills under `skills/`.
- One remote Streamable HTTP MCP connection to `https://mcp.liara.ir/mcp`.
- Client-specific manifests that request a Liara API token securely.
- No local MCP process, npm package, background service, or embedded token.

The MCP tools available to a user are determined by the hosted server, the
user's Liara API token, team permissions, and any toolset header configured by
the client. Consequential operations still require the agent or client to ask
for approval according to the skills' safety rules.

## Compatibility

The root `plugin.json` and `mcp.json` implement the portable Agent Plugins
layout used by Codex and ChatGPT Desktop. The `.claude-plugin/` manifest and
`.mcp.json` adapt the same skills and hosted MCP endpoint for Claude Code.

Other agents can use the skills-only installation when they support Agent
Skills or `SKILL.md` directories. They can use the hosted MCP server when they
support Streamable HTTP MCP and custom bearer authentication. Plugin discovery
and credential setup are client-specific, so one install command cannot cover
every agent.

## Safety model

- Read and diagnose before changing anything.
- Resolve personal or team scope before every write.
- Show cost, scope, downtime, and irreversible effects before an operation.
- Ask for explicit approval immediately before deploys, deletes, resizes,
  public-network changes, credential rotation, and other consequential writes.
- Never put API tokens, passwords, database URLs, or object-storage secrets in
  prompts, logs, command arguments, or committed files.
- Do not retry an ambiguous write. Re-read the resource first to determine
  whether the original request succeeded.