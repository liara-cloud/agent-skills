# Database safety

## Approval requirements

Obtain explicit approval immediately before:

- creating a billable database;
- changing settings that restart the service;
- stopping, starting, resizing, or deleting;
- enabling a public network or control panel;
- creating or downloading a backup when it contains production data;
- replacing credentials or changing application connection configuration.

## Destructive operations

Before deletion, show the exact database ID/hostname, team, engine, plan, and
backup inventory. Offer a fresh backup when possible and explain retention and
restore limitations. A backup is not a reason to delete without confirmation.

Before resize, read the current plan and live target plan. Explain cost and
restart/downtime implications. Never assume a downgrade is lossless or allowed.

## Network exposure

Public networking increases exposure and is not the default troubleshooting
step. If requested:

1. explain the reason and intended source;
2. prefer the narrowest available access policy;
3. confirm the credentials are strong and stored as secrets;
4. obtain approval;
5. verify final exposure and tell the user how to disable it.

## Secret handling

Do not print connection strings, passwords, backup links, control-panel
credentials, or values of application environment variables. Refer to secret
names and where the user should store them. If a secret appears in chat or
logs, recommend rotation.
