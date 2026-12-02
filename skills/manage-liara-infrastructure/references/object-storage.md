# Object storage

## Supported work

The CLI provides common bucket operations:

```bash
liara bucket list
liara bucket create
liara bucket delete
```

The documented object-storage API also covers plans, access policies,
credentials/keys, migrations, object operations, and usage metrics. Use its
current schema for these operations.

## Create checklist

- globally valid bucket name and exact team/account;
- plan and storage class from the live catalog;
- `private` or `public` permission with a clear use case;
- application origin, expected object size/traffic, and lifecycle needs.

Private is the safer default. Public access must be intentional and approved.
Explain that a public bucket or permissive policy can expose every matching
object, not only the file currently being discussed.

Use a private bucket with short-lived signed or sharing URLs for private user
content. A permanent anonymous URL requires public access. When a custom domain
or CDN is involved, verify DNS, TLS ownership, cache behavior, and origin
permission separately.

## Credentials and objects

Create the narrowest credential or access policy supported. Treat secret keys
as reveal-once credentials. Store endpoint, bucket, region, access key, and
secret in the application's secret environment, never source control.

Key rotation invalidates the previous secret. Roll out the new secret to every
consumer and verify access before revoking or discarding recovery information.

Use object count, occupied space, request count, ingress, and egress metrics to
explain growth and cost. Do not infer request hot spots from total storage
alone. For large public downloads, evaluate direct object delivery instead of
proxying bytes through a PaaS app. Set `Content-Type`, cache headers, and
`Content-Disposition` deliberately.

Before overwriting or deleting an object, inspect exact bucket/key, versioning
or backup availability, and consumers. Bucket deletion requires confirming that
the bucket is empty or that object loss is explicitly accepted.

For backups or migrations, use an S3-compatible tool such as `rclone` with a
copy-first, verify, then cutover workflow. Never treat synchronization without
deletion review as a tested backup policy.

See [Liara object storage documentation](https://docs.liara.ir/object-storage/)
for current access, sharing, metric, and migration behavior.
