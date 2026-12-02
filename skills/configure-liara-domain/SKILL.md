---
name: configure-liara-domain
description: Connect a domain to a Liara app and inspect or manage Liara DNS. Use for DNS zones and records, nameserver validation, app domains, ownership verification, redirects, TLS/SSL, A, AAAA, ALIAS, CNAME, MX, TXT, SRV, or troubleshooting domain resolution.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Liara MCP, a Liara API token, domain control, and network access
---

# Configure a Liara Domain

Separate the two resources involved: an app domain tells Liara to serve a host;
a DNS record tells resolvers where that host points. Inspect both before writes.

## Workflow

1. Confirm the fully qualified hostname, target app, account or team, DNS
   provider, redirect requirement, and whether Liara manages the zone.
2. Read the current app domains, DNS zone, nameserver status, and relevant
   records. Do not assume an absent answer means the record does not exist.
3. If the hostname is not attached to the app, prepare the app-domain addition
   and capture the returned target or ownership-verification data.
4. Build an exact DNS diff. Preserve unrelated records and multi-value records.
   Use [record shapes](references/records.md) for Liara-managed DNS.
5. Explain conflicts, TTL/propagation, mail impact, redirect behavior, and TLS
   prerequisites. Ask immediately before creating, updating, or deleting.
6. Apply the smallest change. Then verify app-domain status, authoritative DNS,
   and certificate status separately. Read [verification](references/verification.md).

## Safety rules

- Never replace an entire zone to add one record.
- Treat apex and subdomain records differently; do not invent CNAME-at-apex
  behavior when ALIAS or an address record is required.
- Before changing MX, TXT, SPF, DKIM, DMARC, or verification records, show the
  existing values and explain possible mail or ownership impact.
- Deleting a zone, app domain, or SSL configuration requires exact-target
  confirmation and a second read immediately beforehand.
- DNS propagation is not immediate. Do not repeat writes because a recursive
  resolver still has a cached answer.

## Completion

Report the hostname, app, authoritative provider, exact record diff, app-domain
state, nameserver result, TLS result, and any propagation still pending. Do not
claim public readiness until the relevant checks succeed.
