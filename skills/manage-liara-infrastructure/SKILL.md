---
name: manage-liara-infrastructure
description: Manage Liara virtual machines, object storage, mail servers, and private networks. Use when the user asks about VMs, SSH keys, OS images, VM disks or power, buckets, S3 credentials, bucket policies or objects, mail domains, SMTP accounts or inbound rules, or private network creation and attachment.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Official @liara/cli or Liara APIs, a Liara API token, and network access
---

# Manage Liara Infrastructure

Use the official CLI for supported interactive flows and the documented API for
capabilities the CLI does not expose. Do not invent MCP tools for these products.

## Shared workflow

1. Verify identity and personal/team scope with `liara whoami --json`.
2. Read the resource, current state, live plans, limits, and dependencies.
3. Load only the relevant guide: [VMs](references/vms.md),
   [object storage](references/object-storage.md), or [mail and networks](references/mail-and-networks.md).
4. Present exact target, cost, exposure, downtime, credential, and deletion
   effects. Query live plans rather than relying on examples.
5. Ask immediately before every create, resize, power, exposure, credential,
   policy, object overwrite/delete, send-mail, network, or delete action.
6. Re-read state after the write. If the result is uncertain, inspect before retrying.

## Tool boundary

The hosted Liara MCP currently exposes account, PaaS, database, and DNS
toolsets. VM, object-storage, and mail operations belong to the official CLI or
their documented APIs. Private networks can be listed by MCP, while creation is
available in the CLI. Tell the user when crossing this boundary.

## Secret handling

SSH private keys, S3 secret keys, SMTP passwords, API tokens, signed URLs, and
message contents are sensitive. Never place them in chat, logs, command
arguments, or committed files. If a service reveals a credential once, direct
the user to store it in a secret manager and do not repeat it in the report.

## Completion

Report product, resource identifier, scope, previous and final state, operation,
verification, cost/exposure changes, and remaining user action. Redact secrets.
