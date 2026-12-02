# Domain verification

## Before changing anything

Collect:

- the app's expected domain target and verification status;
- the zone's authoritative nameservers;
- all records at the exact owner name;
- redirect and SSL state;
- whether DNS is managed by Liara or an external provider.

## After a change

1. Re-read the Liara resource to confirm the write was stored.
2. Check authoritative nameservers first. They show the provider's source of
   truth and avoid confusion from recursive caches.
3. Check one or more recursive resolvers only to assess propagation.
4. Run `liara_domains_check` for app ownership and routing status.
5. Enable or inspect SSL only after DNS points correctly and verification has
   succeeded. Certificate issuance can remain pending after DNS is correct.
6. For redirects, test both the source response and final destination while
   avoiding loops.

## Failure interpretation

| Result | Likely boundary |
| --- | --- |
| Liara record correct, authoritative answer old | provider operation still pending or wrong zone |
| Authoritative correct, recursive old | normal TTL/cache propagation |
| DNS correct, app domain unverified | missing ownership record or wrong app-domain target |
| Domain verified, HTTPS pending | certificate issuance or validation still running |
| Only some locations fail | propagation, IPv6 mismatch, or resolver cache |

Report what was actually observed. Do not promise a fixed propagation time.
