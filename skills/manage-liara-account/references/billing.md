# Billing, subscription, and plans

MCP read tools:

- `liara_account_get_billing`
- `liara_account_get_subscription`
- `liara_account_get_free_credit`
- `liara_account_list_plans`
- `liara_account_list_git_integrations`

Plans and prices are live data. Read them for the current personal/team scope
and product immediately before quoting cost or creating/resizing a resource.
Distinguish hourly or usage-based price, estimated monthly price, tax, balance,
credit, quota, and an actual invoice. Do not present an estimate as a bill.

For a cost review, identify currently provisioned resources first, then map each
to its live plan and usage. Mention important exclusions and uncertainty. Avoid
fetching full invoice or payment details when a plan comparison is sufficient.

Payments, subscription changes, or resource creation are real financial side
effects. Show target account/team, amount or cost basis, product, and resulting
state, then obtain explicit approval.
