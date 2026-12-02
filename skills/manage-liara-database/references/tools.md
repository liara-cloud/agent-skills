# Database tool map

## Read operations

| Need | MCP tool |
| --- | --- |
| List and inspect | `liara_databases_list`, `liara_databases_get` |
| Metrics and events | `liara_databases_get_metrics`, `liara_databases_get_events` |
| Backups | `liara_databases_list_backups` |
| Plans and current catalog | `liara_account_list_plans` plus live create metadata |

## Write operations

| Need | MCP tool |
| --- | --- |
| Create | `liara_databases_create` |
| Power | `liara_databases_set_power` |
| Settings | `liara_databases_update_settings` |
| Create backup | `liara_databases_backup` |
| Obtain backup link | `liara_databases_get_backup_link` |
| Enable control panel | `liara_databases_enable_control_panel` |
| Change public network | `liara_databases_set_public_network` |
| Resize | `liara_databases_resize` |
| Delete | `liara_databases_delete` |

The official CLI covers common interactive operations:

```bash
liara db list
liara db create
liara db start
liara db stop
liara db resize
liara db remove
```

Use the connected MCP tool schema or `liara db <command> --help` for current
arguments. Product versions and plan identifiers are live service data.
