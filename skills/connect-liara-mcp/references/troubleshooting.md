# MCP connection troubleshooting

Work from transport to authentication to permissions. Preserve the exact error.

## Client cannot start

- `command not found: <client>` means the selected client executable is missing
  from `PATH`; it says nothing about Liara MCP.
- A configuration parse error means the client rejected its local config.
  Compare the transport and field names with the client's current version.
- Restart the client after editing its MCP configuration.

## Server reachability

Check only the health endpoint first:

```bash
curl --fail-with-body --silent --show-error \
  https://mcp.liara.ir/health
```

- DNS, TLS, `502`, or `504` errors point to the network, reverse proxy, or MCP
  service, not the user's Liara token.
- A successful health response does not prove MCP authentication.

## Authentication

- `401` usually means the Authorization header is absent, malformed, expired,
  or rejected by Liara.
- Confirm the variable exists without printing it:

  ```bash
  test -n "$LIARA_API_TOKEN" && echo set || echo missing
  ```

- Confirm the client process inherited the variable. A desktop app may not
  inherit variables exported in a different terminal.
- Rotate a token that was printed or committed.

## Authorization and scope

- `403` after successful authentication usually means the token lacks a team
  or resource permission, the team header is wrong, or the requested operation
  is unavailable for that account or plan.
- `404` can mean the `/mcp` path is missing, or a Liara resource does not exist
  in the selected personal/team scope.
- An empty list can be valid. Verify the selected account and team before
  treating it as a failure.

## Catalog issues

- No tools: verify the client completed MCP initialization and did not send an
  empty or invalid `X-Mcp-Toolsets` header.
- Only some tools: inspect `X-Mcp-Toolsets`; omit it to advertise all tools.
- Connection is listed as enabled but calls fail: "enabled" proves only that
  local configuration was parsed. Run a read-only tool call to prove remote
  authentication.

## Safe direct initialization test

When a client cannot expose the remote error, use a temporary shell variable and
a normal MCP initialize request. Avoid shell tracing and do not print the token:

```bash
curl --fail-with-body --silent --show-error \
  https://mcp.liara.ir/mcp \
  -X POST \
  -H "Authorization: Bearer $LIARA_API_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  --data '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"connection-check","version":"1.0"}}}'
```

Do not paste the response into public logs before checking it for account data.
