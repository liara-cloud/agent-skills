---
name: connect-liara-mcp
description: Configure and troubleshoot an AI agent's connection to the hosted Liara MCP server. Use when the user wants to add Liara to a Streamable HTTP MCP client or needs help with mcp.liara.ir, LIARA_API_TOKEN, toolsets, team scope, authentication, or an MCP connection error.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Streamable HTTP MCP client, network access, and a Liara API token
---

# Connect Liara MCP

Connect the user's agent to the hosted Liara MCP endpoint and prove the
connection with a harmless read. Do not copy the user's token into a prompt,
URL, repository file, or project-scoped configuration.

## Connection contract

- MCP URL: `https://mcp.liara.ir/mcp`
- Health URL: `https://mcp.liara.ir/health`
- Transport: Streamable HTTP
- Authentication: `Authorization: Bearer <user Liara API token>`
- Optional catalog filter: `X-Mcp-Toolsets`
- Optional team scope: `X-Liara-Team-ID`

The API token belongs to the end user. The MCP server does not provide a
shared Liara account and the token's own Liara permissions remain authoritative.

## Workflow

1. Identify the exact MCP client and whether the user wants a global or
   project-local connection.
2. Check that the token variable exists without printing its value. For a shell
   variable, use `test -n "$LIARA_API_TOKEN" && echo set || echo missing`.
3. Configure the client using [client configurations](references/client-configs.md).
4. Unless the user asks for a smaller catalog, omit `X-Mcp-Toolsets` so all
   supported tools are advertised. Read [toolsets](references/toolsets.md) when
   a scoped connection or team is needed.
5. Restart the client or open a new agent session so it reloads MCP settings.
6. Verify in this order:
   - `GET https://mcp.liara.ir/health` returns success.
   - The client lists `liara` as enabled.
   - The client can list Liara tools.
   - A read-only call such as `liara_account_get_me` or `liara_apps_list`
     succeeds.
7. Report which checks passed. Do not claim that authentication works merely
   because the client parsed its configuration.

## Safety rules

- Never ask the user to paste a token into chat if their client can read an
  environment variable or secret store.
- Never run `echo $LIARA_API_TOKEN`, `printenv LIARA_API_TOKEN`, or another
  command that prints the secret. Check only whether it is present.
- A token exposed in chat, terminal output, screenshots, shell history, or a
  committed file must be rotated.
- `X-Mcp-Toolsets` filters visible tools; it does not reduce the permissions of
  the token. Do not describe it as an authorization boundary.
- A static `X-Liara-Team-ID` scopes every request on that connection. Confirm
  the team before adding it, and prefer separate named connections for separate
  teams.
- Test with a read before attempting a write.

## Troubleshooting

Read [troubleshooting](references/troubleshooting.md) when setup does not reach
a successful read-only tool call. Preserve the exact status code and error
message instead of guessing.

## Completion

Return the configured connection name, endpoint, selected toolsets and team
scope, and the result of the read-only verification. Never return the token.
