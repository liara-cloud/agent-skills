# Liara Agent Skills

Official task-oriented skills for AI agents working with Liara. They provide
Liara-specific workflows for connecting agents, deploying applications,
operating cloud resources, diagnosing incidents, and using Liara APIs safely.

This repository follows the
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

## Installation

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

The installer selects or prompts for a supported agent. Use its agent and
global installation flags when a specific target or user-wide installation is
needed.

## Usage

Start a new agent session after installation, then describe the task normally:

```text
Review this project for Liara, show me the deployment plan, and do not deploy
until I approve the final operation.
```

When the agent supports explicit skill invocation, name the skill directly:

```text
Use $deploy-to-liara to deploy this project safely.
```

For a metrics-first optimization review:

```text
Use $optimize-liara-app to review my production app over the last seven days.
Collect Liara metrics and events first, inspect only the related source files,
and give me ranked recommendations without changing or deploying anything.
```

The agent matches the request to a skill, reads its `SKILL.md`, and loads only
the relevant references or helper scripts. It then uses the user's configured
Liara MCP connection, the official Liara CLI, or a documented Liara API for
real operations.

A skill provides workflow and safety knowledge. It does not contain
credentials, connect to Liara by itself, or bypass the user's permissions.

Run one skill without installing the repository:

```bash
npx skills use liara-cloud/agent-skills@deploy-to-liara
```

## Liara access

Most resource-management skills prefer the hosted MCP endpoint:

```text
https://mcp.liara.ir/mcp
```

The user supplies their own Liara API token as a bearer token. Source-code
deployment and capabilities outside the hosted MCP catalog use the official
`@liara/cli` or, when necessary, a documented Liara API.

## Compatibility

The skills use the shared Agent Skills format and avoid agent-specific hooks,
tool allowlists, and private runtime assumptions. They work with agents that
support Agent Skills directly or can load a `SKILL.md` directory.

MCP access is separate from skill installation. The client must support
Streamable HTTP MCP to connect directly to the hosted Liara MCP server. A chat
product that supports neither Agent Skills nor custom skill folders cannot use
this repository directly.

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