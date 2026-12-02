# PaaS tool map

Use the tools advertised by the connected server; this list describes the
current Liara MCP catalog and helps choose the narrowest call.

## Read operations

| Need | MCP tool |
| --- | --- |
| List or inspect apps | `liara_apps_list`, `liara_apps_get` |
| Runtime logs and events | `liara_apps_get_logs`, `liara_apps_get_events` |
| Releases and build logs | `liara_apps_list_releases`, `liara_apps_get_build_logs` |
| CPU, memory, or network | `liara_apps_get_metrics` |
| Private networks | `liara_networks_list` |
| Environment variables | returned by app inspection; never expose values |
| Disks and backups | `liara_disks_list`, `liara_disks_list_backups` |
| FTP access | `liara_ftp_list` |
| Domains | `liara_domains_list`, `liara_domains_get`, `liara_domains_check` |

## Write operations

| Need | MCP tool |
| --- | --- |
| Power or restart | `liara_apps_set_power`, `liara_apps_restart` |
| Runtime settings | `liara_apps_update_setting` |
| Replace environment set | `liara_apps_update_envs` |
| Change plan | `liara_apps_change_plan` |
| Deploy remote image | `liara_apps_deploy_release` |
| Delete app | `liara_apps_delete` |
| Disk backup or restore link | `liara_disks_create_backup`, `liara_disks_get_backup_link` |
| Create, resize, or delete disk | `liara_disks_create`, `liara_disks_resize`, `liara_disks_delete` |
| Create or revoke FTP | `liara_ftp_create`, `liara_ftp_delete` |

Creating apps and deploying local source belong to `deploy-to-liara`. Domain and
DNS changes belong to `configure-liara-domain`.

The official CLI is useful for interactive shell and local workflows:

```bash
liara app list
liara app logs --app <app>
liara app shell --app <app>
liara env list --app <app>
```

Check `liara <command> --help` against the installed CLI before constructing a
write command. Do not invent flags from this summary.
