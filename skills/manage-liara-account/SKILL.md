---
name: manage-liara-account
description: Inspect and manage Liara account-level concerns. Use for profile, active account, teams, members, invitations, roles, resource permissions, ownership, billing, balance, invoices, plans, subscriptions, free credit, Git integrations, notifications, or support tickets.
metadata:
  author: liara
  version: "0.1.0"
  compatibility: Liara MCP, @liara/cli, or Liara APIs plus a Liara API token and network access
---

# Manage a Liara Account

Resolve identity and scope first. Account, team, role, billing, and support data
can be sensitive; retrieve and disclose only what the task requires.

## Workflow

1. Use `liara_account_get_profile`, `liara_account_get_me`, or
   `liara whoami --json` to identify the current account and active team.
2. Read current state before proposing a change. For billing and plans, follow
   [billing](references/billing.md). For teams and permissions, follow
   [teams](references/teams.md). For support and notifications, follow
   [support](references/support.md).
3. If the task concerns a resource, confirm whether it is personal or belongs
   to a team. Never substitute the active team silently.
4. Present exact actors, roles, resources, permissions, cost, and irreversible
   effects. Ask immediately before every account or external write.
5. Re-read state after a write and report the resulting scope or status.

## Authorization model

The user's API token authenticates the user. Team membership, role-based
permissions, and resource assignments authorize actions. A visible MCP tool or
selected toolset does not grant permission. On `403`, report the exact denial
and required product/team permission; do not ask for a broader token by default.

## Approval requirements

Require explicit approval before invitations, member or role changes, ownership
transfer, leaving or deleting a team, changing a subscription, payment actions,
Git integration changes, support messages containing data, or marking/deleting
notifications. Ownership transfer and team deletion deserve an exact-target
confirmation immediately before execution.

## Completion

Report account/team scope, information inspected, approved changes, resulting
roles/billing/status, and remaining action. Redact personal data, tokens, invoice
details, invitation secrets, and support attachments not needed in the summary.
