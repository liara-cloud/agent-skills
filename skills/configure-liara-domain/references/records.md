# Liara DNS record shapes

Always inspect the connected tool schema because supported types may expand.
The current Liara API represents common `contents` values as follows:

| Type | Content fields | Example shape |
| --- | --- | --- |
| `A` | IPv4 address | `[{ "ip": "192.0.2.10" }]` |
| `AAAA` | IPv6 address | inspect current schema before writing |
| `ALIAS` | target hostname | `[{ "host": "target.example" }]` |
| `CNAME` | target hostname | `[{ "host": "target.example" }]` |
| `MX` | mail host and priority | `[{ "host": "mx.example", "priority": 10 }]` |
| `TXT` | text | `[{ "text": "verification=value" }]` |
| `SRV` | service target data | inspect current schema before writing |

MCP DNS tools:

- read: `liara_dns_list_zones`, `liara_dns_get_zone`,
  `liara_dns_list_records`, `liara_dns_get_record`,
  `liara_dns_check_nameservers`;
- write: `liara_dns_create_zone`, `liara_dns_create_record`,
  `liara_dns_update_record`, `liara_dns_delete_record`,
  `liara_dns_delete_zone`.

App-domain tools:

- read: `liara_domains_list`, `liara_domains_get`, `liara_domains_check`;
- write: `liara_domains_create`, `liara_domains_redirect`,
  `liara_domains_set_ssl`, `liara_domains_delete`.

For updates, retain the record name, type, TTL, and all values not explicitly
changed. Never collapse multiple MX, TXT, or address values accidentally.
