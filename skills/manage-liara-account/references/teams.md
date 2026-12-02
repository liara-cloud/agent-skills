# Teams and permissions

## Establish scope

MCP can list teams with `liara_account_list_teams`. The official CLI supports
common team workflows including list, use, create, rename, ownership change,
leave, and delete. Use `liara team --help` and the current API schema for member,
invitation, role, and resource-permission operations.

A `team-id` can come from the request, CLI selection, project `liara.json`, or
an MCP connection header. Compare these sources and stop on disagreement.

## Permission changes

Before a change, collect:

- exact team ID and name;
- target user by stable identifier, not display name alone;
- current membership and role;
- proposed role and product/resource scope;
- permissions added and removed;
- who can recover access if the change is wrong.

Apply least privilege. Prefer assigning only the required resource and action
permissions over a broad administrative role. After changing access, re-read
membership and effective resource assignments.

## High-risk changes

Ownership transfer, removing the last administrator, leaving a team, and team
deletion can strand resources or access. Confirm exact old/new owner and team,
check that another authorized operator remains, explain resource consequences,
and obtain approval immediately before execution.
