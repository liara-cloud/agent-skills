# Virtual machines

## Supported work

The CLI supports listing, creating, inspecting, starting, stopping, restarting,
and deleting VMs:

```bash
liara vm list
liara vm create
liara vm info
liara vm start
liara vm stop
liara vm restart
liara vm delete
```

The documented IaaS API additionally covers live plans and operating systems,
traffic, power, disks, reset/rebuild-like operations, and resize. Inspect the
current API schema before making calls not covered by the CLI.

## Create checklist

- exact account/team and unique VM name;
- operating system and version from the live catalog;
- plan from the live plan endpoint, including CPU, RAM, disk, and price;
- one or more public SSH keys; never request a private key;
- network and disk requirements;
- expected public exposure and post-create hardening.

Creation is billable. Show the plan and ask before submitting. Wait for the VM
to reach its created/ready state before reporting connection details.

After creation, prefer key-based SSH, create a named administrative user, keep
the private key outside Liara and source control, update the OS, allow SSH in
the firewall before enabling it, and expose only required service ports. Port
25 is restricted; use Liara's mail service for outbound email instead of trying
to bypass the restriction.

Monitor CPU, memory, disk usage, disk I/O, inbound traffic, and daily traffic
cost over representative windows. Sustained CPU or memory pressure can justify
code/process tuning or a resize; a sudden traffic increase can also indicate
abuse or brute force and should trigger access/firewall review.

## Risky operations

Power and restart actions interrupt workloads. Resize may restart the VM and
change price. Disk deletion and VM deletion can permanently remove data. Before
any destructive action, re-read name, ID, state, attached disks, and team, and
offer a backup or snapshot path if the platform supports one.

A snapshot captures disk state, not live RAM or an application-consistent
database guarantee. Quiesce stateful services when needed, verify completion in
events, and test restore procedures. Restoring can power off the VM. Extra
snapshots consume billable storage and can affect disk performance, so retain
them intentionally.

Before extending a disk, confirm the requested value is the new total size,
power-state requirements, filesystem/LVM procedure, backup, and free space
after the operation. Before unmounting, stop writers, verify the device and
mount point, update persistent mount configuration safely, and never force-kill
unknown processes merely to make unmount succeed.

See [Liara IaaS documentation](https://docs.liara.ir/iaas/) for current images,
signals, disk procedures, snapshots, and limitations.
