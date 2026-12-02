# Toolsets and team scope

All toolsets are advertised when `X-Mcp-Toolsets` is absent or set to `all`.

| Toolset | Main capabilities |
| --- | --- |
| `account` | Profile, teams, balance, subscription, plans, free credit, and git integrations |
| `paas` | Apps, releases, logs, metrics, events, environment variables, domains, disks, FTP, and networks |
| `dbaas` | Databases, metrics, events, backups, settings, plans, power, control panel, and public network |
| `dns` | DNS zones, nameserver checks, and record CRUD |

Examples:

```http
X-Mcp-Toolsets: paas,dbaas
```

```http
X-Mcp-Toolsets: account,dns
```

Unknown names are rejected. The header only changes the advertised catalog; it
cannot grant or revoke permissions in Liara.

## Team scope

By default, requests operate on the token owner's personal account. To operate
on a team, configure:

```http
X-Liara-Team-ID: 0123456789abcdef01234567
```

The Liara API validates team membership and RBAC/DAC permissions. A valid user
token can still receive `403` for a team resource when its member role lacks the
required permission.

Prefer one clearly named MCP connection per fixed scope, for example:

- `liara-personal`
- `liara-team-platform`
- `liara-team-dns`

This makes the active account and team visible before a consequential tool call.
