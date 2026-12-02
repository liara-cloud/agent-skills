# Mail and private networks

## Mail

The CLI supports common mail-server flows:

```bash
liara mail list
liara mail create
liara mail send
liara mail delete
```

The documented mail API additionally covers live plans, SMTP credentials,
mailboxes/accounts, inbound rules, forwarding, messages, and metrics.

Before creating a mail server, confirm domain, live plan, `DEV` or `LIVE` mode,
sending volume, team, and required DNS ownership records. Do not hard-code plan
names or quotas. Creating a server is billable; sending mail is an external side
effect. Ask immediately before both.

Keep a new server in `DEV` while testing: messages are recorded but are not
delivered. Switching to `LIVE` changes external behavior and requires explicit
approval. Test with a controlled recipient before production traffic.

Treat SMTP credentials, message bodies, recipients, and inbound content as
sensitive. For DNS authentication, preserve unrelated TXT/MX records and use
the domain skill to verify SPF, DKIM, and DMARC changes.

Use the exact `From` address configured on the mail server. For delivery issues,
inspect the individual message event and spam result before retrying. Check SMTP
authentication, attachment size, recipient blocking, sending limits, and spam
score. Do not retry rejected bulk mail in a loop.

Prefer encrypted SMTP submission using the currently documented port and TLS
mode. Do not mismatch implicit TLS and STARTTLS configuration. Marketing or
subscription mail should provide a functional unsubscribe path and appropriate
list headers; headers do not replace consent or suppression handling.

Track sent/received counts, message status, tags, bounces, and spam indicators.
Request a quota change through the documented account process rather than
working around platform limits.

## Private networks

MCP can list networks with `liara_networks_list`. The CLI can list and create:

```bash
liara network list
liara network create
```

Before creation, verify that a suitable network does not already exist and
confirm the name and team. Network attachment or topology changes can interrupt
connectivity; inspect current API/console capabilities and dependencies before
applying them. Do not present a network as a firewall or authorization boundary
unless the actual configuration proves that behavior.

Network selection may be immutable for an existing app or database. When it
cannot be changed in place, create the replacement resource, migrate data,
cut over consumers, verify, and only then retire the old resource.

See [Liara mail documentation](https://docs.liara.ir/email-server/) for current
DNS records, ports, limits, and delivery diagnostics.
