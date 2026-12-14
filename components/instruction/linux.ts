import type { LessonNotes } from './Reading';

const notes: LessonNotes = {
  hardware: {
    principle:
      'The kernel schedules runnable work on logical CPUs. Memory holds the instructions and data those CPUs need.',
    worked:
      'With two logical CPUs and three busy tasks, two tasks can run at the same instant. The scheduler can give the third a turn later.',
    cue: 'Read `CPU(s)` for execution capacity. The amounts in `Gi` measure memory.',
  },
  devices: {
    principle:
      'A bus can identify a connected device before the kernel has a driver to operate it. A driver translates requests into actions the device understands.',
    worked:
      'A controller appears in inventory with a suggested module. Until the driver binds, the inventory proves only that Linux detected the controller.',
    cue: 'Compare `Kernel modules` with `Kernel driver in use`. Only the latter confirms a binding.',
  },
  'disk-layout': {
    principle:
      'Partitions divide disk capacity into separate regions. A mount point determines which region stores files under a directory.',
    worked:
      'If a 100 GiB disk gives 70 GiB to `/home`, that leaves 30 GiB for the root partition. Unused space in one partition does not automatically extend the other.',
    cue: 'Find the row mounted at `/home`. If none appears here, follow the directory back to `/`.',
  },
  boot: {
    principle:
      'Firmware selects a boot entry. In this setup a bootloader loads the kernel, which starts the first userspace process.',
    worked:
      'An entry can name a loader on disk while the running kernel reports `root=…`. Those values describe different stages of one startup.',
    cue: 'Match the firmware entry to the loader and the command line to the running kernel.',
  },
  paths: {
    principle:
      'An absolute path starts at the filesystem root. A relative path starts in the process’s working directory.',
    worked:
      'From `/home/sam`, `draft/a.txt` means `/home/sam/draft/a.txt`. A leading slash would instead start at `/`.',
    cue: 'Check the first character. Add the current directory only when there is no leading slash.',
  },
  files: {
    principle:
      'The shell expands a wildcard into matching names before the program runs. An asterisk can stand for zero or more characters in a name.',
    worked:
      'Given `a.txt` and `a.csv`, `*.txt` keeps just the first name. The pattern `a*` matches both because both begin with a.',
    cue: 'Keep the literal part of the pattern fixed. Check whether it belongs at the beginning or end.',
  },
  vi: {
    principle: 'In vi, the current mode determines whether a keystroke edits the document or becomes text.',
    worked:
      'In normal mode, pressing `x` with the cursor on the first letter of cat removes c, leaving at. In insert mode, x adds a letter and gives xcat.',
    cue: 'Find the starting mode first. Then interpret the same key as a command or a character.',
  },
  regex: {
    principle:
      'A regular expression describes a text match. A leading `^` requires the match to begin at the start of a line.',
    worked:
      'The pattern `cat` matches both `cat nap` and `copycat`. Only the first matches `^cat` because the second has letters before cat.',
    cue: 'Look for text before the match on each input line, including spaces.',
  },
  permissions: {
    principle:
      'File permissions have three groups in order, owner, group and others. Within each group, read adds 4, write adds 2 and execute adds 1. A dash marks a missing permission.',
    worked:
      'In `750` the owner has `rwx` (4 + 2 + 1), the group has `r-x` (4 + 1) and others have `---`. Only the owner has the write bit.',
    cue: 'Ignore the file type at the far left. Split the next nine characters into triples and look for `w` in the middle of each.',
  },
  links: {
    principle:
      'A hard link gives the same file another name. A symbolic link stores a path that the system must follow.',
    worked:
      'Two names point to inode 52. Removing one leaves the other usable. A shortcut containing the removed name now leads to a missing path.',
    cue: 'Follow each arrow. Check whether the next stop is the file’s inode or another name.',
  },
  filesystems: {
    principle:
      'A filesystem organizes files on a device. Mounting connects its top directory to a location in the visible directory tree.',
    worked:
      'A device can already contain an ext4 filesystem. Once mounted at `/work`, its file `a.txt` appears as `/work/a.txt`.',
    cue: 'Read the filesystem type and mount point separately. A type alone tells you nothing about where files appear.',
  },
  quotas: {
    principle:
      'A quota caps what one account may store. The filesystem also has a shared capacity limit. A write has to fit within both limits.',
    worked:
      'A disk has 20 GiB free. An account using all 5 GiB of its hard allowance has no quota left for new data.',
    cue: 'Compare the two percentages against their own limits. Find which one reaches 100% first.',
  },
  integrity: {
    principle:
      'A filesystem checker needs a consistent view of the data. Writes to a live volume can change that view during a check.',
    worked:
      'An offline copy stays fixed while a mounted working volume can change between two reads. A result from the copy describes that snapshot only.',
    cue: 'Look for evidence that the volume is mounted or in use. Verify backups and the filesystem’s maintenance requirements before any repair.',
  },
  packages: {
    principle:
      'A package manager records installed software and versions in a local database. Different Linux families use different databases.',
    worked:
      'If the installed record says `2.1` and a catalog lists `2.3`, the machine still has 2.1 until an update installs a new version.',
    cue: 'Locate the version beside the package name. Compare what the Debian and RPM examples report.',
  },
  libraries: {
    principle:
      'A dynamically linked program asks a loader for named libraries when it starts. The expected library version matters.',
    worked:
      'A program requests `libdraw.so.2`. A machine with only `libdraw.so.1` lacks the required interface even though the names look similar.',
    cue: 'Read the entire requested name, including its number. Check for a resolved file path or a missing dependency.',
  },
  server: {
    principle:
      'Enabling a service sets a startup policy. Its active state describes whether it is running now.',
    worked:
      'A service enabled for the next boot may be stopped today. A manually started service may run today without starting at the next boot.',
    cue: 'Read `enabled` as a policy and `active` as a current observation.',
  },
  pipes: {
    principle:
      'A pipe sends one program’s standard output into the next program’s standard input. Each stage sees only what the previous stage emitted.',
    worked:
      'A filter keeps three lines out of ten. A line counter after that filter reports 3 because only three lines reach it.',
    cue: 'Read left to right. Track the number of lines entering the final stage and whether it prints lines or a count.',
  },
  processes: {
    principle:
      'A process state records what a task can do at the instant it was sampled. `R` means running or runnable, `S` means sleeping while waiting and `T` means stopped.',
    worked:
      'A task waiting for keyboard input can show `S`. Input can make it runnable again. A stopped task needs to be resumed.',
    cue: 'Read the first letter of the state column and distinguish waiting for an event from being stopped.',
  },
  priority: {
    principle:
      'For ordinary CPU-bound tasks competing on the same CPU, a lower nice value gives a task more scheduling weight.',
    worked:
      'With nice values 0 and 5, the task at 0 generally gets a larger share under contention. Both tasks can still make progress.',
    cue: 'Compare the `NI` values. Equal values mean equal preference under the same scheduling conditions.',
  },
  targets: {
    principle:
      'A systemd target groups units needed for a system state. The default target describes the intended startup environment.',
    worked:
      'A server can finish booting at `multi-user.target` with a text login. A graphical login needs the additional display services in `graphical.target`.',
    cue: 'Read the target name. Separate the intended environment from evidence that each service started successfully.',
  },
  recovery: {
    principle:
      'Startup can reach its target even when an individual service fails. A unit is one resource that systemd manages.',
    worked:
      'A machine reaches a login prompt while a reporting service fails. The login establishes that startup progressed beyond that service.',
    cue: 'Compare the failed unit’s name with the target reached during this boot. Identify which outcome the evidence actually supports.',
  },
  shell: {
    principle:
      'A shell variable belongs to the current shell. Exporting it puts a value into the environment copied to newly launched child processes.',
    worked:
      'A parent sets `COLOR=blue` without exporting it. A new child has no COLOR entry. A child launched after export receives blue.',
    cue: 'Check when the child starts and whether the variable was exported by then.',
  },
  scripts: {
    principle:
      'A shell condition runs a test and uses its exit status. Status zero means success. A command following `&&` runs only on success.',
    worked:
      'A regular-file test succeeds for a text file, so the next command prints a message. A missing path fails the test and skips the message.',
    cue: 'Locate the path tested by `-f`. Follow the success branch only for an existing regular file.',
  },
  sql: {
    principle:
      'A row query returns each match. An aggregate such as `COUNT(*)` without grouping reduces all the matches to one result row.',
    worked:
      'If seven records qualify, selecting their names can print seven rows. Counting them gives one row containing the number 7.',
    cue: 'Distinguish the number of matching records from the number of lines in the result.',
  },
  desktop: {
    principle:
      'A display manager offers a graphical sign-in. After login a desktop session starts the user’s workspace and applications.',
    worked:
      'A sign-in screen can appear even when the session fails to start its panel. The screen confirms only the earlier step.',
    cue: 'Identify whether the evidence describes the login service or a particular user’s session.',
  },
  signals: {
    principle:
      'A process has a process ID (PID) and a parent process ID (PPID). A tree draws the relationship between them.',
    worked:
      'A worker with PID 65 and PPID 40 sits below the process whose PID is 40. The worker’s own number identifies the child.',
    cue: 'Find the worker’s PPID, then match that number to the parent’s PID in the tree.',
  },
  load: {
    principle:
      'Linux load includes runnable tasks and tasks in uninterruptible sleep, often waiting for I/O. The CPU time breakdown helps distinguish the two.',
    worked:
      'Several tasks waiting on storage can raise load even while the processor has little computation to do. A busy calculation instead raises user CPU time.',
    cue: 'Compare user time and I/O wait. Treat a large wait share as a reason to examine storage, not proof of a specific failure.',
  },
  accounts: {
    principle:
      'A login session receives a set of group memberships when it starts. Later account changes may leave the existing process credentials unchanged.',
    worked:
      'An account joins a group at noon. A shell opened at 11 may still list only its original groups while a fresh login includes the new one.',
    cue: 'Compare the account lookup with the groups attached to the current process.',
  },
  cron: {
    principle:
      'The first two fields in a standard cron entry select minute and hour. A star accepts every value and a slash introduces a step.',
    worked:
      'The minute field `*/20` matches 00, 20 and 40 every hour. A plain `20` matches only minute 20 of each selected hour.',
    cue: 'Read minute first, then hour. Mark matching times across the sample clock.',
  },
  time: {
    principle:
      'A time zone changes how a single instant is displayed. An offset tells you how many hours to add to UTC to get the local clock.',
    worked: 'At UTC−5, 16:00 UTC appears as 11:00 local time. Both readings mark the same instant.',
    cue: 'Apply the displayed offset before comparing clock readings. Check for a date change at midnight.',
  },
  logs: {
    principle:
      'A journal stores events with timestamps and metadata such as boot and service. A filter narrows the entries displayed.',
    worked:
      'One boot contains messages from three services. Selecting one unit removes unrelated entries while retaining its own sequence of events.',
    cue: 'Match the unit name and timestamp to the failure. Compare that view with the whole boot.',
  },
  archives: {
    principle:
      'An archive collects files and paths. Compression changes the number of bytes needed to represent them. These are separate properties.',
    worked:
      'Three repetitive files can compress to fewer bytes than one image. Size alone cannot tell you which paths were included.',
    cue: 'Use the listing to check names and the size display to compare storage costs.',
  },
  restore: {
    principle:
      'A useful backup must restore the expected contents. A directory listing verifies names while a content comparison checks the bytes.',
    worked:
      'Two files named `notes.txt` can contain different sentences. A byte comparison detects the difference even if their lengths match.',
    cue: 'Compare listing evidence with the result of checking the restored copy against a known good file.',
  },
  maintenance: {
    principle:
      'An installed version is present on disk. A candidate version is available for installation. A running process can still be using an older copy.',
    worked:
      'If 3.0 is installed and 3.1 is offered, seeing 3.1 in the catalog gives no evidence that a running program has changed.',
    cue: 'Separate the installed and candidate fields. Look for explicit runtime evidence before drawing a conclusion about a process.',
  },
  address: {
    principle:
      'Link state describes whether an interface is enabled or connected. IPv4 configuration assigns an address and network prefix to that interface.',
    worked:
      'An interface can show `UP` while it waits for address assignment. A later `inet` entry supplies the IPv4 address.',
    cue: 'Find the IPv4 entry and prefix separately from the link flags.',
  },
  routing: {
    principle:
      'A route tells a host where to send a packet next. A directly connected destination is reachable on the local link. A remote destination generally uses a gateway.',
    worked:
      'A local device receives a packet directly. For a destination outside the local network, the router receives it first and forwards it.',
    cue: 'Compare the destination with the local prefix. A `via` entry identifies an intermediate hop.',
  },
  dns: {
    principle:
      'Name resolution maps a hostname to one or more addresses. The application still needs to establish a connection and get a response.',
    worked:
      'A stored name resolves to an address while its web service is offline. The lookup succeeds even though the page cannot load.',
    cue: 'Identify the address returned by the resolver. Keep application health as a separate question.',
  },
  services: {
    principle:
      'A running machine provides resources for applications. Each application has its own service state and user-visible outcome.',
    worked:
      'A virtual machine can be running while its reporting application is stopped. The machine state alone cannot confirm that a report is available.',
    cue: 'Separate the machine status from the application’s response.',
  },
  mail: {
    principle:
      'Mail delivery happens in stages. A queue holds messages awaiting the next delivery attempt. An empty queue alone cannot confirm receipt.',
    worked:
      'A sender hands a message to the next mail server. It leaves the local queue while the recipient’s server may still be processing it.',
    cue: 'Look for evidence of the last confirmed step. Distinguish local acceptance, relay and final delivery.',
  },
  printing: {
    principle:
      'A print queue accepts work independently of the printer. A job can wait for a ready device even after successful submission.',
    worked:
      'A paused printer accepts a new job into its queue. The job stays pending until printing resumes.',
    cue: 'Match the waiting job to the device’s state. Check whether the device can actually process work.',
  },
  security: {
    principle:
      'Least privilege means granting only the access needed for a task. Reading data and changing data are separate permissions.',
    worked:
      'An account that only summarizes a file needs permission to read it and reach its directory. Granting write access would allow unnecessary changes.',
    cue: 'Identify the required action first. Compare the available rights with that minimum.',
  },
  encryption: {
    principle:
      'Encryption protects data in transit. Verifying a host’s identity establishes who is at the other end of the connection.',
    worked:
      'A device replacement may change the recorded fingerprint. The new value needs independent confirmation from a trusted administrator before it can be accepted.',
    cue: 'Compare the presented identity with the trusted record. Treat an unexplained difference as a reason to pause.',
  },
  performance: {
    principle:
      'Linux uses spare memory for caching. Available memory estimates how much applications can still use without swapping, including reclaimable cache.',
    worked:
      'A machine with only 100 MiB free but 3 GiB available can reclaim cache for new work. Looking only at free memory exaggerates the pressure.',
    cue: 'Compare available memory with total memory in both cases. Check additional performance evidence before diagnosing a bottleneck.',
  },
  handoff: {
    principle:
      'A service state measures whether a process is active. An outcome check measures whether the user’s task actually succeeded.',
    worked:
      'A report generator starts successfully but writes an empty file. The restart succeeded while the original problem remains.',
    cue: 'Match the original symptom to the file’s size and contents. Record what was verified and what still needs checking.',
  },
};
export default notes;
