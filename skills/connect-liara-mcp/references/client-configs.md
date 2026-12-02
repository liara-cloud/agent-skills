# Client configurations

Use the smallest configuration supported by the selected client. Start from the
generic connection contract, then read only the matching client section. Put
secrets in a user-level environment or secret store, not in a repository.

## Generic Streamable HTTP client

Configure the client with:

```text
URL: https://mcp.liara.ir/mcp
Transport: Streamable HTTP
Authorization: Bearer <user-liara-api-token>
```

Every MCP request uses the same endpoint and authorization header:

```http
POST /mcp HTTP/1.1
Host: mcp.liara.ir
Authorization: Bearer USER_LIARA_TOKEN
Content-Type: application/json
Accept: application/json, text/event-stream
```

The request body is a normal MCP JSON-RPC message such as `initialize`,
`tools/list`, or `tools/call`. A browser address bar cannot test this endpoint
because it sends a GET request without the MCP body or bearer token.

## Client-specific examples

These examples adapt the same connection contract to different client formats.
Use only the section for the selected client.

### Claude Code

Configure a user-scoped HTTP MCP connection:

```bash
claude mcp add --transport http -s user liara \
  https://mcp.liara.ir/mcp \
  --header "Authorization: Bearer $LIARA_API_TOKEN"
```

The shell expands the variable into the user configuration. Run the command
only on a trusted machine and never paste the expanded command or configuration
into a ticket, chat, or repository. When the installed client supports secure
environment interpolation, prefer it over a stored token value.

### Codex CLI and app

Set the token in the same environment that launches the client:

```bash
export LIARA_API_TOKEN="<liara-api-token>"
codex mcp add liara \
  --url https://mcp.liara.ir/mcp \
  --bearer-token-env-var LIARA_API_TOKEN
codex mcp list
```

The equivalent user-level configuration is:

```toml
[mcp_servers.liara]
url = "https://mcp.liara.ir/mcp"
bearer_token_env_var = "LIARA_API_TOKEN"
```

Optional non-secret headers belong in the same connection:

```toml
[mcp_servers.liara.http_headers]
X-Mcp-Toolsets = "account,paas"
X-Liara-Team-ID = "<team-id>"
```

A desktop process may not inherit a variable exported in an unrelated terminal.
Use the client's secret environment mechanism or launch it from an environment
where `LIARA_API_TOKEN` is available.

### Cursor and Claude Desktop

The exact file path depends on the client and platform. The connection object
has this shape:

```json
{
  "mcpServers": {
    "liara": {
      "type": "http",
      "url": "https://mcp.liara.ir/mcp",
      "headers": {
        "Authorization": "Bearer <secret-from-user-store>"
      }
    }
  }
}
```

Use the client's environment interpolation or secret store when available. Do
not commit a real token in a project configuration file.

### OpenCode

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "liara": {
      "type": "remote",
      "url": "https://mcp.liara.ir/mcp",
      "enabled": true,
      "oauth": false,
      "headers": {
        "Authorization": "Bearer <secret-from-user-store>"
      }
    }
  }
}
```

### OpenAI Responses API

A trusted backend can pass its current user's Liara token to the remote MCP
server:

```json
{
  "type": "mcp",
  "server_label": "liara",
  "server_url": "https://mcp.liara.ir/mcp",
  "authorization": "Bearer USER_LIARA_TOKEN",
  "require_approval": "always"
}
```

Resolve the token on the trusted backend. Do not send one user's token for a
different user and do not embed a shared Liara token in application code.
