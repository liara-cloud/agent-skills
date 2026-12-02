# Support and notifications

The platform API covers support tickets and account notifications. Use its
current request contract because these capabilities are not all exposed by the
hosted MCP catalog or CLI.

## Support workflow

1. Gather a concise problem statement, affected product/resource, team, start
   time with timezone, request/release IDs, and sanitized reproduction steps.
2. Remove tokens, passwords, cookies, connection strings, private keys, and
   unnecessary personal data from logs and attachments.
3. Show the final subject, body, severity, and attachment list to the user.
4. Ask before creating or replying to a ticket because it communicates with
   external support staff.
5. Return the ticket identifier and status without reproducing sensitive body
   content unnecessarily.

## Notifications

Read only the notifications relevant to the requested time or product. Marking
as read, deleting, or changing notification preferences is a write and requires
approval. A notification is evidence, not proof that the underlying resource is
currently healthy or unhealthy; verify the resource separately.
