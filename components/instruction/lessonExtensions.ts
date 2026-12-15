interface LessonExtension {
  landmark: string;
  starting: string;
  workedEvidence: readonly string[];
  prediction: string;
  change: string;
  evidence: readonly string[];
}

// Exact topic and concept identities from the existing lesson routes.
export const lessonExtensions: Readonly<Partial<Record<string, LessonExtension>>> = {
  "linux:hardware": {
    landmark: "Logical CPUs in the inventory",
    starting: "The machine reports 4 logical CPUs and 5 GiB available memory. Five CPU-bound tasks are runnable.",
    workedEvidence: [
      "Each logical CPU can run one task at a given instant, so four of the five can execute simultaneously.",
      "The fifth can run when the scheduler gives it a turn. The memory reading describes space for data.",
    ],
    change: "Reduce the number of runnable tasks from five to three.",
    prediction: "How many can execute simultaneously, and how many logical CPU slots can be left idle?",
    evidence: [
      "Four logical CPU slots are still available, and only three tasks need a slot each.",
      "All three can execute at once, with one slot free if there is no other work.",
    ],
  },
  "linux:devices": {
    landmark: "Kernel modules and driver in use",
    starting: "The device inventory shows an Ethernet controller and `Kernel modules: e1000e`, with no `Kernel driver in use` line.",
    workedEvidence: [
      "The controller entry shows that the bus detected the device.",
      "The modules line names a candidate. The output does not establish that the candidate has attached to the controller.",
    ],
    change: "Add `Kernel driver in use: e1000e` to the shown inventory.",
    prediction: "What relationship does the new line confirm, and which address information would you still need?",
    evidence: [
      "The new line confirms that the kernel bound e1000e to the controller.",
      "A driver binding is an earlier step than IP configuration. The interface’s address listing is still needed to check for an assigned address.",
    ],
  },
  "linux:disk-layout": {
    landmark: "Follow the mount point for /home",
    starting: "The 80 GiB disk has one 80 GiB partition mounted at /. A user saves data under /home.",
    workedEvidence: [
      "There is no separate mount at /home, so home files are stored by the root filesystem.",
      "That write draws from the same storage pool as files elsewhere on /.",
    ],
    change: "Divide the disk into a 30 GiB root partition and a 50 GiB /home partition.",
    prediction: "If /home is full, can a home-directory save automatically use spare capacity on /?",
    evidence: [
      "The new /home mount directs the save to the 50 GiB filesystem.",
      "Unused blocks on / belong to a different filesystem, so the home save cannot draw on them automatically.",
    ],
  },
  "linux:boot": {
    landmark: "Follow the boot entry to the kernel command line",
    starting: "The firmware selected the Linux boot entry. Its loader passed `BOOT_IMAGE=/vmlinuz root=LABEL=root ro`.",
    workedEvidence: [
      "The firmware entry selects the boot program, which loads /vmlinuz.",
      "The kernel reads the root label and initial read-only option from the loader’s command line.",
    ],
    change: "Change only the loader’s root argument to `root=LABEL=archive`.",
    prediction: "Which filesystem label will the kernel look for, and does the firmware entry change?",
    evidence: [
      "The firmware still selects the same boot program, and the loader still names /vmlinuz.",
      "The kernel receives archive as its root label and looks for a filesystem with that label. The initial read-only request remains in the command line.",
    ],
  },
  "linux:paths": {
    landmark: "Start with the working directory for a relative name",
    starting: "The working directory is /home/lee, and the process looks up the relative path notes.txt. The file exists there.",
    workedEvidence: [
      "The name has no leading slash, so lookup begins in /home/lee.",
      "Appending notes.txt gives /home/lee/notes.txt.",
    ],
    change: "Change the working directory to /home/lee/drafts, where a different notes.txt exists.",
    prediction: "Which file does the same relative path now select?",
    evidence: [
      "The lookup still starts from the working directory, which is now /home/lee/drafts.",
      "The name selects /home/lee/drafts/notes.txt.",
    ],
  },
  "linux:files": {
    landmark: "Expand a filename pattern before passing arguments",
    starting: "The directory contains blue.txt, budget.csv and red.txt. The shell expands `*.txt` for the displayed printf command.",
    workedEvidence: [
      "The literal .txt ending matches blue.txt and red.txt.",
      "The shell passes the two expanded names to printf, so the output contains only those names.",
    ],
    change: "Replace `*.txt` with `b*`.",
    prediction: "Which filenames does the program receive with the new pattern?",
    evidence: [
      "The literal b now constrains the start of each name, and the wildcard allows either extension.",
      "The shell passes blue.txt and budget.csv. Red.txt fails the starting-letter test.",
    ],
  },
  "linux:vi": {
    landmark: "Interpret x using the current mode",
    starting: "The saved file contains team. The editor starts in normal mode with the cursor on t, and the learner presses x without saving.",
    workedEvidence: [
      "Normal mode treats x as deletion of the character under the cursor.",
      "The buffer becomes eam. The file still contains team because no save occurred.",
    ],
    change: "Enter insert mode before pressing x, with the cursor still on t.",
    prediction: "What appears in the buffer, and what stays on disk before a save?",
    evidence: [
      "Insert mode treats x as typed text and inserts it before t.",
      "The buffer becomes xteam. Since there is still no save, the disk copy stays team.",
    ],
  },
  "linux:regex": {
    landmark: "Anchor a text match at the line start",
    starting: "The two lines are ok task A and not ok task B. The filter uses the pattern `ok`.",
    workedEvidence: [
      "The first line contains ok at its start. The second contains ok after the word not.",
      "The unanchored pattern allows both positions, so both lines are printed.",
    ],
    change: "Change the pattern to `^ok`.",
    prediction: "Which lines survive the filter with the anchor?",
    evidence: [
      "The caret requires ok at the start of each line. The first line meets that condition.",
      "The second begins with not and its later ok no longer qualifies, so only ok task A prints.",
    ],
  },
  "linux:permissions": {
    landmark: "Split the mode into owner, group and others",
    starting: "Lee owns report, the group is staff, and the file mode is 640. Sam is a different user in staff.",
    workedEvidence: [
      "The digits mean owner read/write, group read and others no access.",
      "Sam uses the group permissions, so Sam can read and cannot write the file.",
    ],
    change: "Change the mode from 640 to 664.",
    prediction: "What can Sam now do to report, and what can a user outside staff do?",
    evidence: [
      "The group digit 6 gives staff both read and write, so Sam gains permission to write.",
      "The others digit 4 gives a user outside staff read access only, assuming the path is traversable.",
    ],
  },
  "linux:links": {
    landmark: "Follow the inode or the stored path",
    starting: "Names report and copy are hard links to inode 21. Shortcut is a symbolic link that stores the relative path report in the same directory.",
    workedEvidence: [
      "Looking up either hard link reaches inode 21 directly.",
      "Following shortcut resolves report first, and report then leads to the same contents.",
    ],
    change: "Remove the directory entry named report.",
    prediction: "Which of copy and shortcut still opens the contents, and why?",
    evidence: [
      "Copy still has a directory entry for inode 21, so the inode remains reachable by that name.",
      "Shortcut still stores report, which now has no entry in the directory. Opening shortcut fails at that path lookup.",
    ],
  },
  "linux:filesystems": {
    landmark: "Connect the filesystem to a visible directory",
    starting: "An ext4 filesystem on /dev/vdb1 contains a file a.txt at its top level, and the partition has no mount point.",
    workedEvidence: [
      "The ext4 type describes how the partition organizes its files.",
      "With no mount linking the filesystem into the directory tree, the file from that partition is absent from /data.",
    ],
    change: "Mount the existing filesystem at /data in the simulation.",
    prediction: "What path reaches its original file, and where are its contents stored?",
    evidence: [
      "The mount links the top of /dev/vdb1’s filesystem to /data.",
      "Its file appears at /data/a.txt, with its contents still stored in the same filesystem on /dev/vdb1.",
    ],
  },
  "linux:quotas": {
    landmark: "Compare filesystem space and the hard allowance",
    starting: "A filesystem has 40 GiB free. A user has reached a hard quota of 10 GiB and wants to save a new 1 MiB file.",
    workedEvidence: [
      "The shared free space is large enough for the new data.",
      "The user allowance has zero space left, so the quota blocks the save.",
    ],
    change: "Have the user free 2 MiB of quota usage before retrying.",
    prediction: "Does the file fit the disk and quota limits now, assuming no other limit is reached?",
    evidence: [
      "Freeing 2 MiB leaves 2 MiB of room under the user’s hard quota.",
      "The 1 MiB file fits that allowance and the much larger volume headroom, so those two limits allow the save.",
    ],
  },
  "linux:integrity": {
    landmark: "Check a stable filesystem view",
    starting: "The original ext4 volume is mounted read-write. An unmounted copy is available.",
    workedEvidence: [
      "Mount information shows that other processes can write to the original volume.",
      "Changes between checker reads could make the original view inconsistent, so the evidence supports examining the fixed copy.",
    ],
    change: "Use the unmounted copy for the read-only check and suppose it reports clean.",
    prediction: "What did the clean result establish, and which file-level question remains?",
    evidence: [
      "The unmounted copy gives the checker a stable view, and clean means the checker reports no structural issue on that copy.",
      "File contents were a separate question. Comparing a restored file against a known-good file can establish whether its bytes match.",
    ],
  },
  "linux:packages": {
    landmark: "Find the installed version in the package database",
    starting: "The Debian package database reports tree 2.1.0-1 installed. Its repository currently offers the same version.",
    workedEvidence: [
      "The installed query reads the package record on the machine and displays 2.1.0-1.",
      "The matching repository version simply means the catalog offers that version too.",
    ],
    change: "Change the repository version to 2.2.0-1 without installing it.",
    prediction: "Which version will the installed query report, and where would you see the newer number?",
    evidence: [
      "The catalog now offers 2.2.0-1, so a repository listing can show it.",
      "No installation changes the local package record. The installed query therefore still reports 2.1.0-1.",
    ],
  },
  "linux:libraries": {
    landmark: "Compare the full shared-library name",
    starting: "A program requests libdemo.so.1, and the loader inventory lists that exact name at /usr/lib/libdemo.so.1.",
    workedEvidence: [
      "The requested name matches a cache entry, so the lookup can resolve it to a library path.",
      "That dependency can be loaded in this example.",
    ],
    change: "Replace that cache entry with only libdemo.so.2 and assume no other search directory has libdemo.so.1.",
    prediction: "Can the loader still resolve the requested dependency, and what happens to startup?",
    evidence: [
      "The requested name still ends in .1, while the available entry ends in .2.",
      "With no entry or other file for .1, dependency resolution fails and the program cannot start.",
    ],
  },
  "linux:server": {
    landmark: "Read boot policy and running state separately",
    starting: "The print service reports enabled for startup and inactive right now.",
    workedEvidence: [
      "Enabled describes its relationship to the boot target.",
      "Inactive describes the present service state, so the print service is currently idle from systemd’s perspective.",
    ],
    change: "Start the service successfully without changing its startup setting.",
    prediction: "What should the active-state and enabled-state checks report now?",
    evidence: [
      "Starting the service changes the current state from inactive to active.",
      "The startup link was left in place, so the enabled-state check still reports enabled.",
    ],
  },
  "linux:pipes": {
    landmark: "Follow the filtered output into the count",
    starting: "The source emits three lines: red, blue, red. The pipeline passes them through a red filter and then a line counter.",
    workedEvidence: [
      "The filter keeps both red lines and excludes blue.",
      "The second pipe passes those two lines to the counter, which prints 2.",
    ],
    change: "Change the filter to match blue.",
    prediction: "What reaches the line counter now, and what does it print?",
    evidence: [
      "Only the single blue line passes the modified filter.",
      "With one input line instead of two, the counter prints 1.",
    ],
  },
  "linux:processes": {
    landmark: "Distinguish waiting from a stopped job",
    starting: "The process table shows PID 41 as a sleep process in state S while a timer is pending.",
    workedEvidence: [
      "S means interruptible sleep, so the process is waiting for an event.",
      "The timer can wake the waiting process without a job-control resume.",
    ],
    change: "Change the reported state of PID 41 to T because the job was suspended.",
    prediction: "What must happen before the job can run again, and is the timer enough?",
    evidence: [
      "T identifies a stopped process in this case. The job is no longer eligible to run just because its timer expires.",
      "A resume action moves it out of the stopped state so it can continue.",
    ],
  },
  "linux:priority": {
    landmark: "Compare the NI values of regular tasks",
    starting: "Two CPU-bound tasks, render and export, compete on the same CPU with the same scheduling conditions and nice values 0 and 0.",
    workedEvidence: [
      "Both tasks have runnable work and equal scheduling weights from their nice values.",
      "Neither has a nice-based preference, so they compete on similar terms.",
    ],
    change: "Raise export’s nice value from 0 to 10.",
    prediction: "Which task generally gets the larger share under the same contention, and can export still run?",
    evidence: [
      "The higher nice value reduces export’s scheduling weight relative to render.",
      "Render generally gets more CPU time under contention, and export still receives turns.",
    ],
  },
  "linux:targets": {
    landmark: "Read the configured startup target",
    starting: "The default is multi-user.target, which provides a multi-user system and text login in this example.",
    workedEvidence: [
      "Startup policy directs systemd toward the multi-user group of services.",
      "The target describes the intended environment, so the configured goal does not add a graphical login.",
    ],
    change: "Change the default to graphical.target without restarting the system.",
    prediction: "What does the next startup aim to include, and what does the new setting tell you about the current screen?",
    evidence: [
      "The new goal adds graphical login services to the multi-user base for future startup.",
      "Changing the default updates policy. Checking the running display service is still needed to know what is happening now.",
    ],
  },
  "linux:recovery": {
    landmark: "Read a failed unit alongside the boot evidence",
    starting: "The machine reaches a login prompt, but archive.service appears in the boot’s failed-unit list.",
    workedEvidence: [
      "Reaching the prompt shows that startup progressed far enough to allow login.",
      "The failed list isolates archive.service as a unit that needs investigation.",
    ],
    change: "Add this boot’s archive.service log message, `/data is not mounted`.",
    prediction: "What should you inspect next, and what does the login prompt still establish?",
    evidence: [
      "The service log points to a missing data mount before the archive job could run.",
      "Checking the /data mount and the service’s dependency on it follows that evidence. The existing login still shows the machine reached a usable boot stage.",
    ],
  },
  "linux:shell": {
    landmark: "Export a variable before launching a child",
    starting: "A parent shell sets mode to quiet without exporting it. No inherited variable called mode exists. The parent then starts a new shell to print mode.",
    workedEvidence: [
      "Setting mode creates a variable within the parent.",
      "Because mode is absent from the exported environment, the child’s expansion is empty and prints a blank line.",
    ],
    change: "Export mode before launching the new child shell.",
    prediction: "What does the child print, and how did it receive the value?",
    evidence: [
      "The export adds mode with value quiet to the environment passed at launch.",
      "The child expands its copy of the variable and prints quiet.",
    ],
  },
  "linux:scripts": {
    landmark: "Follow the exit status through &&",
    starting: "The displayed script is `test -f note.txt && echo ready`. The path note.txt exists as a regular file.",
    workedEvidence: [
      "The file test succeeds and returns exit status 0.",
      "The shell runs the right-hand command after success, so ready prints.",
    ],
    change: "Make note.txt a directory instead of a regular file.",
    prediction: "Does the second command run, and what does the test return?",
    evidence: [
      "The path still exists, but the regular-file test fails and returns a nonzero status.",
      "The shell skips the right side of &&, so ready does not print.",
    ],
  },
  "linux:sql": {
    landmark: "Compare named rows and an aggregate result",
    starting: "The jobs table has three names: sync, backup and print. The shell sends `SELECT name FROM jobs ORDER BY name` to SQLite.",
    workedEvidence: [
      "The query selects all three stored rows and sorts their names alphabetically.",
      "SQLite writes one row each for backup, print and sync, so the shell receives three lines.",
    ],
    change: "Replace the query with `SELECT COUNT(*) FROM jobs`.",
    prediction: "How many lines come back, and what does the result represent?",
    evidence: [
      "COUNT combines the three input rows into one aggregate row.",
      "SQLite writes a single line containing 3, the number of rows counted.",
    ],
  },
  "linux:desktop": {
    landmark: "Separate display manager from session type",
    starting: "The display manager is active and the user’s session reports `XDG_SESSION_TYPE=x11`.",
    workedEvidence: [
      "The active display manager provides evidence about the graphical sign-in service.",
      "The session value identifies X11 as the type of desktop session the user is in.",
    ],
    change: "Change the reported session type to wayland while the display manager stays active.",
    prediction: "What kind of session is now reported, and what does the active status still describe?",
    evidence: [
      "The changed value belongs to the user’s session, so it identifies that session as Wayland.",
      "The manager’s active state still describes the graphical sign-in service, independently of which session type was launched.",
    ],
  },
  "linux:signals": {
    landmark: "Match a worker’s PPID to a process PID",
    starting: "The process list shows runner at PID 70 and worker at PID 71 with PPID 70. Another process, monitor, has PID 72.",
    workedEvidence: [
      "The worker row identifies the worker itself as 71 and its current parent as 70.",
      "Finding 70 in the PID column identifies runner as the worker’s parent.",
    ],
    change: "In a later process snapshot, worker still has PID 71 but its PPID is 72.",
    prediction: "What parent relationship does the later snapshot show?",
    evidence: [
      "The second snapshot uses the same worker PID but now names 72 as parent.",
      "Matching PID 72 to monitor places worker below monitor in the current process tree.",
    ],
  },
  "linux:load": {
    landmark: "Compare runnable tasks and I/O wait",
    starting: "The final vmstat interval shows 4 runnable tasks, 0 blocked tasks, 93% user CPU time and 0% I/O wait.",
    workedEvidence: [
      "The runnable queue shows work ready to execute, and the high user time shows the CPU is doing application work.",
      "With no blocked tasks or I/O wait in this interval, the sample points toward CPU demand.",
    ],
    change: "Read a second interval with 0 runnable, 4 blocked, 5% user time and 72% I/O wait.",
    prediction: "Where would you look first for the source of waiting?",
    evidence: [
      "The four blocked tasks and high I/O wait show a shift away from CPU computation toward waiting for I/O.",
      "Storage and other I/O latency are reasonable next checks. The counters alone cannot identify the exact device or fault.",
    ],
  },
  "linux:accounts": {
    landmark: "Compare account membership with a session’s groups",
    starting: "The account lookup for Lee includes staff. Lee’s existing shell began before the change and lists only Lee’s original group.",
    workedEvidence: [
      "The account lookup reads the updated group membership record.",
      "The running shell still carries the group list it received at login, so that shell does not yet have staff membership.",
    ],
    change: "Start a fresh login session for Lee after the update.",
    prediction: "What should the new session’s own group check show?",
    evidence: [
      "A fresh login normally loads supplementary groups from the current account records.",
      "Since those records now include staff, the new session should list staff along with Lee’s original group.",
    ],
  },
  "linux:cron": {
    landmark: "Match the minute and hour fields",
    starting: "The task uses `15 8 * * *`, and the scheduler evaluates the times in its own time zone.",
    workedEvidence: [
      "The minute field matches minute 15 only and the hour field matches 8 only.",
      "The remaining fields allow every day, so it runs at 08:15 each day.",
    ],
    change: "Change the schedule to `*/15 8 * * *`.",
    prediction: "At which clock times does the task now run each day?",
    evidence: [
      "The minute step matches 00, 15, 30 and 45. The hour is still restricted to 8.",
      "It therefore runs at 08:00, 08:15, 08:30 and 08:45 daily.",
    ],
  },
  "linux:time": {
    landmark: "Convert with the displayed time-zone offset",
    starting: "On a winter date, the lesson’s Chicago clock is on CST, six hours behind UTC. An event is at 18:00 UTC on December 14.",
    workedEvidence: [
      "Applying UTC−6 gives 18:00 − 6 hours = 12:00.",
      "The result stays on December 14 and describes the same event in local time.",
    ],
    change: "Move the event to 03:00 UTC on December 14.",
    prediction: "What local time and date does the Chicago display show?",
    evidence: [
      "Subtracting six hours from 03:00 crosses midnight into the previous day.",
      "The event displays at 21:00 CST on December 13.",
    ],
  },
  "linux:logs": {
    landmark: "Keep the boot filter and narrow to one unit",
    starting: "The current boot journal contains 08:00 clock synced, 08:01 print ready and 08:02 archive failed. A view includes all three units.",
    workedEvidence: [
      "The current-boot filter includes events for all units in the same boot.",
      "That context shows clock and print events preceding the archive failure.",
    ],
    change: "Add a filter for archive.service while keeping the current-boot selection.",
    prediction: "Which of the three listed events does the new view show?",
    evidence: [
      "The unit filter keeps only records attributed to archive.service within this boot.",
      "The clock and print records drop from the view, leaving the 08:02 archive failure.",
    ],
  },
  "linux:archives": {
    landmark: "Check included names with the archive listing",
    starting: "The archive listing shows notes/a.txt and notes/b.txt. The compressed size is 2048 bytes.",
    workedEvidence: [
      "The entries establish that the two intended paths are present.",
      "The compressed byte count describes storage cost and supplies no information about which individual paths contributed to it.",
    ],
    change: "Keep the compressed size at 2048 bytes but change the listing from notes/b.txt to notes/c.txt.",
    prediction: "Does the archive still contain both intended paths, and which output tells you?",
    evidence: [
      "The listing now shows a.txt and c.txt. It has no b.txt entry.",
      "The unchanged size cannot establish file membership, so the path listing identifies the missing intended file.",
    ],
  },
  "linux:restore": {
    landmark: "Compare restored bytes after checking names",
    starting: "The restored directory lists a.txt and b.txt. A comparison finds that a.txt matches the original but b.txt differs.",
    workedEvidence: [
      "The names pass the listing check, so both expected paths are present.",
      "The mismatch for b.txt shows its restored contents have not yet been verified against the original.",
    ],
    change: "Replace restored b.txt with a verified copy and rerun the content comparison.",
    prediction: "What result would establish that both restored files match their originals?",
    evidence: [
      "The replacement addresses the only reported mismatch, and the comparison reads both files in the restored directory.",
      "With no differences reported and a successful comparison status, the bytes in both files match the originals.",
    ],
  },
  "linux:maintenance": {
    landmark: "Distinguish installed, candidate and running versions",
    starting: "The package manager displays Installed 1.0 and Candidate 1.1. A running service started before any update.",
    workedEvidence: [
      "The candidate comes from the repository, while the installed field shows the local package state.",
      "Those readings show that 1.1 is offered and 1.0 remains installed.",
    ],
    change: "Install version 1.1 successfully and keep the existing service process running.",
    prediction: "What version is recorded as installed, and what should you check to identify the version in use?",
    evidence: [
      "The package update changes the installed record to 1.1.",
      "The running process may still use the program it loaded earlier, so a process or application version check is needed to identify what is in use.",
    ],
  },
  "linux:address": {
    landmark: "Read the IPv4 entry separately from the link",
    starting: "The interface listing shows eth0 UP with its link-layer address, but the IPv4 address listing contains no address for eth0.",
    workedEvidence: [
      "The link flag shows the interface is up. The link-layer address identifies that interface on its link.",
      "The separate IPv4 listing supplies no assigned IPv4 address for it.",
    ],
    change: "Add the address `192.0.2.8/24` to the interface’s IPv4 listing.",
    prediction: "Which local subnet is now associated with eth0, and what would still establish a route to another network?",
    evidence: [
      "The /24 prefix identifies the first 24 bits as the network portion, giving 192.0.2.0/24.",
      "That confirms a configured IPv4 address. A route lookup is still needed to identify a path to a remote network.",
    ],
  },
  "linux:routing": {
    landmark: "Identify the first hop for a destination",
    starting: "The connected subnet is 192.0.2.0/24 through eth0. The default route uses 192.0.2.1. The requested destination is 192.0.2.12.",
    workedEvidence: [
      "The destination matches the connected /24 route.",
      "The route selects eth0 directly, so the first hop is the destination itself.",
    ],
    change: "Look up destination 198.51.100.8 and assume no more specific route for it.",
    prediction: "Which address is the first hop, and which interface carries the packet?",
    evidence: [
      "The new destination falls outside 192.0.2.0/24, so it uses the default route.",
      "That route sends the packet through eth0 to gateway 192.0.2.1 first.",
    ],
  },
  "linux:dns": {
    landmark: "Separate the address lookup from the application response",
    starting: "The configured name sources return 192.0.2.20 for docs.example, and the sample browser can load the page.",
    workedEvidence: [
      "The resolver supplies an address for the name.",
      "The browser then reaches the separate web service at that address and gets the page.",
    ],
    change: "Stop the web service while keeping the name record unchanged.",
    prediction: "What does the name lookup return, and does it prove the page can load?",
    evidence: [
      "The unchanged name record still resolves to 192.0.2.20.",
      "The web service is no longer available to handle the browser request, so the lookup can succeed while the page fails to load.",
    ],
  },
  "linux:services": {
    landmark: "Check machine state, service state and visitor response",
    starting: "The KVM virtual machine is running, and web.service reports inactive. That service is the only one serving the site.",
    workedEvidence: [
      "The machine state establishes that the virtual host itself is up.",
      "The inactive service cannot handle the visitor’s request, so the site can still be unavailable.",
    ],
    change: "Start web.service successfully so its state becomes active.",
    prediction: "What has been verified now, and which check confirms that a visitor can see the site?",
    evidence: [
      "The active reading confirms that systemd now sees the application service running.",
      "Testing the public page verifies the request path and response from the visitor’s perspective.",
    ],
  },
  "linux:mail": {
    landmark: "Track the last confirmed delivery step",
    starting: "The mail queue shows message A17 deferred after a temporary delivery delay.",
    workedEvidence: [
      "A17 in the queue shows that the local transfer agent accepted the message for processing.",
      "Deferred means the attempt did not complete locally and awaits retry.",
    ],
    change: "Suppose A17 leaves the queue and its delivery log records acceptance by the next mail server.",
    prediction: "How far can you confirm A17 traveled, and what still needs confirmation?",
    evidence: [
      "The acceptance record confirms that A17 reached the next mail server and explains why it left the local queue.",
      "The next system can still process the message, so final mailbox delivery requires separate evidence.",
    ],
  },
  "linux:printing": {
    landmark: "Check the queued job and printer state",
    starting: "The CUPS queue lists desk-21 for printer desk, and the printer reports disabled.",
    workedEvidence: [
      "Listing desk-21 confirms CUPS holds the job for desk.",
      "The destination is paused, so the queued job waits for a printer that can process it.",
    ],
    change: "Enable desk while the same job is still queued.",
    prediction: "What can happen to desk-21 now, and how would you confirm completion?",
    evidence: [
      "Enabling the destination allows CUPS to process the existing queued job.",
      "The status change enables printing. The completed job record or printed page confirms the actual outcome.",
    ],
  },
  "linux:security": {
    landmark: "Give a read-only report the permissions it needs",
    starting: "A dedicated reporter account can traverse /data and read /data/results.txt. It has no write access, and the report only summarizes the file.",
    workedEvidence: [
      "Directory traversal lets the account resolve the file’s path.",
      "Read permission lets the program consume the file, which is enough to generate the summary.",
    ],
    change: "Revoke the account’s traversal rights on /data and keep its file read bit.",
    prediction: "Can the account still generate the summary from that path, and which permission blocks it?",
    evidence: [
      "The account still has a read bit on the file, but it cannot reach it through /data.",
      "Path lookup fails at the directory, so the program cannot open the file to make the summary.",
    ],
  },
  "linux:encryption": {
    landmark: "Compare the presented host fingerprint with the trusted record",
    starting: "The connection presents fingerprint A, and a trusted record independently identifies fingerprint A for the server.",
    workedEvidence: [
      "Comparing the two values confirms that the presented identity matches the trusted one.",
      "The encrypted connection can proceed with that verified peer.",
    ],
    change: "Have the same server name present fingerprint B while the trusted record still shows A.",
    prediction: "What does the mismatch tell you, and what evidence would resolve it before trusting B?",
    evidence: [
      "Fingerprint B fails comparison with the stored identity, so encryption alone cannot confirm that the peer is the expected host.",
      "An independent trusted administrator can confirm whether an expected key change produced B. That evidence is needed before accepting the new identity.",
    ],
  },
  "linux:performance": {
    landmark: "Compare available memory with the fixed total",
    starting: "The machine reports 8192 MiB total, 250 MiB free, 4800 MiB buff/cache and 4600 MiB available.",
    workedEvidence: [
      "Free memory counts the space currently unused. Some occupied cache can be reclaimed.",
      "The 4600 MiB available estimate indicates substantial headroom despite the low free number.",
    ],
    change: "Keep the total at 8192 MiB but change the readings to 120 MiB free, 180 MiB buff/cache and 160 MiB available.",
    prediction: "What does the new available estimate suggest, and which evidence could show sustained pressure?",
    evidence: [
      "Available memory has dropped to a small fraction of the same total, suggesting little headroom for new work.",
      "A series of low available readings combined with paging activity would help confirm sustained pressure.",
    ],
  },
  "linux:handoff": {
    landmark: "Verify the report after restarting the service",
    starting: "The original issue was a missing report. After a restart, report.service is active and report.txt exists at 0 bytes.",
    workedEvidence: [
      "The active state shows the process is up and the file listing shows it created an output path.",
      "The zero-byte file has no report contents, so the intended result is still missing.",
    ],
    change: "On the next run, report.txt shows 240 bytes and contains all expected summary lines.",
    prediction: "What can you now record as verified for this run?",
    evidence: [
      "The changed size shows the file has data, and the content check finds the expected summary lines.",
      "The original output now exists and contains the required report, so the handoff can record a successful generation on this run.",
    ],
  },
  "web-development:request": {
    landmark: "Track the HTML and CSS requests separately",
    starting: "The browser simulation loads `https://example.org/hikes` with All files selected. The HTML contains a heading and a stylesheet reference.",
    workedEvidence: [
      "GET /hikes returns 200, so the browser builds the element tree and discovers the stylesheet.",
      "GET /style.css returns 200. The browser applies its rules and paints the styled page.",
    ],
    change: "Switch the simulation to Missing CSS.",
    prediction: "Which request fails, and what does the browser still display?",
    evidence: [
      "The document request still returns 200 and supplies the Trails heading and the Ridge, Lake and Pine text.",
      "The separate stylesheet request returns 404, so the browser paints that content using default styling.",
    ],
  },
  "web-development:document": {
    landmark: "Edit the title in the live preview",
    starting: "The HTML has a title of Field notes, an h1 of A walk at sunrise and the paragraph The path follows the ridge.",
    workedEvidence: [
      "The title in the head supplies the tab label Field notes.",
      "The body supplies the visible heading and paragraph in source order.",
    ],
    change: "Change the title to Trail journal.",
    prediction: "Which words change in the tab, and what remains visible in the body?",
    evidence: [
      "The title edit changes the document metadata, so the tab now reads Trail journal.",
      "The unchanged body nodes still display A walk at sunrise and The path follows the ridge.",
    ],
  },
  "web-development:html": {
    landmark: "Section heading in the accessibility tree",
    starting: "The semantic example has an h1 named Guides and an h2 named Walks inside main, followed by a list with Ridge and Lake.",
    workedEvidence: [
      "The browser exposes main as a landmark and both headings with their levels.",
      "Heading navigation presents Walks as a level-2 heading below Guides, and the list exposes two items.",
    ],
    change: "Change the Walks section heading from h2 to h4.",
    prediction: "What outline does heading navigation expose, and what happens to the list?",
    evidence: [
      "The browser still exposes Walks as a heading, but its level is now 4 after Guides at level 1.",
      "The unchanged list markup still exposes two items under main.",
    ],
  },
  "web-development:paths": {
    landmark: "Follow ../ from the document’s folder",
    starting: "The page is `/guide/pages/walks.html`, the image is `/guide/images/peak.svg`, and the source uses `../images/peak.svg`.",
    workedEvidence: [
      "The browser starts at /guide/pages/. The `../` moves it up to /guide/.",
      "Appending images/peak.svg produces /guide/images/peak.svg, matching the file.",
    ],
    change: "Change the source to `/images/peak.svg`.",
    prediction: "Which path gets requested, and is the picture available there?",
    evidence: [
      "The leading slash starts resolution at the host root, so the request goes to /images/peak.svg.",
      "The available file is still under /guide/images/, so the new URL returns 404.",
    ],
  },
  "web-development:box-model": {
    landmark: "Compare the edge of the border with 160px",
    starting: "The sample has width 144px, padding 16px per side, border 4px per side, margin 12px per side, and content-box sizing.",
    workedEvidence: [
      "Content-box gives the content all 144px. Padding and border add 2 × (16 + 4) = 40px.",
      "The border box spans 184px and exceeds 160px. Both margins bring the total to 208px.",
    ],
    change: "Switch box-sizing to border-box.",
    prediction: "How much room does the content have, and does the border fit inside 160px?",
    evidence: [
      "Border-box includes the 40px of padding and border inside 144px, leaving 104px for content.",
      "The outside of the border measures 144px and fits. Including the margins still reserves 168px.",
    ],
  },
  "web-development:cascade": {
    landmark: "Use source order to break a class tie",
    starting: "The paragraph matches ordinary project CSS rules for `p` at 20px, `.intro` at 26px and `.lead` at 32px, in that order in the same layer.",
    workedEvidence: [
      "The two class selectors outrank the element selector for font size.",
      "The class selectors tie in specificity, so the later .lead rule makes the text 32px.",
    ],
    change: "Put .lead before .intro.",
    prediction: "Which rule applies, and how large is the displayed text?",
    evidence: [
      "Both class selectors still match and tie in specificity.",
      ".intro now comes later, so its declaration applies and the text becomes 26px.",
    ],
  },
  "web-development:responsive": {
    landmark: "Watch item five on the last row",
    starting: "A 900px viewport shows five tiles in Grid with media queries enabled and the three-column breakpoint at 800px.",
    workedEvidence: [
      "The 800px rule sets three columns, so tiles 1–3 fill the first row.",
      "Tiles 4 and 5 occupy the first two tracks on the second row, leaving the third track empty.",
    ],
    change: "Switch Layout from Grid to Flexbox at the same viewport width.",
    prediction: "Where does tile five land, and how do the tiles on its row change in width?",
    evidence: [
      "The breakpoint still supplies a three-per-row basis, so tile five stays on the second row with tile four.",
      "Flex items on that row grow into the remaining space, so two tiles span the row.",
    ],
  },
  "web-development:accessibility": {
    landmark: "Compare the unrounded contrast ratio",
    starting: "The text is normal size on white. Its gray RGB channels are 118, and the image has a descriptive alternative.",
    workedEvidence: [
      "The lab converts gray 118 to relative luminance and gets a ratio just above 4.5 to 1.",
      "That passes the normal-text check. The image description conveys the snowy peak and sun.",
    ],
    change: "Raise the gray value from 118 to 119.",
    prediction: "What happens to the contrast result and the text alternative?",
    evidence: [
      "Gray 119 is lighter, so its luminance is closer to white and the ratio drops below 4.5 to 1.",
      "The contrast check fails. The color slider leaves the image description unchanged.",
    ],
  },
  "web-development:keyboard": {
    landmark: "Trace focus and the expanded state",
    starting: "Focus is in Search. The next controls are the native Details button and Save. Details starts collapsed.",
    workedEvidence: [
      "Tab moves focus to the next focusable control, Details.",
      "Space activates it, reveals the details and changes its expanded state to true.",
    ],
    change: "Switch Details to a plain span and repeat from Search.",
    prediction: "Where does Tab go, and what happens to the details panel when Space is pressed there?",
    evidence: [
      "The span has no built-in focus behavior, so Tab skips it and reaches Save.",
      "Space activates Save. Details stays collapsed because its control was never activated.",
    ],
  },
  "web-development:gestalt": {
    landmark: "Compare the gap within and between pairs",
    starting: "The directory shows Ridge walk, 2 miles, Lake loop, 5 miles. The gaps within and between the pairs are all 13px.",
    workedEvidence: [
      "The 2-mile line is equally spaced from the Ridge walk label above and Lake loop label below.",
      "Equal proximity gives readers no spacing cue for which title owns that distance.",
    ],
    change: "Switch Proximity to Group pairs, keeping the text and typography.",
    prediction: "Which label does 2 miles now sit closer to, and what cues the grouping?",
    evidence: [
      "The gap from Ridge walk to 2 miles becomes 2px, while the next walk starts 30px below that value.",
      "The small gap groups 2 miles with Ridge walk and the large gap separates the next entry.",
    ],
  },
  "web-development:encoding": {
    landmark: "Compare endpoints on a shared scale",
    starting: "Lake is 75 minutes and Pine is 80 minutes on a 0–100 scale. The lab shows lengths with the numbers hidden.",
    workedEvidence: [
      "Both bars start at zero. Their ends are at 75% and 80% of their tracks.",
      "The longer Pine bar makes the five-minute difference visible at the endpoints.",
    ],
    change: "Change the encoding from Length to Shade and keep the values hidden.",
    prediction: "Which property now shows the difference, and which walk takes longer?",
    evidence: [
      "Both bars fill their tracks. Lake uses 75% opacity and Pine 80%, so the ends align.",
      "Pine still takes five minutes longer, and the small shade difference now carries that information.",
    ],
  },
  "web-development:trace": {
    landmark: "Tally the pass at the cutoff",
    starting: "The array is [2, 4, 7], the counter starts at 0, and each iteration tests `n >= 4`.",
    workedEvidence: [
      "The test skips 2, so the counter remains 0. Four meets the boundary and raises it to 1.",
      "Seven also passes and raises the final count to 2.",
    ],
    change: "Change the comparison to `n > 4`.",
    prediction: "Which iteration changes, and what count returns?",
    evidence: [
      "Two still fails, but 4 now fails because it equals the cutoff. The count is still 0 after those passes.",
      "Seven contributes the only increment, so the function returns 1.",
    ],
  },
  "web-development:dom": {
    landmark: "Match a list child to a visible entry",
    starting: "The list starts with one li for Lake, and the input contains Ridge. The learner activates Add Item.",
    workedEvidence: [
      "The handler trims the input and checks that the text is present and the list has room.",
      "A new li with Ridge as text appears beneath the ul, so the preview shows two items.",
    ],
    change: "Set the input to three spaces before trying Add Item.",
    prediction: "Can the learner add another child, and what remains in the list?",
    evidence: [
      "Trimming the spaces produces an empty string, so Add Item is disabled.",
      "No node is appended. The tree and page both still show just Lake.",
    ],
  },
  "web-development:forms": {
    landmark: "Follow the validation state from the field",
    starting: "The lab checks a required email field. The learner submits `reader@`.",
    workedEvidence: [
      "The field passes the required-value check, but the missing domain triggers a type mismatch.",
      "The lab marks the field invalid, focuses it and asks for a name, @ and a domain.",
    ],
    change: "Correct the address to `reader@example.org` and submit again.",
    prediction: "Which validation state and feedback does the form show?",
    evidence: [
      "The address is present and has the expected email syntax, so the validity check succeeds.",
      "The form displays Format accepted and clears the invalid state.",
    ],
  },
  "web-development:fetch": {
    landmark: "Inspect status before parsing JSON",
    starting: "The simulated GET /trails returns 200 with `{\"trails\":[\"Lake\",\"Ridge\"]}`. The page reads the first trail.",
    workedEvidence: [
      "The HTTP response passes the response.ok check, and its body parses into an object.",
      "The object contains a trails array. Reading index 0 supplies Lake to the page.",
    ],
    change: "Keep status 200 but change the body to `<html>Oops</html>`.",
    prediction: "Which stage stops the update, and does any trail name reach the page?",
    evidence: [
      "The 200 response passes the status check. Its HTML body cannot be parsed as JSON.",
      "The parse error stops the path before the app can inspect the trails array, so no trail name arrives.",
    ],
  },
  "web-development:review": {
    landmark: "Repeat the keyboard test after the edit",
    starting: "The preview has keyboard links Home and Help, with Map as a plain span between them. The note says Tab skips Map and suggests a link with an href.",
    workedEvidence: [
      "Starting on Home, Tab skips the span and lands on Help.",
      "That sequence reproduces the note and identifies Map as the missing stop.",
    ],
    change: "Change Map to `<a href=\"map.html\">Map</a>` and repeat from Home.",
    prediction: "Where do the next two Tab presses land, and does that resolve the reported defect?",
    evidence: [
      "The link with an href enters the normal Tab order, so the first Tab after Home reaches Map.",
      "The next Tab reaches Help. The retest includes the stop missing from the original sequence.",
    ],
  },
  "web-development:git": {
    landmark: "Watch when main’s link changes",
    starting: "Main links to old.pdf and the published file is named map.pdf. A branch commits a link to map.pdf and opens a pull request.",
    workedEvidence: [
      "The commit updates the branch, and the request exposes the edit. Main still points to old.pdf.",
      "The file spelling matches, so the simulation approves and merges the edit. Main then links to map.pdf.",
    ],
    change: "Propose Map.pdf instead, on the same case-sensitive host.",
    prediction: "What does the review decide, and which link remains on main?",
    evidence: [
      "Map.pdf differs in case from the available map.pdf, so the reviewer requests changes.",
      "The proposal remains unmerged, so main retains old.pdf.",
    ],
  },
  "web-development:publish": {
    landmark: "Resolve CSS from the published project path",
    starting: "The project serves /docs from main at `/guide/`. Its index.html and style.css are together. The link uses `href=\"style.css\"`.",
    workedEvidence: [
      "The project URL finds index.html in the source folder and returns 200.",
      "The link resolves to /guide/style.css, which loads and styles the page.",
    ],
    change: "Add a leading slash to make `href=\"/style.css\"`.",
    prediction: "Which stylesheet URL gets requested, and what does the project page look like?",
    evidence: [
      "The document still loads at /guide/, but the stylesheet request goes to /style.css at the host root.",
      "The published stylesheet is at /guide/style.css, so the page displays the HTML without the stylesheet.",
    ],
  },
  "apis:request": {
    landmark: "Method, final path segment and swatch",
    starting: "The palette stores 1 → blue and 2 → green. The picker sends `GET /colors/1`.",
    workedEvidence: [
      "GET requests a read and the final path segment selects ID 1.",
      "The server finds ID 1 and sends 200 with its blue record.",
      "The picker reads the record’s name and paints a blue swatch.",
    ],
    change: "Change the final path segment from 1 to 2.",
    prediction: "Which swatch does the picker paint, and what happens to the response status?",
    evidence: [
      "GET still requests a read, and the lookup now finds ID 2.",
      "The server still returns 200, this time with the green record, so the picker paints a green swatch.",
    ],
  },
  "apis:json": {
    landmark: "Zero-based positions in the colors array",
    starting: "A 200 response parses to `{\"colors\":[{\"id\":1,\"name\":\"blue\"},{\"id\":2,\"name\":\"green\"}]}`. The app reads the name at index 1.",
    workedEvidence: [
      "The name `colors` leads to a two-item array with positions 0 and 1.",
      "Position 1 selects the second object, whose name is green.",
    ],
    change: "Change the app’s array index from 1 to 2.",
    prediction: "Does the response status change, and what name can the app read at index 2?",
    evidence: [
      "The index is local to the app, so the request and its 200 response stay the same.",
      "The valid positions are still 0 and 1. Position 2 has no object, so there is no name to read.",
    ],
  },
  "apis:status": {
    landmark: "Validate the ID before looking it up",
    starting: "Only IDs 1 and 2 are stored. The API accepts positive whole numbers without leading zeros and receives `GET /colors/02`.",
    workedEvidence: [
      "The leading zero fails the ID format check.",
      "The server stops before looking up any record and returns 400.",
    ],
    change: "Replace the ID segment 02 with 9.",
    prediction: "Which status comes back, and which stage produces it?",
    evidence: [
      "The positive whole number 9 passes the format check.",
      "The lookup then finds no stored record for 9, so the server returns 404.",
    ],
  },
  "apis:pagination": {
    landmark: "Skip and take from the filtered matches",
    starting: "The API filters the numbers 1 through 10 to even numbers. Page size is 3, and the client asks for page 2.",
    workedEvidence: [
      "The filter retains 2, 4, 6, 8 and 10 in that order.",
      "The offset is (2 − 1) × 3 = 3, leaving 8 and 10 for this page.",
      "The response contains those two items and reports 5 total matches.",
    ],
    change: "Change the page from 2 to 3.",
    prediction: "What items and total count does page 3 return, and what is its status?",
    evidence: [
      "Filtering still produces five matches, but the new offset is (3 − 1) × 3 = 6.",
      "The page has no remaining matches. The response is 200 with an empty items list and total 5.",
    ],
  },
  "apis:methods": {
    landmark: "Reusing a retry key after a lost reply",
    starting: "The simulated API starts with two colors. Two plain POST requests carry the same red body, and the first reply is lost after the write.",
    workedEvidence: [
      "The first POST adds a red record with ID 3, even though its reply is lost.",
      "The second POST is a separate create and adds red with ID 4, leaving four records.",
    ],
    change: "Use the same supported retry key on both POST attempts.",
    prediction: "Which record does the retry return, and how many records exist at the end?",
    evidence: [
      "The first POST adds red with ID 3 and the server saves that result under the key.",
      "The retry matches the saved key and body, so it returns ID 3 again. Only one row was added, leaving three records.",
    ],
  },
  "data-science:clean": {
    landmark: "Usable values and exclusions",
    starting: "The original minute entries are 8, blank, 0, 4, ?, and 6. The lab averages usable measurements.",
    workedEvidence: [
      "The blank and question mark are excluded. The measured 0 stays, leaving four values.",
      "The sum is 18, so the mean is 18 ÷ 4 = 4.5 minutes.",
    ],
    change: "Replace the blank and the question mark with zeros.",
    prediction: "What happens to the number of usable measurements and to the mean?",
    evidence: [
      "Both replacement zeros now count as measurements, bringing the count to six.",
      "Their contributions add nothing to the sum of 18, so the mean becomes 18 ÷ 6 = 3 minutes.",
    ],
  },
  "data-science:summary": {
    landmark: "Mean and median markers",
    starting: "The five waits in minutes are 2, 3, 4, 5 and 6. The lab shows their mean and median.",
    workedEvidence: [
      "The sum is 20 across five waits, so the mean is 4.",
      "The third value in sorted order is 4, so the median is also 4.",
    ],
    change: "Replace the wait of 6 minutes with 46 minutes.",
    prediction: "Where do the mean and median markers move?",
    evidence: [
      "The new wait adds 40 to the sum, so the mean moves to 60 ÷ 5 = 12.",
      "The new wait is still last in sorted order. The third position still holds 4, so the median stays at 4.",
    ],
  },
  "data-science:filter": {
    landmark: "Filter at five minutes, then sort",
    starting: "The entered times are 9, 3, 12, 5, 4 and 8 minutes. The lab keeps times at least 5, then sorts ascending.",
    workedEvidence: [
      "The test keeps 9, 12, 5 and 8 in input order because each is at least 5.",
      "Numeric sorting places those four values in the order 5, 8, 9, 12.",
    ],
    change: "Replace the time of 5 with 4.",
    prediction: "Which times survive, and in what order does the lab show them after sorting?",
    evidence: [
      "The replacement 4 fails the at-least-5 test, leaving 9, 12 and 8.",
      "Sorting the three survivors from shortest to longest gives 8, 9, 12.",
    ],
  },
  "data-science:groups": {
    landmark: "Clean each label before counting",
    starting: "The observations are Blue, red, blue, green, Red and blue. The lab trims and lowercases each nonblank label.",
    workedEvidence: [
      "The cleaned sequence is blue, red, blue, green, red, blue.",
      "Tallying the six labels gives blue 3, red 2 and green 1, so there are three bars.",
    ],
    change: "Replace only the final blue with blues.",
    prediction: "What happens to the bar counts and the number of groups?",
    evidence: [
      "The new spelling becomes blues after cleaning and receives its own tally.",
      "Blue loses one occurrence, red and green retain theirs, and blues adds a fourth group. The counts are blue 2, red 2, green 1 and blues 1.",
    ],
  },
  "data-science:compare": {
    landmark: "Divide each success count by its own total",
    starting: "Group A has 4 successes in 8 tries. Group B has 6 successes in 15 tries.",
    workedEvidence: [
      "Dividing each count by its own total gives 4 ÷ 8 = 0.5 and 6 ÷ 15 = 0.4.",
      "The bars show 50% and 40%. Group A leads by 10 percentage points.",
    ],
    change: "Change B’s total from 15 to 12, keeping its six successes.",
    prediction: "What rates and percentage-point difference does the lab report now?",
    evidence: [
      "A still has 4 ÷ 8 = 50%. B now has 6 ÷ 12 = 50%.",
      "The two bars are equal, so A minus B is 0 percentage points.",
    ],
  },
  "programming-basics:introduction-computers-run-programs": {
    landmark: "Your Code → Hardware → Memory",
    starting: "An instruction adds 4 and 5 and stores the result in memory slot R.",
    workedEvidence: [
      "The processor reads 4 and 5 and computes their sum, 9.",
      "It writes 9 into R, where a later instruction can read it.",
    ],
    change: "Replace add with multiply. Keep both inputs.",
    prediction: "What value will the next instruction find in R?",
    evidence: [
      "The processor multiplies 4 by 5, giving 20.",
      "The write puts 20 into R instead of 9.",
    ],
  },
  "programming-basics:compilers-interpreters": {
    landmark: "Worked note on build and run",
    starting: "A compiler creates app on Monday. On Tuesday you run that generated file without reading the source again.",
    workedEvidence: [
      "The Monday step translates the source and saves the executable.",
      "Tuesday starts from the saved executable, so the source need not be translated again for that run.",
    ],
    change: "On Tuesday hand the original source to an interpreter instead of running app.",
    prediction: "What does Tuesday's run need as its input?",
    evidence: [
      "The interpreter takes the source as input at run time.",
      "There is no separate Monday executable to start on this path.",
    ],
  },
  "programming-basics:hardware": {
    landmark: "Worked note on the lost draft",
    starting: "Autosave is off. The disk has Draft A. You add one sentence in the editor, then power goes out before you save.",
    workedEvidence: [
      "The added sentence lives in the working copy in memory.",
      "Power loss removes that unsaved copy. Reopening from disk gives Draft A.",
    ],
    change: "Save the new sentence before the outage.",
    prediction: "Which version opens after the outage?",
    evidence: [
      "Saving writes the edited draft to persistent storage.",
      "Reopening reads that version from disk, including the new sentence.",
    ],
  },
  "programming-basics:memory": {
    landmark: "Worked note on bits and ASCII",
    starting: "The 8-bit pattern is 01000010. Its position weights from left to right are 128, 64, 32, 16, 8, 4, 2, 1. ASCII assigns codes 65–67 to A–C.",
    workedEvidence: [
      "The ones select 64 and 2. Their sum is 66.",
      "In the ASCII table 66 selects B.",
    ],
    change: "Turn on the rightmost bit, giving 01000011.",
    prediction: "What are the new number and corresponding character?",
    evidence: [
      "The new rightmost one adds a weight of 1 to 64 + 2.",
      "The sum is 67, so the ASCII lookup gives C.",
    ],
  },
  "programming-basics:big-o-notation": {
    landmark: "Worked note on scanning and halving",
    starting: "For 4 items compare a full scan with repeatedly halving the item count until only 1 remains.",
    workedEvidence: [
      "The scan visits each of the 4 items once.",
      "Halving takes 4 → 2 → 1, so this count is 2.",
    ],
    change: "Increase the input from 4 items to 8.",
    prediction: "How many scan visits and halving steps now?",
    evidence: [
      "A full scan still visits every item, so it takes 8 visits.",
      "Halving takes 8 → 4 → 2 → 1, for 3 steps.",
    ],
  },
  "programming-basics:stacks": {
    landmark: "Worked note on stack push and pop",
    starting: "Push A, then B, onto an empty stack. Pop once, then push C.",
    workedEvidence: [
      "B sits on top and is the item popped, exposing A.",
      "Pushing C places it above A. The stack from bottom to top is A, C.",
    ],
    change: "Push C before the pop rather than after it.",
    prediction: "What item does the pop remove, and what is the final stack?",
    evidence: [
      "C goes on top of B, so the pop removes C.",
      "The two earlier items remain in bottom-to-top order A, B.",
    ],
  },
  "programming-basics:queues": {
    landmark: "Worked note on serving a queue",
    starting: "A queue is A, B, C from front to back. Serve once, then add D at the back.",
    workedEvidence: [
      "Serving removes the front item A and moves B to the front.",
      "Adding D puts it after C, so the queue is B, C, D.",
    ],
    change: "Add D at the back before serving rather than afterward.",
    prediction: "Whom are you serving first, and what queue remains?",
    evidence: [
      "Adding D leaves A at the front and makes A, B, C, D.",
      "Serving removes A from that line and leaves B, C, D.",
    ],
  },
  "programming-basics:trees": {
    landmark: "Worked note on descending a search tree",
    starting: "The root is 10. Its left child is 5 and right child is 12. Node 5 has right child 7 and no left child. Search for 7.",
    workedEvidence: [
      "7 is less than 10, so go left to 5.",
      "7 is greater than 5, so go right to 7. Equality ends the search.",
    ],
    change: "Search for 4 in the same tree.",
    prediction: "Which nodes are visited, and is there a match?",
    evidence: [
      "4 is less than 10 and less than 5, so the search descends left twice.",
      "There is no left child of 5, so the path ends without a match.",
    ],
  },
  "programming-basics:algorithm-analysis": {
    landmark: "Worked note on two nested passes",
    starting: "The outer loop has three passes and the inner loop does three operations per pass.",
    workedEvidence: [
      "Each outer pass adds three operations to the count.",
      "The running totals are 3, 6, 9, so the nested work is 9 operations.",
    ],
    change: "Double the outer passes to six. Keep three inner operations per pass.",
    prediction: "How many operations does the new loop perform?",
    evidence: [
      "Each of the six outer passes still contributes three operations.",
      "The count is six groups of three, or 18 operations.",
    ],
  },
  "programming-basics:recursion-viz": {
    landmark: "Worked note on the waiting multiplier",
    starting: "Let f(1) = 1 and f(n) = n × f(n−1) for n > 1. Evaluate f(2).",
    workedEvidence: [
      "The f(2) call waits to multiply 2 by the return value of f(1).",
      "f(1) returns 1 directly and f(2) returns 2 × 1 = 2.",
    ],
    change: "Start at f(3) instead.",
    prediction: "Which products must wait, and what is returned?",
    evidence: [
      "f(3) waits with multiplier 3, then f(2) waits with multiplier 2.",
      "The base returns 1, f(2) returns 2, and f(3) returns 3 × 2 = 6.",
    ],
  },
  "programming-basics:searching": {
    landmark: "Worked note on narrowing after a comparison",
    starting: "Binary search checks the middle of the sorted list [2, 4, 6] for target 6.",
    workedEvidence: [
      "The middle is 4. Since 6 is greater, discard 2 and 4.",
      "Only 6 remains. Its equality with the target ends the search.",
    ],
    change: "Look for 2 in the same list.",
    prediction: "Which side survives the first comparison, and where does the search finish?",
    evidence: [
      "2 is less than the middle value 4, so discard 4 and 6.",
      "The next comparison checks the single remaining 2 and finds a match.",
    ],
  },
  "programming-basics:sorting": {
    landmark: "Worked note on one bubble-sort pass",
    starting: "Make one left-to-right bubble-sort pass over [7, 2, 4]. Swap adjacent values only when the left one is greater.",
    workedEvidence: [
      "7 exceeds 2, so the first swap gives [2, 7, 4].",
      "The next comparison swaps 7 and 4 and ends the pass at [2, 4, 7].",
    ],
    change: "Start with [7, 4, 2] instead.",
    prediction: "What list remains after exactly one pass?",
    evidence: [
      "Swapping 7 and 4 gives [4, 7, 2].",
      "Swapping 7 and 2 gives [4, 2, 7]. The pass ends with 4 still before 2.",
    ],
  },
  "programming-basics:membership-operators": {
    landmark: "Worked note on testing list membership",
    starting: "Check the expression 2 in [1, 2, 4].",
    workedEvidence: [
      "The first value, 1, does not match.",
      "The next value equals 2, so the membership test returns True.",
    ],
    change: "Test 3 in the same list.",
    prediction: "Does the test return True or False?",
    evidence: [
      "Neither 1 nor 2 matches 3, so continue to 4.",
      "4 differs too. The list is exhausted and membership returns False.",
    ],
  },
  "programming-basics:boolean-logic": {
    landmark: "Worked note on ticket and wristband",
    starting: "A visitor has a valid ticket and no wristband. Entry currently requires a valid ticket AND a wristband.",
    workedEvidence: [
      "The ticket check is true and the wristband check is false.",
      "AND requires two true checks, so entry is denied.",
    ],
    change: "Use OR in the entry rule. Leave the visitor's items as they are.",
    prediction: "Is entry allowed with the new operator?",
    evidence: [
      "The valid ticket gives one true condition.",
      "That is enough for OR, so the visitor may enter.",
    ],
  },
  "programming-basics:none-type": {
    landmark: "Worked note on a missing survey count",
    starting: "An unfinished survey stores count = None. The report displays Missing when count is None and otherwise displays the count.",
    workedEvidence: [
      "The identity check finds the special None value.",
      "The report takes the missing branch and displays Missing.",
    ],
    change: "Complete the survey and record count = 0.",
    prediction: "What will the report show for this survey?",
    evidence: [
      "The integer 0 is a stored count, so the is None check is false.",
      "The report takes the other branch and displays 0.",
    ],
  },
  "programming-basics:string-methods": {
    landmark: "Worked note on uppercase text",
    starting: "Set word = \"Tea\", then run word.upper() by itself. Finally print(word).",
    workedEvidence: [
      "The method produces the new string \"TEA\".",
      "There is no assignment, so word still refers to \"Tea\" and the print shows Tea.",
    ],
    change: "Replace the method call with word = word.upper().",
    prediction: "What prints after the new assignment?",
    evidence: [
      "upper() produces \"TEA\" from the current \"Tea\" value.",
      "The assignment makes word refer to that result, so the print shows TEA.",
    ],
  },
  "programming-basics:linked-lists": {
    landmark: "Worked note on inserting a linked node",
    starting: "Traversal begins at A, whose next link points to C. C ends the list. Set B.next to C, then set A.next to B.",
    workedEvidence: [
      "B now points to C, and the second assignment redirects A from C to B.",
      "Following links from A visits A, B, C in that order.",
    ],
    change: "Set B.next to C but skip the assignment to A.next.",
    prediction: "Which nodes are visited with one link missing?",
    evidence: [
      "A still points straight to C, so traversal steps from A to C.",
      "C ends the list. B points into the chain but is never reached from A.",
    ],
  },
  "programming-basics:searching-algorithms": {
    landmark: "Worked note on narrowing the search interval",
    starting: "A search tree has root 6, right child 11, and left child 9 under 11. Node 9 has no children. Search for 9.",
    workedEvidence: [
      "9 exceeds 6, then is less than 11, so the search goes right and then left.",
      "At 9 the value matches, so the search succeeds.",
    ],
    change: "Search for 10 instead.",
    prediction: "Which comparisons narrow the search, and does it succeed?",
    evidence: [
      "10 is above 6 and below 11, so the first two directions are still right and left.",
      "It's larger than 9, but there is no right child there. The search fails.",
    ],
  },
  "java:java-git": {
    landmark: "Leading zero in the label",
    starting: "The saved Java file declares `String label = \"07\"`, forms `\"Row \" + label`, and prints it.",
    workedEvidence: [
      "The string stores both characters, 0 and 7.",
      "Joining them to the prefix produces Row 07, which println displays.",
    ],
    change: "Save the declaration as `int label = 7` and rerun without staging or committing the edit.",
    prediction: "What prints, and which version is recorded in the last Git commit?",
    evidence: [
      "The integer stores 7, and concatenating that integer with the prefix produces Row 7.",
      "Saving and running use the edited file. The existing Git commit still records the earlier String declaration.",
    ],
  },
  "java:objects": {
    landmark: "Follow the references to a counter",
    starting: "The `Counter` class initializes `n` to 0. The code creates `a` with `new Counter()`, sets `b = a`, increments `b.n`, and prints `a.n`.",
    workedEvidence: [
      "Assignment gives both variables a reference to the same counter.",
      "The increment changes that counter’s field to 1, so reading it through `a` prints 1.",
    ],
    change: "Initialize `b` with a second `new Counter()` instead of `a`.",
    prediction: "What does `a.n` print, and what value ends up in `b.n`?",
    evidence: [
      "The second constructor creates an independent counter at zero.",
      "Incrementing the second object makes `b.n` equal 1. The first object stays at zero, so `a.n` prints 0.",
    ],
  },
  "java:validation": {
    landmark: "Parsing and the positive-number rule",
    starting: "The Java try block parses \"0\", throws `IllegalArgumentException` for values below 1, and has a `NumberFormatException` handler before the range-error handler.",
    workedEvidence: [
      "Parsing yields the integer 0. Then the below-1 check succeeds and throws the range error before the number prints.",
      "The range-error handler prints Use a positive number.",
    ],
    change: "Replace \"0\" with \"two\".",
    prediction: "Which check first fails, and which message appears?",
    evidence: [
      "`Integer.parseInt` cannot turn \"two\" into an integer and throws `NumberFormatException` before the range check.",
      "The first handler catches that exception and prints Use digits.",
    ],
  },
  "java:collections": {
    landmark: "List size versus set size",
    starting: "The list contains \"red\", \"blue\", \"red\". A HashSet is built from the list, and the program prints both sizes in that order.",
    workedEvidence: [
      "The list keeps all three positions, so its size is 3.",
      "HashSet keeps one entry for equal strings. The second red adds nothing, so the set size is 2.",
    ],
    change: "Change only the final \"red\" to \"Red\".",
    prediction: "What two sizes print after the replacement?",
    evidence: [
      "Replacing a string keeps the list at three positions.",
      "String equality treats red and Red as different. The set holds all three strings, so the program prints 3 and then 3.",
    ],
  },
  "java:inheritance": {
    landmark: "Find the method on the runtime object",
    starting: "`Shape.name()` returns \"shape\". `Circle` extends `Shape` and overrides the method to return \"circle\". The program calls `s.name()` where `Shape s = new Circle()`.",
    workedEvidence: [
      "The variable’s declared type exposes the name method, and the runtime object is a Circle.",
      "Java dispatches to the Circle override, so the call prints circle.",
    ],
    change: "Remove the override from Circle.",
    prediction: "Which implementation supplies the name when `s` still holds a Circle, and what prints?",
    evidence: [
      "The runtime object is still a Circle but it inherits the method from Shape.",
      "The inherited implementation returns \"shape\", so the program prints shape.",
    ],
  },
  "java:interfaces": {
    landmark: "Trace the order of two Rule calls",
    starting: "The Rule interface provides `apply(int n)`. `twice` doubles its input, and `plusOne` adds 1. The program calls `plusOne.apply(twice.apply(3))`.",
    workedEvidence: [
      "The inner call uses the doubling rule and returns 6.",
      "The outer call applies the addition rule to 6 and returns 7.",
    ],
    change: "Swap the call order to `twice.apply(plusOne.apply(3))`.",
    prediction: "What does the inner rule return now, and what is the final value?",
    evidence: [
      "The inner addition rule takes 3 and returns 4.",
      "The outer doubling rule takes that 4 and returns 8.",
    ],
  },
  "java:files": {
    landmark: "Skip or stop at a blank line",
    starting: "The file contains Sam, a line of spaces, and Jo. The program strips each line, uses `continue` on an empty result, and prints each other result.",
    workedEvidence: [
      "Sam stays nonempty after stripping and prints. The line of spaces strips to an empty string.",
      "The loop skips only that pass and reaches Jo, so Sam and Jo both print.",
    ],
    change: "Replace `continue` with `break`.",
    prediction: "How far does the loop read through the list of lines, and which names print?",
    evidence: [
      "Sam prints before the loop reaches the blank line.",
      "Stripping the blank line gives an empty string and triggers `break`, which exits the loop before Jo’s turn. Only Sam prints.",
    ],
  },
  "java:debugging": {
    landmark: "Test the boundary for at least twelve",
    starting: "The rule says age 12 or older qualifies. The current method returns `age > 12`. Test ages 11, 12 and 13.",
    workedEvidence: [
      "With a strict greater-than test, 11 and 12 give false and 13 gives true.",
      "Age 12 equals the stated cutoff and should qualify, so that test exposes the bug.",
    ],
    change: "Change the method comparison to `age >= 12`.",
    prediction: "Which test result changes, and what does the method now return for all three ages?",
    evidence: [
      "With equality included, 12 crosses from false to true.",
      "Eleven remains below the cutoff and 13 remains above it, so the results are false, true and true.",
    ],
  },
  "java:sql": {
    landmark: "Filter rows before sorting",
    starting: "The scores are Jo 8, Al 6 and Bo 8. The query selects names where `points >= 8` and orders by points descending, then name ascending.",
    workedEvidence: [
      "The condition keeps Jo and Bo because both have 8 points.",
      "Their scores tie, so ascending name order places Bo before Jo.",
    ],
    change: "Change the condition to `points > 8`.",
    prediction: "Which rows reach the sort, and what names come back?",
    evidence: [
      "Both rows with 8 points now fail the strict comparison, and Al’s 6 still fails.",
      "The sort receives no rows, so the query returns an empty result.",
    ],
  },
  "java:persistence": {
    landmark: "Match the primary key before an update",
    starting: "The prefs table stores ID 1 with theme light. An insert tries to store theme dark for ID 1 and updates the theme on a key conflict. The final query selects ID 1.",
    workedEvidence: [
      "ID 1 already exists, so the insert takes the conflict branch and updates that row to dark.",
      "The final query finds ID 1 and returns dark.",
    ],
    change: "Change only the second insert’s ID from 1 to 2.",
    prediction: "Does the write update a row or add one, and what theme does the final query return?",
    evidence: [
      "ID 2 is unused, so the statement adds a dark row under ID 2 and skips the conflict branch.",
      "The final query still selects ID 1, whose theme remains light.",
    ],
  },
  "java:events": {
    landmark: "Counter lifetime across clicks",
    starting: "An `AtomicInteger(0)` lives outside a button listener. Each click increments it and updates the label to \"Clicks \" plus the new count.",
    workedEvidence: [
      "The first click increments the shared value from 0 to 1 and displays Clicks 1.",
      "The second click reuses the same counter, so it advances to 2 and displays Clicks 2.",
    ],
    change: "Move the counter’s declaration and initialization inside the listener.",
    prediction: "What do the first and second clicks display now?",
    evidence: [
      "Each event creates its own counter at 0 and increments that counter to 1.",
      "The second handler invocation starts fresh and displays Clicks 1 again, just like the first click.",
    ],
  },
  "java:accessibility": {
    landmark: "Link the visible label to its control",
    starting: "A Swing form creates a City label and a text field, then calls `label.setLabelFor(field)` and assigns the label a C mnemonic.",
    workedEvidence: [
      "Creating the label gives the form visible text. `setLabelFor(field)` identifies the control that text describes.",
      "The C mnemonic adds a keyboard shortcut for the label associated with the field.",
    ],
    change: "Remove only `label.setLabelFor(field)`.",
    prediction: "Which visible text remains, and what happens to the explicit label-to-field relationship?",
    evidence: [
      "Creating the City label still supplies the same visible text, and the mnemonic remains assigned.",
      "With the linking call gone, no explicit relationship in this example identifies the field as the C mnemonic’s focus target or the control described by City.",
    ],
  },
  "java:queues": {
    landmark: "Peek leaves the front item in place",
    starting: "An ArrayDeque queue receives A and then B. The code calls `peek()` once and `poll()` once.",
    workedEvidence: [
      "Peek returns A and leaves the queue as [A, B].",
      "Poll returns and removes A, leaving [B].",
    ],
    change: "Add two more poll calls after the original ones.",
    prediction: "What does each added call return, and which items remain afterward?",
    evidence: [
      "The first added poll returns and removes B, leaving the queue empty.",
      "The second added poll sees an empty ArrayDeque and returns null. The queue stays empty.",
    ],
  },
  "java:rates": {
    landmark: "Read the types in the division",
    starting: "Group A has 4 yes answers out of 8. A method takes both values as int and returns `100.0 * yes / total` as double.",
    workedEvidence: [
      "The expression first multiplies 100.0 by 4 to get a double value of 400.0.",
      "Division by 8 keeps double arithmetic, yielding 50.0 percent.",
    ],
    change: "Change the return expression to `yes / total * 100`.",
    prediction: "Which value does division produce now, and what percentage does the method return?",
    evidence: [
      "The first operation divides int 4 by int 8, so it discards the fraction and produces 0.",
      "Multiplication leaves 0, which widens to 0.0 when the method returns it.",
    ],
  },
  "java:integration": {
    landmark: "Trace trimming, parsing, conversion and display",
    starting: "Input text is \" 2 \". The code strips it, parses an int, multiplies by 60 using `Math.multiplyExact`, then appends \" s\".",
    workedEvidence: [
      "Stripping removes the spaces, and parsing the remaining \"2\" gives integer 2.",
      "Multiplying gives 120, which formats as the string \"120 s\".",
    ],
    change: "Change the input to \" 2.5 \".",
    prediction: "Which operation stops the sequence, and is a seconds label produced?",
    evidence: [
      "Stripping succeeds and leaves \"2.5\", including the decimal point.",
      "Integer parsing throws `NumberFormatException`, so the multiplication and display assignment never run.",
    ],
  },
  "java:release": {
    landmark: "Exercise both clamp boundaries",
    starting: "The clamp computes `Math.max(0, Math.min(x, 10))`. The test inputs are −1, 6 and 12.",
    workedEvidence: [
      "The inner minimum leaves −1 and 6 alone and caps 12 at 10.",
      "The outer maximum raises −1 to 0, leaving outputs 0, 6 and 10.",
    ],
    change: "Remove the outer maximum and return only `Math.min(x, 10)`.",
    prediction: "Which test detects the missing lower bound, and what does it return now?",
    evidence: [
      "With only the upper cap, −1 stays −1 because it is below 10.",
      "The other inputs still give 6 and 10, so the below-bound test alone detects the changed behavior.",
    ],
  },
  "python:first-python-program": {
    landmark: "Your First Python Program trace",
    starting: "Run first_program.py directly. main() sets color to \"Indigo\" and calls print(\"Color:\", color). The guard calls main() only if __name__ == \"__main__\".",
    workedEvidence: [
      "A direct run sets __name__ to \"__main__\", so the guard calls main().",
      "main() stores \"Indigo\" and print writes Color: Indigo.",
    ],
    change: "Import first_program instead of running it directly.",
    prediction: "What reaches the terminal when the module is imported?",
    evidence: [
      "Import sets __name__ to \"first_program\", so the guard is false.",
      "main() is defined but not called. No line is printed.",
    ],
  },
  "python:turtle-intro": {
    landmark: "Worked note on the turtle's path",
    starting: "At (0, 0) facing north, move forward 10, turn left 90°, then move forward 5. The pen is down.",
    workedEvidence: [
      "The first move reaches (0, 10) and draws a northbound segment.",
      "The turn points west, and the second move draws to (−5, 10).",
    ],
    change: "Turn right 90° instead of left.",
    prediction: "Where does the second segment end?",
    evidence: [
      "The northbound move still ends at (0, 10).",
      "The right turn points east, so the second segment ends at (5, 10).",
    ],
  },
  "python:turtle-moving": {
    landmark: "Worked note on moving and turning",
    starting: "A turtle at (0, 0) faces east. It moves forward 6, turns left 90°, then moves forward 2.",
    workedEvidence: [
      "The first move changes x to 6. The turn changes only the heading, now north.",
      "The final move increases y by 2 and ends at (6, 2).",
    ],
    change: "Use backward 2 for the final command.",
    prediction: "What position does the turtle reach after the last command?",
    evidence: [
      "The turn still points the turtle north at (6, 0).",
      "Backward moves south without turning. It ends at (6, −2).",
    ],
  },
  "python:turtle-pen": {
    landmark: "Worked note on lifting the pen",
    starting: "Start with the pen down, move 20 units, call penup(), then move 10 units.",
    workedEvidence: [
      "The first move draws a 20-unit line.",
      "The remaining 10 units add distance but no ink. Travel totals 30 and ink covers 20.",
    ],
    change: "Move penup() before the first movement.",
    prediction: "How far does it travel and how much ink does it draw?",
    evidence: [
      "Both moves now take place with the pen up.",
      "The turtle travels 20 + 10 = 30 units and draws none.",
    ],
  },
  "python:turtle-shapes": {
    landmark: "Worked note on looping around a hexagon",
    starting: "Repeat forward 20 and left 60° six times with the pen down.",
    workedEvidence: [
      "Each repetition draws one side and turns to the next heading.",
      "Six equal moves draw a hexagon. Six turns total 360°, restoring the original heading.",
    ],
    change: "Repeat the same commands five times.",
    prediction: "How many sides are drawn and does the path close?",
    evidence: [
      "Five iterations draw only five sides of the hexagon.",
      "The 300° total turn and missing last side leave the turtle one side away from the start.",
    ],
  },
  "python:variables": {
    landmark: "Worked note on reassigning n",
    starting: "Python runs n = 6, then n = n + 3, then print(n).",
    workedEvidence: [
      "The expression reads the old value 6 and adds 3 to compute 9.",
      "Assignment binds n to 9, so print shows 9.",
    ],
    change: "Use n = n - 3 for the update.",
    prediction: "What value prints after the changed update?",
    evidence: [
      "The expression reads the old 6 and subtracts 3 to get 3.",
      "The assignment binds n to that result, so print shows 3.",
    ],
  },
  "python:numeric-expressions": {
    landmark: "Worked note on order of operations",
    starting: "Evaluate 1 + 2 * 5.",
    workedEvidence: [
      "Multiplication groups 2 and 5 first and produces 10.",
      "Addition adds 1 to 10, giving 11.",
    ],
    change: "Use (1 + 2) * 5.",
    prediction: "Which part runs first, and what is the result?",
    evidence: [
      "Parentheses make 1 + 2 produce 3 first.",
      "Multiplication uses that result and gives 3 × 5 = 15.",
    ],
  },
  "python:user input": {
    landmark: "Worked note on input as text",
    starting: "input() receives the character 6 as raw. Then print(raw + \"1\") runs.",
    workedEvidence: [
      "raw is the string \"6\", so both operands of + are strings.",
      "The operation joins them and print displays 61.",
    ],
    change: "Use print(int(raw) + 1) with the same typed input.",
    prediction: "What does the terminal show after conversion?",
    evidence: [
      "int(raw) produces integer 6, so both operands are numbers.",
      "Addition gives 7 and print displays 7.",
    ],
  },
  "python:string manipulation": {
    landmark: "Worked note on strip and replace",
    starting: "Let text be \" a b \". Print text.strip().",
    workedEvidence: [
      "strip() removes the spaces before a and after b.",
      "The internal space remains, so the printed text is \"a b\".",
    ],
    change: "Call text.replace(\" \", \".\") instead.",
    prediction: "Where do the dots appear in the output?",
    evidence: [
      "replace changes every space to a dot, including the one between a and b.",
      "The output is \".a.b.\".",
    ],
  },
  "python:ifelse": {
    landmark: "Worked note on the included boundary",
    starting: "Use \"yes\" if n >= 4 else \"no\" with n set to 3.",
    workedEvidence: [
      "3 fails the test because it is below 4.",
      "Python selects the value after else, which is \"no\".",
    ],
    change: "Set n to 4.",
    prediction: "Which string is selected at the boundary?",
    evidence: [
      "4 meets the >= comparison by equality.",
      "Python selects the value before if, which is \"yes\".",
    ],
  },
  "python:logicalandor": {
    landmark: "Worked note on short-circuiting",
    starting: "Evaluate False and check(). If called, check() prints Checked and returns True.",
    workedEvidence: [
      "A first operand of False decides the result of and.",
      "Python skips the call. The result is False and nothing prints.",
    ],
    change: "Replace and with or.",
    prediction: "What prints and what does the expression return?",
    evidence: [
      "With or, a first operand of False leaves the result undecided, so Python calls check().",
      "The call prints Checked and gives True as the expression result.",
    ],
  },
  "python:forloops": {
    landmark: "Worked note on range(4)",
    starting: "For i in range(4), run print(i) once per pass.",
    workedEvidence: [
      "The range yields 0, 1, 2, and 3 in order.",
      "Each produces one line. The stop value 4 is excluded.",
    ],
    change: "Use range(1, 4).",
    prediction: "Which value prints first and which prints last?",
    evidence: [
      "The range starts at 1 and continues through 2 and 3.",
      "Three lines print, beginning with 1 and ending with 3.",
    ],
  },
  "python:whileloops": {
    landmark: "Worked note on a while-loop boundary",
    starting: "Set i to 1. While i < 3, print i and add 1 to it.",
    workedEvidence: [
      "The tests on 1 and 2 are true, so each prints before its increment.",
      "The next test sees 3 and fails, leaving two printed lines.",
    ],
    change: "Replace i < 3 with i <= 3.",
    prediction: "What prints before the loop stops?",
    evidence: [
      "The new test still permits 1 and 2 and now permits 3.",
      "After printing 3 the increment gives 4, which fails. The printed values are 1, 2, 3.",
    ],
  },
  "python:nested-loops": {
    landmark: "Nested Loops trace",
    starting: "Set rows and columns to 2. Visit rows 1 through rows. For each row, restart the column at 1 and run through columns. Print one pair per pass.",
    workedEvidence: [
      "Row 1 prints (1, 1) and (1, 2).",
      "Column starts at 1 again for row 2, so two more lines print and the last pair is (2, 2).",
    ],
    change: "Set columns to 3 and keep rows at 2.",
    prediction: "How many lines print and which pair is last?",
    evidence: [
      "For each row the inner loop visits columns 1, 2, and 3.",
      "Two groups of three print six lines, with (2, 3) last.",
    ],
  },
  "python:accumulator-pattern": {
    landmark: "Worked note on the running total",
    starting: "Start total at 0 and add the entries of [2, 7, 1] one at a time.",
    workedEvidence: [
      "Adding 2 gives 2, and adding 7 to that gives 9.",
      "Adding the final 1 leaves a total of 10.",
    ],
    change: "Replace the middle entry 7 with 0.",
    prediction: "How does the changed entry affect the intermediate and final totals?",
    evidence: [
      "The first entry brings total to 2. Adding 0 keeps it at 2.",
      "The last entry adds 1, so the final total is 3.",
    ],
  },
  "python:lists": {
    landmark: "Worked note on appending to a list",
    starting: "Set a = [\"A\", \"B\"] and b = a. Call a.append(\"C\"), then read b and b[2].",
    workedEvidence: [
      "The assignment gives both names the same list.",
      "append changes it to [\"A\", \"B\", \"C\"], so b sees all three entries and b[2] is \"C\".",
    ],
    change: "Replace append with a = a + [\"C\"].",
    prediction: "What does b contain and what happens if you read b[2]?",
    evidence: [
      "Concatenation makes a new list and the assignment moves only a to it.",
      "b still refers to [\"A\", \"B\"]. Index 2 raises IndexError because only positions 0 and 1 exist.",
    ],
  },
  "python:tuples": {
    landmark: "Worked note on concatenating tuples",
    starting: "Set pair = (1, 2) and result = pair + (7,).",
    workedEvidence: [
      "The comma makes (7,) a one-item tuple, so tuple concatenation can run.",
      "result becomes (1, 2, 7) and pair still contains (1, 2).",
    ],
    change: "Remove the comma and use pair + (7).",
    prediction: "What happens when Python tries the changed addition?",
    evidence: [
      "(7) groups the integer 7 without making a tuple.",
      "A tuple cannot concatenate with that integer, so Python raises TypeError before assigning result.",
    ],
  },
  "python:sequence-slicing": {
    landmark: "List and Tuple Slicing trace",
    starting: "Let scores = [58, 62, 67, 71, 69]. Read scores[1:4].",
    workedEvidence: [
      "The slice starts at index 1 and excludes index 4.",
      "Indices 1, 2, and 3 give a new list, [62, 67, 71].",
    ],
    change: "Use scores[2:2].",
    prediction: "Which positions are selected by the changed slice?",
    evidence: [
      "The slice requires an index starting at 2 and strictly below 2.",
      "No position satisfies both bounds, so the result is [].",
    ],
  },
  "python:sets": {
    landmark: "Worked note on unique set members",
    starting: "Start with {1, 2}. Add 2, then read the number of members.",
    workedEvidence: [
      "The set already contains 2, so the add creates no member.",
      "Its members are still 1 and 2 and its size is 2.",
    ],
    change: "Add 4 instead of 2.",
    prediction: "Which members are present and what is the size?",
    evidence: [
      "No existing member equals 4, so the set inserts it.",
      "The members are 1, 2, and 4, for a size of 3.",
    ],
  },
  "python:dicts": {
    landmark: "Worked note on changing a dictionary key",
    starting: "Start with d = {\"x\": 1}. Assign d[\"x\"] = 4 and read the key count.",
    workedEvidence: [
      "The assignment finds the existing key x.",
      "It replaces the value with 4, leaving one key.",
    ],
    change: "Use d[\"y\"] = 4 instead.",
    prediction: "Which pairs are stored afterward?",
    evidence: [
      "No y entry exists, so the assignment inserts a pair.",
      "The dictionary holds x at 1 and y at 4, for two keys.",
    ],
  },
  "python:comprehensions-sorting": {
    landmark: "Filter and Sort a List of Records trace",
    starting: "Records in order are Ana 2, Jin 1, Maya 2, Ivo 0. Keep positive hours, sort ascending by hours, then print names.",
    workedEvidence: [
      "The filter discards Ivo. Sorting puts Jin first and keeps Ana ahead of Maya because they tie.",
      "The name list is ['Jin', 'Ana', 'Maya'].",
    ],
    change: "Change Ivo's hours from 0 to 1.",
    prediction: "Which names print and in what order?",
    evidence: [
      "Ivo now passes and ties with Jin at 1. Jin stays first because he came first in the input.",
      "Both one-hour entries precede Ana and Maya, so the order is Jin, Ivo, Ana, Maya.",
    ],
  },
  "python:function-basics": {
    landmark: "Worked note on squaring an argument",
    starting: "square(n) returns n * n. Call square(4).",
    workedEvidence: [
      "The call binds parameter n to 4.",
      "Multiplying 4 by 4 returns 16.",
    ],
    change: "Call square(-4).",
    prediction: "What does the call return with a negative argument?",
    evidence: [
      "The call binds n to −4 in both positions.",
      "Multiplying those two negatives yields 16 again.",
    ],
  },
  "python:recursion": {
    landmark: "Worked note on unwinding recursive multiplication",
    starting: "Let f(1) return 1 and f(n) return n * f(n - 1) for larger n. Call f(2).",
    workedEvidence: [
      "f(2) leaves a pending multiplication by 2 and calls f(1).",
      "f(1) returns 1, so f(2) finishes 2 * 1 and returns 2.",
    ],
    change: "Call f(3).",
    prediction: "Which extra call waits, and what is the new return value?",
    evidence: [
      "f(3) waits with multiplier 3. Its call to f(2) waits with multiplier 2.",
      "The return values go back up as 1, then 2 * 1 = 2, then 3 * 2 = 6.",
    ],
  },
  "python:modules": {
    landmark: "Worked note on importing ceil",
    starting: "Run import math and call math.ceil(2.1).",
    workedEvidence: [
      "The import binds the module to math. math.ceil finds the function there.",
      "The function chooses the smallest integer at least 2.1, returning 3.",
    ],
    change: "Replace import math with from math import ceil and use its new binding.",
    prediction: "How do you call the function after the changed import, and what returns?",
    evidence: [
      "The import binds ceil directly in the current scope.",
      "ceil(2.1) calls the same function and still returns 3.",
    ],
  },
  "python:math-library": {
    landmark: "Worked note on rounding a negative number",
    starting: "Evaluate math.floor(-1.7).",
    workedEvidence: [
      "−1.7 is between −2 and −1.",
      "floor chooses the lower neighbor, −2.",
    ],
    change: "Call math.ceil(-1.7).",
    prediction: "Which integer returns from the changed function?",
    evidence: [
      "ceil looks for an integer at or above −1.7.",
      "The lowest such integer is −1, so it returns −1.",
    ],
  },
  "python:text-files": {
    landmark: "Reading and Cleaning a Text File trace",
    starting: "The lines contain \"  North  \", an empty line, \" south\", and a spaces-only line. Strip each line, then capitalize and append any nonempty result.",
    workedEvidence: [
      "The first and third lines survive cleanup and become North and South.",
      "The other two reduce to empty strings and are skipped. The list is ['North', 'South'].",
    ],
    change: "Add a final line containing only tabs and spaces.",
    prediction: "What does the list contain after the extra line is read?",
    evidence: [
      "strip() removes all the new line's characters because they are whitespace.",
      "The empty result fails the append test, leaving ['North', 'South'].",
    ],
  },
  "python:statistics-json": {
    landmark: "Summarize Data and Export JSON trace",
    starting: "Waits are [2, 4, 12]. Store mean and median under those keys and print json.dumps(summary).",
    workedEvidence: [
      "The sum 18 divided by 3 gives mean 6. The middle sorted value is 4.",
      "The JSON has fields \"mean\": 6 and \"median\": 4.",
    ],
    change: "Add a fourth wait of 6 minutes.",
    prediction: "What are the two JSON field values after the new wait?",
    evidence: [
      "The sum is now 24 and dividing by 4 keeps the mean at 6.",
      "The sorted waits are [2, 4, 6, 12]. The middle pair averages to 5, so JSON shows \"median\": 5.0.",
    ],
  },
  "python:classes-objects": {
    landmark: "Worked note on separate Point instances",
    starting: "Point(x) stores x as an attribute. Set p = Point(5) and q = Point(9), then read p.x and q.x.",
    workedEvidence: [
      "The first constructor stores 5 on p's object; the second stores 9 on q's object.",
      "Looking up x on each returns 5 and 9 in order.",
    ],
    change: "After creating p, use q = p instead of calling Point(9).",
    prediction: "What x values do the two names report after the changed assignment?",
    evidence: [
      "The assignment gives q the same object reference as p.",
      "Both attribute lookups read the 5 stored on that single object.",
    ],
  },
  "python:attributes-methods": {
    landmark: "Worked note on a counter's attributes and methods",
    starting: "A counter starts at 6. Read its value, call increment() once to add 1, then read again.",
    workedEvidence: [
      "The first read returns 6 without changing it.",
      "The method stores 7, so the next read returns 7.",
    ],
    change: "Call increment() twice between reads.",
    prediction: "What value is read before and after the two calls?",
    evidence: [
      "The first read still finds 6. The calls store 7 and then 8.",
      "The second read finds the current value, 8.",
    ],
  },
  "python:inheritance": {
    landmark: "Worked note on inherited sound",
    starting: "Animal.sound() returns \"call\". Bird inherits Animal without defining sound. Call Bird().sound().",
    workedEvidence: [
      "The lookup finds no sound method on Bird, so it continues to Animal.",
      "Animal supplies the method and the call returns \"call\".",
    ],
    change: "Give Bird its own sound method returning \"chirp\".",
    prediction: "Which method supplies the result after the override?",
    evidence: [
      "The lookup now finds sound on Bird immediately.",
      "That implementation runs and returns \"chirp\".",
    ],
  },
  "python:encapsulation": {
    landmark: "Worked note on validating a stored level",
    starting: "A setter stores a proposed level only if it is between 0 and 10 inclusive. Set level to 6, then try 11.",
    workedEvidence: [
      "6 passes both bounds and is stored.",
      "11 exceeds the upper bound. The write is rejected and the stored value stays 6.",
    ],
    change: "Try 10 instead of 11 in the second call.",
    prediction: "What level is stored after both attempts?",
    evidence: [
      "The first call stores 6. The second value equals the inclusive upper limit.",
      "The setter stores it and the final level is 10.",
    ],
  },
  "python:polymorphism": {
    landmark: "Worked note on shape-specific area",
    starting: "Call area() on a square of side 2 and a rectangle of width 2 and height 5. Each supplies its own method.",
    workedEvidence: [
      "The square uses side × side and returns 4.",
      "The rectangle uses width × height and returns 10.",
    ],
    change: "Change the rectangle's height to 2.",
    prediction: "What are the two returns, and which rules produce them?",
    evidence: [
      "The square still calculates 2 × 2 from its side.",
      "The rectangle still uses width × height, now 2 × 2. Each method returns 4.",
    ],
  },
  "python:abstraction": {
    landmark: "Worked note on reading the same interface",
    starting: "A text file and an in-memory text stream both contain \"sun\" and are positioned at the start. Call read(3) on either source.",
    workedEvidence: [
      "read asks the selected source for its first three characters.",
      "Both supply \"sun\", so the caller receives the same string either way.",
    ],
    change: "Call read(2) from the start on each source.",
    prediction: "What does each read return with a smaller request?",
    evidence: [
      "Both now stop after their first two characters, s and u.",
      "Each returns \"su\" through the same read operation.",
    ],
  },
  "python:exceptions-validation": {
    landmark: "Exceptions, Validation, and Retry Loops trace",
    starting: "Try [\"two\", \"-1\", \"5\"]. Catch int() failures, reject negatives, then print Accepted and break for a valid count. If no attempt breaks, print No valid count.",
    workedEvidence: [
      "\"two\" goes to the conversion handler. \"-1\" converts but fails the range check.",
      "\"5\" converts and passes. The loop prints Accepted: 5 and break skips the else.",
    ],
    change: "Replace \"5\" with \"three\".",
    prediction: "What is the final printed line?",
    evidence: [
      "\"two\" and \"three\" fail conversion while \"-1\" fails the range check.",
      "The loop exhausts all attempts without a break, so its else prints No valid count.",
    ],
  },
  "python:debugging-refactoring": {
    landmark: "Reproduce a Bug and Check the Fix trace",
    starting: "The old total function doubles price. At price 10 and fee 3, expect 13. The fix uses add_fee(price, fee=3) returning price + fee and asserts add_fee(10) == 13.",
    workedEvidence: [
      "The old call gives 20, which differs from the expected 10 + 3 = 13.",
      "The fixed call uses its default fee, returns 13, and passes the assertion.",
    ],
    change: "Use an explicit fee of 5.",
    prediction: "Which assertion checks a fee of 5 on price 10?",
    evidence: [
      "The call puts the supplied 5 in the fee parameter.",
      "10 + 5 gives 15, so the new assertion is assert add_fee(10, 5) == 15.",
    ],
  },
  "python:program-design": {
    landmark: "Design a Small Python Program trace",
    starting: "Song-12 has rating 4. Validate ratings from 1 through 5, then choose Recommend for rating >= 4 and Skip otherwise. Print ID and label.",
    workedEvidence: [
      "The validator accepts 4 because it is in range.",
      "4 meets the recommendation cutoff by equality. The line prints Song-12: Recommend.",
    ],
    change: "Give Song-12 rating 0.",
    prediction: "Does the program reach the label decision and print a result?",
    evidence: [
      "The validator rejects 0 because it is below 1 and raises ValueError.",
      "The label step never runs and no song result prints.",
    ],
  },
  "python:project-testing": {
    landmark: "Implement, Test, and Demonstrate a Python Feature trace",
    starting: "The boundary test has only Song-D, rating 4, duration \"8\". Convert the duration and include ratings >= 4. Expect ([\"Song-D\"], 8, 0) for IDs, minutes, and conversion failures.",
    workedEvidence: [
      "\"8\" converts to 8. Rating 4 meets the threshold, so Song-D is selected.",
      "The tuple matches ([\"Song-D\"], 8, 0) and the boundary assertion passes.",
    ],
    change: "Replace >= with > and keep threshold 4.",
    prediction: "What tuple returns now, and does the assertion pass?",
    evidence: [
      "The duration converts, but rating 4 fails the strict comparison.",
      "The tuple becomes ([], 0, 0), so the boundary assertion fails.",
    ],
  },
  "python:len-function": {
    landmark: "Worked note on the length of the outer container",
    starting: "Evaluate len(\"a b\").",
    workedEvidence: [
      "The argument is a string, so len counts characters including the space.",
      "It finds a, space, and b and returns 3.",
    ],
    change: "Evaluate len([\"a b\"]).",
    prediction: "How many elements does len count after wrapping the string?",
    evidence: [
      "The outer value is now a list with the whole string stored in one slot.",
      "len counts that one item and returns 1.",
    ],
  },
  "javascript:variables": {
    landmark: "Worked note on updating a variable",
    starting: "Run let n = 3, then n += 5, then read n.",
    workedEvidence: [
      "The update reads 3 and adds 5 to get 8.",
      "It stores 8 in n, so the final read returns 8.",
    ],
    change: "Use n -= 5 instead.",
    prediction: "What value does the read get after the new update?",
    evidence: [
      "The update reads 3 and subtracts 5, giving −2.",
      "It stores −2 in n, so the read returns −2.",
    ],
  },
  "javascript:constants": {
    landmark: "Worked note on a const object's property",
    starting: "Declare const pen = {ink: 3}, assign pen.ink = 2, then read pen.ink.",
    workedEvidence: [
      "The assignment finds the object and changes its ink property.",
      "The binding still points to the same object and the read gives 2.",
    ],
    change: "Replace the property update with pen = {ink: 2}.",
    prediction: "Where does the changed assignment stop?",
    evidence: [
      "The assignment now targets the const binding itself.",
      "JavaScript rejects the reassignment with TypeError before the read.",
    ],
  },
  "javascript:data types": {
    landmark: "Worked note on addition versus joining text",
    starting: "Evaluate 2 + 8 in JavaScript.",
    workedEvidence: [
      "Both operands are numbers, so + uses numeric addition.",
      "The result is the number 10.",
    ],
    change: "Quote the first operand so it is \"2\" + 8.",
    prediction: "What value and type result after the change?",
    evidence: [
      "The left operand is a string, so + converts 8 to the string \"8\".",
      "It joins the strings and returns \"28\" as text.",
    ],
  },
  "javascript:identity-operators": {
    landmark: "Worked note on object identity",
    starting: "Set const a = {} and const b = a. Evaluate a === b.",
    workedEvidence: [
      "b receives a reference to the same object as a.",
      "The strict comparison sees matching references and returns true.",
    ],
    change: "Use const b = {} instead.",
    prediction: "Does the strict comparison still return true?",
    evidence: [
      "The second literal creates a separate object even though both are empty.",
      "The references differ, so a === b returns false.",
    ],
  },
  "javascript:equality-operators": {
    landmark: "Worked note on loose and strict equality",
    starting: "Evaluate \"8\" == 8.",
    workedEvidence: [
      "The operands are text and a number, so loose equality converts the string to 8.",
      "The numbers match and the expression returns true.",
    ],
    change: "Evaluate \"8\" === 8.",
    prediction: "What changes with strict equality?",
    evidence: [
      "Strict equality checks the original operand types.",
      "The types differ, so the result is false.",
    ],
  },
  "javascript:ternary-operator": {
    landmark: "Worked note on a ternary boundary",
    starting: "Set n = 2 and evaluate n >= 3 ? \"go\" : \"wait\".",
    workedEvidence: [
      "2 falls below 3, so the comparison is false.",
      "The expression selects the value after the colon, \"wait\".",
    ],
    change: "Set n to 3.",
    prediction: "Which value is selected at the new input?",
    evidence: [
      "3 equals the boundary, so >= gives true.",
      "The expression selects the value between the question mark and colon, \"go\".",
    ],
  },
  "javascript:conditionals": {
    landmark: "Worked note on an if/else boundary",
    starting: "Set n = 2. If n > 2, display Above. Otherwise display Other.",
    workedEvidence: [
      "Strict greater-than fails when both sides are 2.",
      "Execution skips the first block and displays Other.",
    ],
    change: "Use n >= 2 as the condition.",
    prediction: "Which message appears at the same input?",
    evidence: [
      "The equality case now satisfies the condition.",
      "Execution enters the first block and displays Above.",
    ],
  },
  "javascript:switch-statement": {
    landmark: "Worked note on switch and default",
    starting: "A switch on color returns \"Stop\" from case \"red\" and \"Unknown\" from default. Set color to \"blue\".",
    workedEvidence: [
      "\"blue\" fails to match the \"red\" label.",
      "The switch goes to default and returns \"Unknown\".",
    ],
    change: "Set color to \"red\".",
    prediction: "Which case runs and what returns?",
    evidence: [
      "The input matches the \"red\" case exactly.",
      "That case returns \"Stop\", ending the function before default can run.",
    ],
  },
  "javascript:loops": {
    landmark: "Worked note on a loop's failed test",
    starting: "Start i at 1. While i < 4, print i and increment it.",
    workedEvidence: [
      "1, 2, and 3 each pass the test and print before the increment.",
      "At 4 the test fails, so the output ends at 3.",
    ],
    change: "Add 2 to i per pass.",
    prediction: "Which numbers print with the changed increment?",
    evidence: [
      "The first pass prints 1 and moves i to 3. The second prints 3 and moves i to 5.",
      "5 fails the next test, so the lines are 1 and 3.",
    ],
  },
  "javascript:arrays": {
    landmark: "Worked note on adding to either end of an array",
    starting: "Start with items = [2, 4]. Run items.push(7), then inspect items.",
    workedEvidence: [
      "push inserts 7 after the last item, 4.",
      "The new order is [2, 4, 7].",
    ],
    change: "Use items.unshift(7) on the original array.",
    prediction: "What is the final order with the changed insertion?",
    evidence: [
      "unshift inserts 7 at position 0 and moves the old items one place right.",
      "Reading in order gives [7, 2, 4].",
    ],
  },
  "javascript:sets": {
    landmark: "Worked note on repeated set insertions",
    starting: "Start with an empty set. Add 6 twice and read the size.",
    workedEvidence: [
      "The first add creates member 6.",
      "The second finds 6 already present, so the size is 1.",
    ],
    change: "Make the second add use 7.",
    prediction: "How many members are present after the two additions?",
    evidence: [
      "The first insertion creates member 6, but 7 is new too.",
      "Both are present and the size is 2.",
    ],
  },
  "javascript:maps": {
    landmark: "Worked note on distinct Map keys",
    starting: "A Map starts with X → 2. Set X to 7 and read the size.",
    workedEvidence: [
      "The Map finds X and replaces its value with 7.",
      "Only X is present, so the size is 1.",
    ],
    change: "Set Y to 7 instead.",
    prediction: "Which entries remain and what is the size?",
    evidence: [
      "Key Y is absent, so the Map creates an entry.",
      "X still maps to 2 and Y maps to 7, for size 2.",
    ],
  },
  "javascript:functions": {
    landmark: "Worked note on calling a function",
    starting: "Define const triple = n => n * 3 and call triple(4).",
    workedEvidence: [
      "The call gives parameter n the value 4.",
      "The body multiplies 4 by 3 and returns 12.",
    ],
    change: "Call triple(0).",
    prediction: "What does the changed call return?",
    evidence: [
      "The call sets n to 0.",
      "Multiplying 0 by 3 returns 0.",
    ],
  },
  "javascript:Event Listeners": {
    landmark: "Worked note on matching a registered event",
    starting: "Start clicks at 0. Register addEventListener(\"click\", increment) on a button where increment adds one to clicks. Focus, then click once.",
    workedEvidence: [
      "Registration stores the callback and focus does not match the event, so clicks stays 0.",
      "The click invokes increment once, leaving clicks at 1.",
    ],
    change: "Register only a \"dblclick\" listener. Keep the focus and single click.",
    prediction: "How many calls happen, and what count remains after the click?",
    evidence: [
      "Registration stores the function for a different event and leaves clicks at 0.",
      "Neither action dispatches dblclick, so the handler never runs and clicks stays 0.",
    ],
  },
  "javascript:event-driven dom": {
    landmark: "Worked note on the hidden property",
    starting: "An element receives panel.hidden = !show. Set show to true.",
    workedEvidence: [
      "Negating true produces false.",
      "Writing false to hidden makes the panel visible in this example.",
    ],
    change: "Set show to false and run the same line.",
    prediction: "Does the panel appear after the changed assignment?",
    evidence: [
      "Negating false produces true.",
      "panel.hidden becomes true, so the panel is hidden.",
    ],
  },
  "javascript:javascript-errors": {
    landmark: "Worked note on ReferenceError and TypeError",
    starting: "Evaluate unknownTotal + 2 when unknownTotal has never been declared.",
    workedEvidence: [
      "JavaScript looks up unknownTotal and cannot resolve it.",
      "That lookup raises ReferenceError before the addition.",
    ],
    change: "Declare const item = null and evaluate item.size instead.",
    prediction: "What error occurs after the new name resolves?",
    evidence: [
      "item resolves successfully to null.",
      "Accessing a property on null raises TypeError.",
    ],
  },
  "javascript:try-catch-finally": {
    landmark: "Worked note on JSON parsing and cleanup",
    starting: "try parses \"{}\" with JSON.parse and logs Parsed after success. catch logs Invalid and finally logs Cleanup.",
    workedEvidence: [
      "The complete JSON parses to an object, so try logs Parsed.",
      "No exception is thrown, and finally logs Cleanup.",
    ],
    change: "Parse \"{\" instead.",
    prediction: "Which messages appear and in what order?",
    evidence: [
      "The missing brace causes JSON.parse to throw before Parsed can log.",
      "catch logs Invalid, then finally logs Cleanup.",
    ],
  },
  "javascript:object-fundamentals": {
    landmark: "Worked note on object property lookup",
    starting: "Set const book = {pages: 80} and read book.pages.",
    workedEvidence: [
      "Lookup starts on book and finds pages as an own property.",
      "It returns the property's value, 80.",
    ],
    change: "Read book.price. No prototype in this example defines price.",
    prediction: "What value does the changed lookup give?",
    evidence: [
      "book has no price property, so lookup checks its prototypes.",
      "None defines price, so lookup returns undefined.",
    ],
  },
  "javascript:inheritance-hierarchies": {
    landmark: "Worked note on a child shadowing its prototype",
    starting: "A child inherits color \"blue\" and has its own color \"red\". Read child.color and prototype.color.",
    workedEvidence: [
      "Lookup on child finds its own color first and returns \"red\".",
      "Lookup on the prototype reads its own \"blue\".",
    ],
    change: "Delete the child's own color before reading.",
    prediction: "What colors do the child and prototype report afterward?",
    evidence: [
      "The child no longer has a local color, so lookup follows the prototype.",
      "The prototype supplies \"blue\", so both reads give \"blue\".",
    ],
  },
  "javascript:object-patterns": {
    landmark: "Worked note on a factory creating fresh counters",
    starting: "make() returns a new {n: 1} each time. Set a = make() and b = make(), increment a.n, then read b.n.",
    workedEvidence: [
      "The two calls create separate objects with n set to 1.",
      "Updating a.n touches only the first. b.n returns 1.",
    ],
    change: "Use b = a instead of the second factory call.",
    prediction: "What does b.n report after the changed assignment?",
    evidence: [
      "Both names now refer to the object from the first call.",
      "Incrementing a.n writes 2 to it, so b.n reads 2.",
    ],
  },
  "javascript:function-parameters": {
    landmark: "Worked note on default arguments",
    starting: "Define function f(n = 6) { return n + 1; }. Call f().",
    workedEvidence: [
      "No argument is supplied, so the default puts 6 in n.",
      "The body adds 1 and returns 7.",
    ],
    change: "Call f(0).",
    prediction: "What returns when zero is supplied?",
    evidence: [
      "The explicit 0 fills n, so the default isn't used.",
      "The body adds 1 to 0 and returns 1.",
    ],
  },
  "javascript:scope-closures": {
    landmark: "Worked note on a captured binding",
    starting: "A closure captures n starting at 4. Each call returns ++n. Call the closure twice.",
    workedEvidence: [
      "The first call stores 5 in n and returns 5.",
      "The second reads the stored 5, updates it to 6, and returns 6.",
    ],
    change: "Create two closures, each capturing its own n starting at 4. Call each once.",
    prediction: "What does each call return with separate closures?",
    evidence: [
      "The first updates its own n from 4 to 5.",
      "The second reads its independent initial 4 and also returns 5.",
    ],
  },
  "javascript:modules-patterns": {
    landmark: "Worked note on import aliases",
    starting: "tools.js exports const size = 8. Another module imports {size as width} from \"./tools.js\" and reads width.",
    workedEvidence: [
      "The import selects the size export and binds width locally.",
      "The local read gives 8.",
    ],
    change: "Use {size} in the import and read size.",
    prediction: "Which local name works after the change and what is its value?",
    evidence: [
      "The import keeps the name size locally while selecting the same export.",
      "Reading local size gives 8.",
    ],
  },
  "javascript:jquery-basics": {
    landmark: "Worked note on narrowing a jQuery selector",
    starting: "The page has two paragraphs, Blue and Gold. Only Gold has class note. Run $(\"p\").addClass(\"selected\").",
    workedEvidence: [
      "The selector p matches both paragraphs.",
      "addClass marks each match, so Blue and Gold are selected.",
    ],
    change: "Run $(\"p.note\").addClass(\"selected\") on the original page.",
    prediction: "Which paragraph receives the class after narrowing?",
    evidence: [
      "The selector checks tag and class. Only Gold passes both.",
      "The operation marks Gold and leaves Blue unselected.",
    ],
  },
  "javascript:jquery-selectors-chaining": {
    landmark: "Worked note on first() in a jQuery chain",
    starting: "Paragraphs appear in order Blue, Gold. With neither selected, run $(\"p\").first().addClass(\"selected\").",
    workedEvidence: [
      "The p selector finds both. first() narrows the selection to Blue.",
      "addClass operates on that selection, so Blue alone gets selected.",
    ],
    change: "Run $(\"p\").addClass(\"selected\").first() instead.",
    prediction: "Which paragraphs get the class when the chain is reordered?",
    evidence: [
      "addClass runs first and marks both matches.",
      "first() narrows the returned selection to Blue, leaving both classes in place.",
    ],
  },
  "javascript:jquery-dom-manipulation": {
    landmark: "Worked note on where a child is inserted",
    starting: "The list items read A, B. Select their parent with $(\"ul\") and append a new item X.",
    workedEvidence: [
      "Selection finds the parent of A and B.",
      "append inserts X after the last child, giving A, B, X.",
    ],
    change: "Use prepend on the original list.",
    prediction: "What order appears with the changed insertion?",
    evidence: [
      "The same parent is selected, then X is inserted before its first child.",
      "A and B keep their order after X, giving X, A, B.",
    ],
  },
  "typescript:annotations": {
    landmark: "Type Annotations check in LanguageStarter",
    starting: "Check const size: number = \"8\"; in TypeScript.",
    workedEvidence: [
      "The annotation requires a number, while the quoted initializer has type string.",
      "The checker finds the mismatch and reports a type error.",
    ],
    change: "Remove the quotation marks around 8.",
    prediction: "What does the checker report after the edit?",
    evidence: [
      "The initializer now has a numeric type, which satisfies the annotation.",
      "The declaration passes this assignment check.",
    ],
  },
  "typescript:narrowing": {
    landmark: "Union Type Narrowing check in LanguageStarter",
    starting: "show(x) accepts a string or number. When typeof x === \"string\", call x.toUpperCase(). Otherwise call x.toFixed(1). Evaluate show(\"red\").",
    workedEvidence: [
      "The type test sees \"string\", so it selects the uppercase branch.",
      "toUpperCase() returns \"RED\".",
    ],
    change: "Use show(0).",
    prediction: "Which branch does zero take, and what string returns?",
    evidence: [
      "typeof 0 is \"number\", so the type test is false and selects the numeric branch.",
      "toFixed(1) formats zero with one decimal place, returning \"0.0\".",
    ],
  },
  "typescript:optional-properties": {
    landmark: "Optional Properties check in LanguageStarter",
    starting: "Set const x: {tag?: string} = {tag: \"\"} and evaluate x.tag ?? \"Other\".",
    workedEvidence: [
      "x.tag reads the empty string from the existing property.",
      "An empty string is neither null nor undefined, so the expression returns \"\".",
    ],
    change: "Use {} as the initializer.",
    prediction: "Which string comes from the new object?",
    evidence: [
      "The optional tag property may be omitted and the read then returns undefined.",
      "The ?? expression sees undefined and returns \"Other\".",
    ],
  },
  "php:php-strings": {
    landmark: "The operator inside echo",
    starting: "The lesson runs `echo \"6\" . \"3\";`. Both operands are strings.",
    workedEvidence: [
      "The dot joins the two character sequences without inserting a space.",
      "The resulting string is \"63\", so echo writes 63.",
    ],
    change: "Replace the dot with a plus sign and keep both quoted operands.",
    prediction: "What does echo write when PHP evaluates the new operator?",
    evidence: [
      "The plus sign uses the numeric values of the two numeric strings, 6 and 3.",
      "The addition produces the number 9, so echo writes 9.",
    ],
  },
  "php:php-variables": {
    landmark: "Read the previous value before assigning",
    starting: "The script runs `$n = 5;`, then `$n = $n - 2;`, then `echo $n;`.",
    workedEvidence: [
      "The first assignment stores 5. The second reads that 5 and evaluates 5 − 2 = 3.",
      "The second assignment stores 3 in the same variable, so echo writes 3.",
    ],
    change: "Change the first assignment from 5 to 9.",
    prediction: "Which value does the second assignment store, and what does echo write?",
    evidence: [
      "The first assignment now stores 9, which the right side uses to compute 9 − 2 = 7.",
      "The result replaces 9 in the variable, so echo writes 7.",
    ],
  },
  "php:php-comparisons": {
    landmark: "Count the equals signs in the test",
    starting: "The script runs `echo (\"9\" === 9) ? \"same\" : \"different\";`.",
    workedEvidence: [
      "The left operand is a string and the right operand is an integer. Strict equality returns false because their types differ.",
      "The conditional chooses the false branch, so echo writes different.",
    ],
    change: "Replace `===` with `==`.",
    prediction: "Which branch does the comparison select now, and what appears in the response?",
    evidence: [
      "Loose equality compares the numeric string \"9\" with the integer 9 by numeric value.",
      "Those values are equal, so the true branch supplies same and echo writes it.",
    ],
  },
  "php:php-conditions": {
    landmark: "Follow one conditional branch",
    starting: "The script sets `$n = 8`. It echoes high if `$n > 8`, otherwise it echoes low.",
    workedEvidence: [
      "The expression 8 > 8 is false because both sides are equal.",
      "Only the else block runs, so the response contains low.",
    ],
    change: "Change the test to `$n >= 8`.",
    prediction: "Which block runs when the input stays at 8, and what does it print?",
    evidence: [
      "The new operator includes equality, so 8 >= 8 is true.",
      "The if block now runs and writes high. The else block is skipped.",
    ],
  },
  "php:php-loops": {
    landmark: "Check the counter before each pass",
    starting: "The lesson runs `for ($i = 0; $i < 3; $i++) { echo $i; }`.",
    workedEvidence: [
      "Starting at zero, the first three tests pass and the body writes 0, 1 and 2.",
      "The next increment reaches 3, which fails the test. The response reads 012.",
    ],
    change: "Replace the terminating test `$i < 3` with `$i <= 3`.",
    prediction: "What appears in the response, and which counter value first fails the new test?",
    evidence: [
      "Equality now allows the pass at 3, after the passes at 0, 1 and 2.",
      "The increment to 4 fails the new test, leaving 0123 in the response.",
    ],
  },
  "php:php-functions": {
    landmark: "Return to the expression around the call",
    starting: "The function `addTwo($x)` returns `$x + 2`. The script runs `echo addTwo(4) * 2;`.",
    workedEvidence: [
      "The argument 4 becomes `$x`, so the function returns 6.",
      "The expression multiplies the returned 6 by 2, and echo writes 12.",
    ],
    change: "Change the call argument from 4 to 7.",
    prediction: "What value comes back from the function, and what does echo eventually write?",
    evidence: [
      "The parameter is now 7, so the addition returns 9.",
      "The surrounding expression computes 9 × 2, so echo writes 18.",
    ],
  },
  "php:php-arrays": {
    landmark: "Match the quoted key to a pair",
    starting: "The array is `$row = [\"left\" => 3, \"right\" => 8]`. The script echoes `$row[\"right\"]`.",
    workedEvidence: [
      "The lookup uses the key right to select the pair on the right of the array literal.",
      "The value for that pair is 8, so echo writes 8.",
    ],
    change: "Change the lookup key from right to left.",
    prediction: "Which stored pair supplies the response, and what does echo write?",
    evidence: [
      "The key left matches the pair `\"left\" => 3`.",
      "The lookup yields its stored value 3, which echo writes.",
    ],
  },
  "php:php-defaults": {
    landmark: "Check for a missing or null value",
    starting: "The array is `$row = [\"count\" => null]`. The expression is `echo $row[\"count\"] ?? 6;`.",
    workedEvidence: [
      "The key count exists and holds null. The operator chooses its right operand because the left value is null.",
      "That fallback is 6, so echo writes 6.",
    ],
    change: "Store 0 under count instead of null.",
    prediction: "Which operand supplies the output now, and what does echo write?",
    evidence: [
      "The key still exists and its value 0 passes the null check.",
      "The operator uses that left value, so echo writes 0 and skips the fallback.",
    ],
  },
  "php:php-foreach": {
    landmark: "Identify the key and value in each pass",
    starting: "The array is `$data = [\"X\" => 3, \"Y\" => 9]`. The loop uses `as $key => $value` and echoes `$value`.",
    workedEvidence: [
      "In insertion order, the loop assigns X and 3 on the first pass, then Y and 9 on the next.",
      "The echo statements use the numeric values 3 and 9 and write them consecutively as 39.",
    ],
    change: "Change the loop body to echo `$key`.",
    prediction: "What pieces are printed in order, and what is the full response?",
    evidence: [
      "The same two passes bind X and then Y to the key variable.",
      "Echo writes those two keys in sequence, with no separator, so the response is XY.",
    ],
  },
  "react:react-architecture": {
    landmark: "Worked note on data flowing through the app",
    starting: "App owns title = \"News\" and renders Header with that title prop. Header prints the title inside an h1.",
    workedEvidence: [
      "App passes \"News\" to Header when it renders.",
      "Header reads the prop and produces the heading News.",
    ],
    change: "Update title in App to \"Events\".",
    prediction: "What does Header display after App's next render?",
    evidence: [
      "App rerenders and passes \"Events\" into the same prop.",
      "Header uses that value and the heading displays Events.",
    ],
  },
  "react:component-basics": {
    landmark: "Worked note on two Badge instances",
    starting: "A parent renders Badge with name \"Jo\" and a second Badge with name \"Al\". Badge displays its name prop.",
    workedEvidence: [
      "Each occurrence supplies a separate set of props to Badge.",
      "React renders two labels in order: Jo and Al.",
    ],
    change: "Give both occurrences the name \"Jo\".",
    prediction: "How many labels appear, and what do they say?",
    evidence: [
      "The parent still renders two instances and gives each the same text.",
      "The UI now has two labels, both saying Jo.",
    ],
  },
  "react:jsx-syntax": {
    landmark: "Worked note on text versus JSX expressions",
    starting: "Render <b>4 * 2</b>.",
    workedEvidence: [
      "The content is plain JSX text, so React passes those characters to the element.",
      "The bold text reads 4 * 2.",
    ],
    change: "Render <b>{4 * 2}</b>.",
    prediction: "What bold text appears with the changed content?",
    evidence: [
      "The braces make JavaScript evaluate the multiplication.",
      "React inserts the result and the bold text reads 8.",
    ],
  },
  "react:props": {
    landmark: "Worked note on passing a greeting prop",
    starting: "Profile holds the name \"Mia\" in state. It passes name to Greeting, which renders \"Hello \" followed by its name prop.",
    workedEvidence: [
      "Profile renders with Mia and sends that string as name.",
      "Greeting inserts the prop and displays Hello Mia.",
    ],
    change: "Set Profile's name state to \"Leo\".",
    prediction: "How does the rendered greeting follow the state update?",
    evidence: [
      "The queued update makes the next Profile render supply Leo.",
      "Greeting gets that value through name and displays Hello Leo.",
    ],
  },
  "react:state": {
    landmark: "Worked note on independent counter state",
    starting: "Two Counter instances have states 0 and 2. Each click adds one to its own state. Each renders Total with its current value, and Total displays \"Total: \" plus that value. Click the second counter.",
    workedEvidence: [
      "The second instance schedules 2 + 1 and rerenders with 3.",
      "Its Total receives 3 and displays Total: 3. The first still displays Total: 0.",
    ],
    change: "Start again at 0 and 2. Click only the first counter.",
    prediction: "Which totals appear after the changed click?",
    evidence: [
      "The first instance applies its update to 0, so its Total receives 1.",
      "The second receives no update, so the two displays read Total: 1 and Total: 2.",
    ],
  },
  "react:event-handling": {
    landmark: "Worked note on matching a button's event prop",
    starting: "Start count at 0. Register a handler on a React button with onClick. The handler increments count. Give the button one click.",
    workedEvidence: [
      "The click matches onClick and calls the handler once.",
      "The handler increments the count, so the next render shows 1.",
    ],
    change: "Replace onClick with onDoubleClick and keep the single click.",
    prediction: "What count appears after one ordinary click?",
    evidence: [
      "The handler is waiting for a double-click event. The ordinary click doesn't invoke it.",
      "No increment is scheduled, so the rendered count stays 0.",
    ],
  },
  "react:hooks-basics": {
    landmark: "Worked note on a state update and effect",
    starting: "Mount with count = 2. The effect copies count to a separate display under [count]. Let the mount effect finish, then set count to 3.",
    workedEvidence: [
      "React commits the new count, detects that the dependency changed, and runs the effect.",
      "The copy update makes both displays show 3.",
    ],
    change: "Use [] instead of [count] before mounting.",
    prediction: "What do the two displays show after the same count update?",
    evidence: [
      "The mount effect still copies the initial 2, but the empty dependency list gives no update trigger when count changes.",
      "The count displays 3 and the copy still displays 2.",
    ],
  },
  "react:use-context": {
    landmark: "Worked note on a context provider boundary",
    starting: "A layout provider supplies \"compact\" to a menu and its two consuming rows. Each row uses context to set its spacing.",
    workedEvidence: [
      "Each row looks up the surrounding layout provider.",
      "Both receive compact and render with compact spacing.",
    ],
    change: "Change the provider value to \"roomy\".",
    prediction: "How does the menu look after the provider updates?",
    evidence: [
      "Both consumers receive the new value from their provider.",
      "On the next render each uses roomy spacing.",
    ],
  },
  "react:custom-hooks": {
    landmark: "Worked note on two calls to a custom toggle hook",
    starting: "Two calls to useToggle each create local state starting false. The first toggle control flips the first call's value. Use it once.",
    workedEvidence: [
      "The first control schedules true for the state slot created by the first call.",
      "The second slot receives no update, so the displays show on and off.",
    ],
    change: "Start both off and use only the second toggle.",
    prediction: "What do the displays show after the changed control choice?",
    evidence: [
      "The second control schedules true for the second hook call's state.",
      "The first slot stays false, so the displays show off and on.",
    ],
  },
  "react:conditional-rendering": {
    landmark: "Worked note on selecting a JSX branch",
    starting: "Render ready ? <List /> : <Loading /> with ready set to false.",
    workedEvidence: [
      "The condition evaluates to false and selects Loading.",
      "React renders that branch and there is no List UI.",
    ],
    change: "Set ready to true and rerender.",
    prediction: "Which component appears after ready changes?",
    evidence: [
      "The condition is now true and selects List.",
      "React displays the List branch in place of Loading.",
    ],
  },
  "react:lists-keys": {
    landmark: "Worked note on keeping an edit with a keyed row",
    starting: "Render X then Y with each ID as its key. Type an edit in X's local field, then sort Y ahead of X without removing either.",
    workedEvidence: [
      "The edit lives in the row whose key is X.",
      "During the sort React matches that key to the same instance. The edit appears with X in the second position.",
    ],
    change: "Start over and use list positions as keys before editing X and sorting.",
    prediction: "Where does the edit appear with position-based keys?",
    evidence: [
      "The first position keeps key 0 even when its row props change from X to Y.",
      "React reuses the first row's state, so Y now shows the edit at the first position.",
    ],
  },
  "react:forms": {
    landmark: "Worked note on controlled input state",
    starting: "Start with an empty name state. An input uses value={name} and onChange sends the typed text to setName. A label also renders name. Enter Sky.",
    workedEvidence: [
      "The change handler stores \"Sky\" in name state.",
      "The next render uses that state for both the input and label, so each shows Sky.",
    ],
    change: "Clear the input to an empty string.",
    prediction: "What does each display after deleting the text?",
    evidence: [
      "The change handler receives \"\" and updates the same state slot.",
      "The next render uses \"\" for both the input and the label, so both are empty.",
    ],
  },
  "sql:what-is-sql": {
    landmark: "what-is-sql",
    starting: "scores(id, team, pts) has (1,A,4), (2,B,8), (3,A,6). Read SELECT team FROM scores.",
    workedEvidence: [
      "FROM scores makes all three rows available to the query.",
      "SELECT copies the team value from each row, so the result contains A twice and B once. The table stays intact.",
    ],
    change: "Select pts instead of team.",
    prediction: "What values come back, and how many source rows change?",
    evidence: [
      "The projection now reads pts for each of the same three rows.",
      "The result contains 4, 8 and 6. No source rows change because SELECT only reads.",
    ],
  },
  "sql:databases-tables": {
    landmark: "databases-tables",
    starting: "The database has teams(team,name) with (A,Oak),(B,Ash),(C,Elm) and scores(id,team,pts) with (1,A,4),(2,B,8),(3,A,6). Read SELECT * FROM teams.",
    workedEvidence: [
      "FROM resolves teams inside the database, so only the three team rows enter this query.",
      "The asterisk projects team and name. The result pairs C with Elm even though C has no score.",
    ],
    change: "Use FROM scores in place of FROM teams.",
    prediction: "Which columns does the asterisk expand to, and does C appear?",
    evidence: [
      "FROM now supplies score records with fields id, team and pts.",
      "The asterisk returns those three fields. C is absent because no scores row contains C.",
    ],
  },
  "sql:data-types": {
    landmark: "data-types",
    starting: "The pts column stores integers 4, 8 and 6. Read SELECT pts + 1 AS next FROM scores.",
    workedEvidence: [
      "Addition uses the numeric value from each pts cell, yielding 5, 9 and 7.",
      "AS labels the computed column next. The stored pts values are still 4, 8 and 6.",
    ],
    change: "Change the addend from 1 to 2.",
    prediction: "What numbers appear under next, and what remains in pts?",
    evidence: [
      "The same integer cells each contribute to a new addition, yielding 6, 10 and 8.",
      "The computed values appear in next. The source column still stores 4, 8 and 6.",
    ],
  },
  "sql:select": {
    landmark: "select",
    starting: "scores(id,team,pts) contains (1,A,4),(2,B,8),(3,A,6). Read SELECT id, pts FROM scores.",
    workedEvidence: [
      "FROM supplies all three scores rows because there is no filter.",
      "SELECT keeps id and pts from each row, yielding (1,4),(2,8),(3,6).",
    ],
    change: "Replace id, pts with team, pts in SELECT.",
    prediction: "Which pairs appear, and does projecting team reduce the row count?",
    evidence: [
      "The three source rows still reach projection, which now reads team and pts from each one.",
      "The result is (A,4),(B,8),(A,6). The row count stays three.",
    ],
  },
  "sql:where": {
    landmark: "where",
    starting: "scores has IDs 1, 2 and 3 with pts 4, 8 and 6 respectively. Filter with WHERE pts >= 6.",
    workedEvidence: [
      "The filter compares points on each row. ID 1 fails and IDs 2 and 3 pass, including equality at ID 3.",
      "Only IDs 2 and 3 reach the result.",
    ],
    change: "Change >= 6 to > 6.",
    prediction: "Which IDs survive the new filter?",
    evidence: [
      "ID 3 now fails because 6 is equal to the cutoff. ID 1 still fails because 4 is below it.",
      "ID 2 passes with 8 and is the only row returned.",
    ],
  },
  "sql:order-by": {
    landmark: "order-by",
    starting: "scores has IDs 1, 2 and 3 with pts 4, 8 and 6 respectively. Read SELECT * FROM scores ORDER BY pts DESC.",
    workedEvidence: [
      "All three rows reach sorting, where the comparison places 8 before 6 before 4.",
      "The result displays IDs 2, 3, 1 in that order.",
    ],
    change: "Use ASC in place of DESC.",
    prediction: "What is the new ID order, and which rows are lost?",
    evidence: [
      "Ascending comparison places 4 before 6 before 8.",
      "The ID order is 1, 3, 2. All three rows survive because ORDER BY only rearranges them.",
    ],
  },
  "sql:limit": {
    landmark: "limit",
    starting: "scores contains rows with IDs 1, 2 and 3. Read SELECT id FROM scores ORDER BY id LIMIT 1 OFFSET 1.",
    workedEvidence: [
      "ORDER BY produces the sequence 1, 2, 3. OFFSET skips ID 1.",
      "LIMIT takes one row from the remaining sequence, so the only result is ID 2.",
    ],
    change: "Set OFFSET to 3 and keep LIMIT at 1.",
    prediction: "Which IDs return with the new offset?",
    evidence: [
      "Ordering still puts all three IDs in sequence, but OFFSET 3 skips every row.",
      "LIMIT 1 can take up to one remaining row. The result is empty.",
    ],
  },
  "sql:distinct": {
    landmark: "distinct",
    starting: "scores(id,team,pts) has (1,A,4),(2,B,8),(3,A,6). Read SELECT DISTINCT team FROM scores.",
    workedEvidence: [
      "Projection produces two copies of A and one of B.",
      "DISTINCT compares projected values and yields one A and one B.",
    ],
    change: "Project DISTINCT team, pts instead.",
    prediction: "How many rows survive, and why?",
    evidence: [
      "Projection produces (A,4),(B,8),(A,6). The two A pairs differ in pts.",
      "DISTINCT compares each whole pair, so all three pairs survive.",
    ],
  },
  "sql:aliases": {
    landmark: "aliases",
    starting: "scores has pts values 4, 8 and 6. Read SELECT pts AS score FROM scores.",
    workedEvidence: [
      "SELECT reads the pts column and copies its three values into the result.",
      "AS supplies the heading score for that result column. The source column is still named pts.",
    ],
    change: "Use AS points instead of AS score.",
    prediction: "What heading and values will the result contain?",
    evidence: [
      "Each row still reads the same pts cell because the expression before AS is unchanged.",
      "The column heading becomes points and still contains 4, 8 and 6.",
    ],
  },
  "sql:operators": {
    landmark: "operators",
    starting: "scores(id,team,pts) contains (1,A,4),(2,B,8),(3,A,6). Filter on team = 'B' OR pts < 5.",
    workedEvidence: [
      "ID 1 passes the points test and ID 2 passes the team test. ID 3 passes neither test.",
      "OR accepts either true condition, so the result contains IDs 1 and 2.",
    ],
    change: "Replace OR with AND and keep the two comparisons.",
    prediction: "Which rows meet the revised predicate?",
    evidence: [
      "ID 1 still passes only the points test, and ID 2 still passes only the team test.",
      "AND requires both tests on one row. None pass, so the result is empty.",
    ],
  },
  "sql:in-between-like": {
    landmark: "in-between-like",
    starting: "scores has rows (1,4),(2,8),(3,6) in (id,pts) order. Filter on pts BETWEEN 4 AND 6.",
    workedEvidence: [
      "BETWEEN accepts both endpoints, so 4 and 6 pass the range check.",
      "8 exceeds the upper endpoint, leaving IDs 1 and 3.",
    ],
    change: "Set the upper endpoint to 4.",
    prediction: "Which rows pass when both endpoints are 4?",
    evidence: [
      "The inclusive check is equivalent to pts >= 4 AND pts <= 4.",
      "Only ID 1 has exactly 4 points, so it is the only match.",
    ],
  },
  "sql:null": {
    landmark: "null",
    starting: "scores has (1,4),(2,8),(3,NULL) in (id,pts) order. Read SELECT id FROM scores WHERE pts IS NULL.",
    workedEvidence: [
      "IS NULL tests each points cell for a missing value. Only the third cell passes.",
      "Projection returns ID 3.",
    ],
    change: "Use WHERE pts = NULL instead.",
    prediction: "Will ID 3 still appear, and why?",
    evidence: [
      "Ordinary equality to NULL evaluates to UNKNOWN for every row, including ID 3.",
      "WHERE keeps only TRUE, so no ID appears.",
    ],
  },
  "sql:aggregate-functions": {
    landmark: "aggregate-functions",
    starting: "The pts column contains 4, 8 and 6. Read SELECT SUM(pts) AS total FROM scores.",
    workedEvidence: [
      "The aggregate adds 4 and 8 to reach 12, then adds 6 to reach 18.",
      "Without GROUP BY, SUM returns one row with total 18.",
    ],
    change: "Replace the value 6 with NULL.",
    prediction: "What total does SUM now return?",
    evidence: [
      "SUM skips the NULL input, so only 4 and 8 contribute.",
      "Those values add to 12 and the query still returns one summary row.",
    ],
  },
  "sql:group-by": {
    landmark: "group-by",
    starting: "scores(team,pts) has (A,4),(B,8),(A,6). Group by team and return SUM(pts) per team.",
    workedEvidence: [
      "GROUP BY puts 4 and 6 into team A and 8 into team B.",
      "SUM runs separately on each group, yielding A 10 and B 8.",
    ],
    change: "Change the third row's team from A to B.",
    prediction: "Which totals will the two groups produce?",
    evidence: [
      "The 6 moves from A's group into B's group before either sum is computed.",
      "A now contains only 4. B adds 8 and 6 to reach 14.",
    ],
  },
  "sql:having": {
    landmark: "having",
    starting: "scores(team,pts) has (A,4),(B,8),(A,6). Group by team and keep groups with HAVING SUM(pts) > 8.",
    workedEvidence: [
      "GROUP BY collects the two A rows together. Their total is 10, while the single B row totals 8.",
      "HAVING tests the completed totals. A passes and B fails at equality.",
    ],
    change: "Change > 8 to >= 8.",
    prediction: "Which groups now pass HAVING?",
    evidence: [
      "Grouping and summing still produce totals of 10 for A and 8 for B.",
      "Both totals pass the inclusive comparison, so both groups appear.",
    ],
  },
  "sql:keys": {
    landmark: "keys",
    starting: "teams has primary keys A and B for Oak and Ash. scores has a team foreign key and rows (1,A,4),(2,B,8),(3,A,6). Read the rows linked to Oak.",
    workedEvidence: [
      "Oak's team key is A, so look up rows with scores.team = 'A'.",
      "IDs 1 and 3 share that valid reference and supply Oak's scores of 4 and 6.",
    ],
    change: "Change the team on score ID 3 from A to B.",
    prediction: "Which score IDs belong to Oak, and is the foreign key valid?",
    evidence: [
      "B exists in teams, so the foreign key accepts the new reference and ID 3 now links to Ash.",
      "The Oak lookup for A now finds only ID 1. All three score IDs still exist.",
    ],
  },
  "sql:inner-join": {
    landmark: "inner-join",
    starting: "teams(team,name) has (A,Oak),(B,Ash),(C,Elm). scores(team,pts) has (A,4),(B,8),(A,6). Select name and pts with INNER JOIN USING (team).",
    workedEvidence: [
      "Comparing the team keys makes two matches for Oak, one for Ash and zero for Elm.",
      "The join emits (Oak,4),(Oak,6),(Ash,8). Elm contributes no row.",
    ],
    change: "Add the score (C,0).",
    prediction: "Which name and points pairs now appear?",
    evidence: [
      "C now equals Elm's team key, so the added score creates one new match.",
      "The original three pairs stay, and (Elm,0) joins them because zero is a matched score.",
    ],
  },
  "sql:outer-joins": {
    landmark: "outer-joins",
    starting: "customers(id,name) has (1,Ana),(2,Ben),(3,Chen). orders(id,customer_id,total) has (101,1,40),(102,2,90),(103,NULL,15). Select c.name and o.total from customers c LEFT JOIN orders o ON c.id = o.customer_id.",
    workedEvidence: [
      "Matching IDs pair Ana with 40 and Ben with 90. Chen and order 103 have no match because no customer ID equals NULL.",
      "LEFT JOIN keeps Chen with NULL for total and omits order 103, yielding (Ana,40),(Ben,90),(Chen,NULL).",
    ],
    change: "Change LEFT JOIN to RIGHT JOIN with the same table order and ON clause.",
    prediction: "Which matched and unmatched pairs now appear?",
    evidence: [
      "The same equality still matches Ana and Ben, while order 103 and Chen still have no partner.",
      "RIGHT JOIN preserves order 103 with NULL for customer name. The result is (Ana,40),(Ben,90),(NULL,15).",
    ],
  },
  "sql:union": {
    landmark: "union",
    starting: "SELECT team FROM scores yields A, B, A. SELECT team FROM teams yields A, B, C. Combine them with UNION.",
    workedEvidence: [
      "The operands each project one compatible team column, giving candidate rows A, B, A, A, B, C.",
      "UNION removes repeated rows and returns one copy each of A, B and C.",
    ],
    change: "Change UNION to UNION ALL.",
    prediction: "How many copies of each team code will appear?",
    evidence: [
      "Both projections still supply six candidate rows total.",
      "UNION ALL keeps all candidates, so A appears three times, B twice and C once.",
    ],
  },
  "sql:subqueries": {
    landmark: "subqueries",
    starting: "scores has points 4, 8 and 6. Filter with WHERE pts > (SELECT AVG(pts) FROM scores).",
    workedEvidence: [
      "The inner query sums the three scores to 18 and divides by 3, producing a cutoff of 6.",
      "The outer comparison keeps only 8 because 4 is below 6 and 6 equals it.",
    ],
    change: "Change the stored 6-point score to 9.",
    prediction: "Which points values are returned, and what cutoff produces them?",
    evidence: [
      "The inner query now averages 4, 8 and 9, giving 7.",
      "Both 8 and 9 exceed the recalculated cutoff. The 4 does not meet it.",
    ],
  },
  "sql:cte": {
    landmark: "cte",
    starting: "scores(id,pts) contains (1,4),(2,8),(3,6). Read WITH top AS (SELECT * FROM scores WHERE pts >= 6) SELECT id FROM top.",
    workedEvidence: [
      "The CTE's filter retains (2,8) and (3,6) in the named intermediate result top.",
      "The outer SELECT reads top and projects IDs 2 and 3.",
    ],
    change: "Set the CTE cutoff to 8 and keep the outer query as written.",
    prediction: "Which IDs reach the outer result?",
    evidence: [
      "Only (2,8) meets the new inclusive cutoff, leaving one row in top.",
      "The same outer projection now returns only ID 2.",
    ],
  },
  "sql:insert": {
    landmark: "insert",
    starting: "scores(id,team,pts) has (1,A,4),(2,B,8),(3,A,6), with id as primary key. Apply INSERT INTO scores VALUES (4,'B',7).",
    workedEvidence: [
      "The values bind to id, team and pts in column order. ID 4 is new, so the key check passes.",
      "The database adds (4,B,7) and preserves the original three rows.",
    ],
    change: "Use 2 as the inserted ID instead of 4.",
    prediction: "What happens to the attempted row and the original ID 2 record?",
    evidence: [
      "The new values now propose (2,B,7), but the key matches the existing (2,B,8).",
      "The database rejects the insert. The original ID 2 record still has 8 points and there are still three rows.",
    ],
  },
  "sql:update": {
    landmark: "update",
    starting: "scores has IDs 1, 2 and 3 with pts 4, 8 and 6. Apply UPDATE scores SET pts = 9 WHERE id = 1.",
    workedEvidence: [
      "WHERE selects the existing row with ID 1. The other rows fail the ID check.",
      "SET changes that row's points to 9. IDs 2 and 3 still hold 8 and 6.",
    ],
    change: "Set the WHERE target to ID 4 instead.",
    prediction: "Which point values change?",
    evidence: [
      "No stored row has ID 4, so the WHERE clause selects zero rows.",
      "SET has no target and the three point values stay 4, 8 and 6.",
    ],
  },
  "sql:delete": {
    landmark: "delete",
    starting: "scores has IDs 1, 2 and 3 with pts 4, 8 and 6. Apply DELETE FROM scores WHERE id = 2.",
    workedEvidence: [
      "The predicate matches only the row with 8 points.",
      "DELETE removes that whole row, leaving (1,4) and (3,6) with their original IDs.",
    ],
    change: "Change the target ID from 2 to 1.",
    prediction: "Which IDs and points remain?",
    evidence: [
      "The predicate now matches the row with 4 points.",
      "Deleting that row leaves (2,8) and (3,6). Their IDs are unchanged.",
    ],
  },
  "sql:transactions": {
    landmark: "transactions",
    starting: "scores stores 4 points at ID 1. Begin a transaction, set that row to 9 points and issue ROLLBACK.",
    workedEvidence: [
      "The UPDATE creates a pending value of 9, visible inside the transaction.",
      "ROLLBACK discards the pending change. The committed value at ID 1 is still 4.",
    ],
    change: "Issue COMMIT instead of ROLLBACK after the UPDATE.",
    prediction: "What value is stored at ID 1 after the transaction ends?",
    evidence: [
      "The UPDATE still stages 9 in place of 4 for ID 1.",
      "COMMIT makes the pending update durable, so ID 1 now stores 9.",
    ],
  },
  "sql:create-table": {
    landmark: "create-table",
    starting: "An empty PostgreSQL database receives CREATE TABLE scores (id INTEGER PRIMARY KEY, team TEXT, pts INTEGER). Then try to insert (1,'A',NULL).",
    workedEvidence: [
      "CREATE TABLE installs three typed columns and a primary key on id. Initially there are zero rows.",
      "pts allows NULL by default, so the insert adds one row with a missing points value.",
    ],
    change: "Define pts as INTEGER NOT NULL in CREATE TABLE and retry the same insert on the new empty table.",
    prediction: "Will the new table contain a row after the insert?",
    evidence: [
      "Creation still succeeds and installs a NOT NULL check on pts.",
      "The proposed NULL points value violates that check, so the insert fails and the table remains empty.",
    ],
  },
  "sql:constraints": {
    landmark: "constraints",
    starting: "scores contains IDs 1, 2 and 3 with distinct primary keys. Try inserting (1,'B',7).",
    workedEvidence: [
      "The storage check compares the proposed ID 1 with the IDs already in the table.",
      "ID 1 is taken, so the key blocks the insert and all three rows remain intact.",
    ],
    change: "Use NULL as the proposed ID, with the same team and points.",
    prediction: "Does a missing ID pass the primary-key check?",
    evidence: [
      "The proposed key is now missing rather than a repeated ID.",
      "A primary key also requires a non-NULL value, so the insert is rejected and all three stored rows stay intact.",
    ],
  },
  "sql:indexes": {
    landmark: "indexes",
    starting: "scores has (1,A,4),(2,B,8),(3,A,6) in (id,team,pts) order. Trace a lookup with an index on team and WHERE team = 'A'.",
    workedEvidence: [
      "The index's A key points to IDs 1 and 3, so the lookup identifies those candidate rows.",
      "Reading those two rows yields points 4 and 6.",
    ],
    change: "Search for team C using the same index.",
    prediction: "Which row references and point values does the lookup find?",
    evidence: [
      "The index has entries for A and B. Looking up C yields an empty set of references.",
      "There are no rows to fetch, so the lookup returns no points.",
    ],
  },
  "sql:views": {
    landmark: "views",
    starting: "The ordinary view leaders selects rows with pts >= 6. The base table stores (1,4),(2,8),(3,6) in (id,pts) order. Read SELECT id FROM leaders.",
    workedEvidence: [
      "The saved definition is applied to the current table. IDs 2 and 3 pass, and ID 1 fails.",
      "The caller's projection returns IDs 2 and 3.",
    ],
    change: "Update ID 1 to 7 points before querying the unchanged view again.",
    prediction: "Which IDs now appear, and why?",
    evidence: [
      "The saved definition sees the new row value of 7, which meets the same cutoff of 6.",
      "All three rows pass, so IDs 1, 2 and 3 now appear.",
    ],
  },
  "sql:conditional-filtering": {
    landmark: "conditional-filtering",
    starting: "Products are Laptop (Electronics,1000), Mug (Kitchen,15) and Headphones (Electronics,200). Filter with category = 'Electronics' AND price < 500.",
    workedEvidence: [
      "Laptop passes only the category test and Mug passes only the price test. Headphones passes both.",
      "AND keeps only Headphones, since both comparisons are true on that row.",
    ],
    change: "Tighten the price condition to price < 200.",
    prediction: "Which products satisfy both conditions now?",
    evidence: [
      "Headphones is exactly at 200 and fails the strict comparison. Laptop remains above it.",
      "Mug still fails the category test, so the result is empty.",
    ],
  },
  "databases:what-is-a-database": {
    landmark: "what-is-a-database",
    starting: "The database stores Teams (A Oak, B Ash, C Elm) and Scores (A 4, B 8, A 6). Look up scores for Oak.",
    workedEvidence: [
      "In Teams, Oak has the stored code A.",
      "Following A into Scores finds two rows, yielding 4 and 6 without copying the name into each score.",
    ],
    change: "Look up Ash instead of Oak.",
    prediction: "Which stored data connects Ash to its points?",
    evidence: [
      "The Teams record for Ash has code B, so the lookup uses B in Scores.",
      "Only one score references B, so Ash's score is 8.",
    ],
  },
  "databases:why-databases": {
    landmark: "why-databases",
    starting: "Two score rows reference team code A. The separate Teams record for A says Oak. Read both scores with their team name.",
    workedEvidence: [
      "The reader follows each A key to the same Teams row.",
      "Both scores show Oak because there is one authoritative team name.",
    ],
    change: "Rename Oak to Pine in Teams.",
    prediction: "How many stored rows need editing, and what names will readers see beside the two scores?",
    evidence: [
      "The name edit changes just the Teams record. Both score references are still A.",
      "Each lookup now reads Pine from that shared record, so both scores show Pine after one edit.",
    ],
  },
  "databases:dbms": {
    landmark: "dbms",
    starting: "The teams table has primary keys A for Oak and B for Ash. Send the DBMS a request to read key A.",
    workedEvidence: [
      "The DBMS resolves the request to Teams and locates the row keyed A.",
      "Reading the row returns Oak. The two stored keys remain A and B.",
    ],
    change: "Request a change of A to B instead of the read.",
    prediction: "How does the DBMS handle the request and which keys are stored afterward?",
    evidence: [
      "The DBMS checks the proposed changed row against the primary-key rule. B is already present.",
      "It rejects the write, so A still identifies Oak and B still identifies Ash.",
    ],
  },
  "databases:database-types": {
    landmark: "database-types",
    starting: "Oak has team code A and scores 4 and 6. Store it in Teams(team,name) and Scores(team,pts). Read the team with both points values.",
    workedEvidence: [
      "The relational read finds (A,Oak) first, then matches team A on two score rows.",
      "The joined result has two records with the same team and different points.",
    ],
    change: "Store this team as one document with fields team, name and pts, with pts an array.",
    prediction: "What gets read to recover both scores in the document model?",
    evidence: [
      "The lookup for team A retrieves the single Oak document.",
      "The nested pts array already contains 4 and 6, so no second collection is read for this request.",
    ],
  },
  "databases:tables-rows-columns": {
    landmark: "tables-rows-columns",
    starting: "Scores has columns id, team and pts and rows (1,A,4),(2,B,8),(3,A,6). Inspect ID 1.",
    workedEvidence: [
      "The id column identifies the first record. Reading across the row gives its team and points.",
      "That one record is (1,A,4). The table still has three rows.",
    ],
    change: "Inspect ID 2 instead.",
    prediction: "What belongs to the second record, and do the columns change?",
    evidence: [
      "The lookup now selects the row whose id is 2 and reads across it in the same field order.",
      "The record is (2,B,8). The table still has columns id, team and pts.",
    ],
  },
  "databases:primary-keys": {
    landmark: "primary-keys",
    starting: "Teams stores code as its primary key and holds (A,Oak),(B,Ash). Insert (C,Oak).",
    workedEvidence: [
      "The uniqueness check compares code C with A and B. The repeated name is outside the key.",
      "The insert succeeds and code C can identify the new record even though two names read Oak.",
    ],
    change: "Use A in place of C for the proposed team.",
    prediction: "Does the new team get its own stored row?",
    evidence: [
      "The incoming key A already belongs to the existing Oak record.",
      "The uniqueness check fails, so the insert is rejected and the table stays at two rows.",
    ],
  },
  "databases:foreign-keys": {
    landmark: "foreign-keys",
    starting: "Teams has keys A and B. Scores requires team to reference Teams and accepts a proposed score (4,A,7).",
    workedEvidence: [
      "Before storing the score, the constraint checks for a parent with code A and finds it.",
      "The new score is stored and can be retrieved as a child of A.",
    ],
    change: "Use team Z on that proposed score.",
    prediction: "What does the foreign-key check find, and what gets stored?",
    evidence: [
      "The check tries to resolve Z in Teams and finds no parent.",
      "The database rejects the score, so ID 4 does not appear in Scores.",
    ],
  },
  "databases:relationship-types": {
    landmark: "relationship-types",
    starting: "Each score must reference exactly one team. Oak owns IDs 1 and 3. Ash owns ID 2. Count Oak's score records.",
    workedEvidence: [
      "Following Oak's code A reaches both IDs 1 and 3.",
      "One parent reaches two children, while each child carries just one parent key.",
    ],
    change: "Move score ID 3 from Oak to Ash.",
    prediction: "How do the child counts change, and what cardinality still fits the design?",
    evidence: [
      "Moving one foreign key removes ID 3 from Oak's children and adds it to Ash's.",
      "Oak now has one and Ash has two. Each score still has one team, so the relationship remains one-to-many.",
    ],
  },
  "databases:er-diagrams": {
    landmark: "er-diagrams",
    starting: "The diagram marks exactly one Team per Score and zero or more Scores per Team. Scores reference A, A and B. Check whether team C can be added without scores.",
    workedEvidence: [
      "Read the optional many end at Score. A Team may have an empty set of children.",
      "Team C with zero score rows satisfies the shown relationship.",
    ],
    change: "Change the minimum on the Scores end from zero to one.",
    prediction: "Does the same team C state satisfy the revised diagram?",
    evidence: [
      "The new notation requires every Team instance to have at least one Score.",
      "C still has no matching score, so the proposed state violates the revised minimum.",
    ],
  },
  "databases:schema-design": {
    landmark: "schema-design",
    starting: "Design Teams(code,name) and Scores(id,code,pts). A team code determines one current name, and that name is used on every report for its scores.",
    workedEvidence: [
      "Place the name on Teams because each code determines one name. Place points on Scores because points describe an individual result.",
      "Reports follow the team key and show the same current name for every score of that team.",
    ],
    change: "Require reports to show the name printed on each score's original event ticket, even after a team renames.",
    prediction: "Where does the historical label belong, and what happens after a rename?",
    evidence: [
      "The event label is now determined by the individual score's event, so store a snapshot with that score or its event.",
      "The team row can change its current name while old score reports retain the original printed label.",
    ],
  },
  "databases:normalization": {
    landmark: "normalization",
    starting: "A flat list holds (1,A,Oak,4),(2,B,Ash,8),(3,A,Oak,6) as id, team, teamName, pts. Team determines teamName. Split the data to remove repeated names.",
    workedEvidence: [
      "Create one team row per code, so (A,Oak) is stored once.",
      "Keep the code on both A score rows as a reference, allowing a join to recover the right name.",
    ],
    change: "Rename team A to Pine after the split.",
    prediction: "Which rows change, and what names appear when the two A scores are read?",
    evidence: [
      "Update the one A team record. Its two child rows keep their existing A references.",
      "Both joined score rows now show Pine because they read the same updated parent.",
    ],
  },
  "databases:denormalization": {
    landmark: "denormalization",
    starting: "Scores 1 and 3 reference team A. The team name Oak is copied into both score rows for a dashboard that reads scores directly.",
    workedEvidence: [
      "The dashboard finds the score rows by A and reads the local name field from both rows.",
      "It displays Oak twice using the copies, with no join for that read.",
    ],
    change: "Rename A to Pine in Teams and refresh only the copied name on score 1.",
    prediction: "What names will the dashboard show for scores 1 and 3?",
    evidence: [
      "The refresh updates score 1's local name to Pine. The old copy on score 3 still says Oak.",
      "The dashboard reads those local fields and displays Pine for 1 and Oak for 3, revealing inconsistent copies.",
    ],
  },
  "databases:crud": {
    landmark: "crud",
    starting: "Scores contains IDs 1, 2 and 3. Team A exists. Apply Create for the new score (4,A,7).",
    workedEvidence: [
      "The request proposes an unused ID and an existing parent, so the new row passes its checks.",
      "Create makes ID 4 available for later reads and raises the row count to four.",
    ],
    change: "Start from the same three rows and use Read for ID 4 instead.",
    prediction: "What record and row count does that Read leave?",
    evidence: [
      "Read tries to find ID 4 in the existing keys and finds none.",
      "It returns no record and leaves the database with the original three rows.",
    ],
  },
  "databases:data-integrity": {
    landmark: "data-integrity",
    starting: "Teams contains key A. Scores has a team foreign key and CHECK (pts >= 0). Try adding ID 4 for A with 7 points.",
    workedEvidence: [
      "The reference check finds A, and 7 passes the nonnegative check.",
      "Both rules pass, so the row is accepted.",
    ],
    change: "Change ID 4's proposed points from 7 to -1, keeping A.",
    prediction: "Which check decides the write and what row is added?",
    evidence: [
      "The A reference remains valid. The nonnegative check now fails on -1.",
      "A failed constraint rejects the whole insertion, so no new score row is added.",
    ],
  },
  "databases:indexes": {
    landmark: "indexes",
    starting: "Scores sorted by ID contains teams A, B and A at IDs 1, 2 and 3. Use a scan to find team A.",
    workedEvidence: [
      "A scan examines the team value of all three rows. B fails and both A rows pass.",
      "It returns IDs 1 and 3 after checking three records.",
    ],
    change: "Use a simplified team index with entries A to [1,3] and B to [2].",
    prediction: "Which IDs will a lookup for A return, and what does it inspect first?",
    evidence: [
      "The lookup reads the A index entry to get references 1 and 3.",
      "It fetches those two records and returns the same IDs as the scan.",
    ],
  },
  "databases:transactions-acid": {
    landmark: "transactions-acid",
    starting: "A has 4 points and B has 8. One transaction transfers 2 points from A to B and commits.",
    workedEvidence: [
      "The transaction first stages A at 2, then stages B at 10.",
      "Commit installs both writes as a unit. The balances sum to the original 12.",
    ],
    change: "After staging A at 2, simulate a failed B update and roll back the transaction.",
    prediction: "What committed values remain for A and B?",
    evidence: [
      "The error prevents staging B's credit. Rollback discards A's pending debit.",
      "A remains at 4 and B at 8, so no partial transfer becomes committed.",
    ],
  },
  "databases:sql-vs-nosql": {
    landmark: "sql-vs-nosql",
    starting: "In a relational store, Teams has (A,Oak) and Scores has (A,4),(A,6). The reader needs Oak and its points together.",
    workedEvidence: [
      "The reader selects A in Teams and joins on the shared code in Scores.",
      "The two matches supply the name Oak with points 4 and 6.",
    ],
    change: "Represent the same data with one document containing team A, name Oak and pts [4,6].",
    prediction: "How does the read path change, and which values stay the same?",
    evidence: [
      "The reader fetches the document for A and reads pts inside it without a join.",
      "The name is still Oak, and the point values are still 4 and 6.",
    ],
  },
  "databases:nosql-types": {
    landmark: "nosql-types",
    starting: "A key-value store has key A with opaque value [4,6]. A read asks for all points of team A.",
    workedEvidence: [
      "The lookup matches the whole key A and fetches its associated value.",
      "The application receives both points together as [4,6].",
    ],
    change: "Store a document for A with fields name = Oak and pts = [4,6]. Assume the document store supports a projection of pts.",
    prediction: "What can the store return for the same request with that projection?",
    evidence: [
      "The lookup still identifies one record by A, then the projection selects the named pts field.",
      "The returned points stay [4,6], now obtained through a field selection inside the document.",
    ],
  },
  "databases:choosing": {
    landmark: "choosing",
    starting: "An app reads each team's whole roster. Each member belongs to one team, and rosters are small and bounded. Compare an embedded roster with a separate roster collection.",
    workedEvidence: [
      "A whole-roster read can fetch the team and its members in one document.",
      "Embedding fits this access pattern because the entire small list is needed together.",
    ],
    change: "Add the requirement that a member can belong to several teams and a single name edit must appear everywhere.",
    prediction: "How does the new update requirement affect the storage choice?",
    evidence: [
      "Embedding the same member details into each roster would create copies that need coordinated updates.",
      "Keeping one member record and separate membership links lets each roster resolve the same updated name, favoring independent records.",
    ],
  },
  "databases:backups": {
    landmark: "backups",
    starting: "A full backup taken at noon has scores 1, 2 and 3. Score 4 arrives at 12:05. The database fails at 12:06. Recover from the noon backup alone.",
    workedEvidence: [
      "The backup restores the saved state at noon with IDs 1, 2 and 3.",
      "The later insertion is outside that snapshot, so ID 4 is missing after restoration.",
    ],
    change: "Include an intact transaction log through 12:05 containing the committed insert for score 4.",
    prediction: "Which score IDs can the restored database now contain?",
    evidence: [
      "Restore the noon snapshot and then replay the committed insert from the available log.",
      "The replay adds ID 4, so the recovered database can hold all four IDs.",
    ],
  },
  "databases:security": {
    landmark: "security",
    starting: "A reporting account has SELECT on a view returning team totals A 10 and B 8. It has no privileges on the detailed Scores table. The account reads the totals view.",
    workedEvidence: [
      "The view's permission allows the requested read and its definition groups scores by team.",
      "The account receives two rows with totals, without seeing individual score rows.",
    ],
    change: "Have the same account read Scores directly instead of the totals view.",
    prediction: "What data is returned for the direct request?",
    evidence: [
      "The permission check now applies to Scores, where the account has no SELECT grant.",
      "The direct request is denied and returns no detailed rows. The view grant remains available.",
    ],
  },
  "databases:scaling": {
    landmark: "scaling",
    starting: "The primary has IDs 1 through 4. An asynchronous read replica has applied only IDs 1 through 3. The application reads the primary right after ID 4 commits.",
    workedEvidence: [
      "The primary reads its committed state, including the newest insertion.",
      "The application receives four score IDs.",
    ],
    change: "Send the same read to the replica before it applies ID 4.",
    prediction: "Which IDs will the application see, and does the primary lose ID 4?",
    evidence: [
      "The replica serves its local state. Its replication queue has not applied the last write.",
      "The application sees only IDs 1, 2 and 3. ID 4 remains committed on the primary.",
    ],
  },
  "databases:database-tables": {
    landmark: "database-tables",
    starting: "Teams has A Oak, B Ash and C Elm. Scores holds (A,4),(B,8),(A,6). Inspect the scores that belong to Oak.",
    workedEvidence: [
      "Oak's Teams row supplies key A. Two Scores rows carry that key.",
      "There are two linked scores, 4 and 6, each stored in its own row.",
    ],
    change: "Inspect Elm instead of Oak.",
    prediction: "How many scores will the lookup find, and does Elm still have a team row?",
    evidence: [
      "Elm's row supplies code C, which is absent from the team column of Scores.",
      "The lookup finds zero score rows. Elm still exists as a row in Teams.",
    ],
  },
  "cybersecurity:introduction": {
    landmark: "introduction",
    starting: "A tabletop review is planned for an organization's training records. The owner has signed a scope that names only the training copy and its review checklist.",
    workedEvidence: [
      "The coordinator matches the planned work and dataset to the signed scope.",
      "Both fit the approved boundary, so the training review can begin under that checklist.",
    ],
    change: "Remove the owner's signed approval from the review packet.",
    prediction: "What happens to the review when the dataset and checklist are still the same?",
    evidence: [
      "The coordinator still recognizes the training copy, but the permission check now lacks a decision from the owner.",
      "The review stays on hold until approval is recorded.",
    ],
  },
  "cybersecurity:core-ethical-hacking": {
    landmark: "core-ethical-hacking",
    starting: "A review found a permissions issue. The approved evidence plan allows counts and role labels. The reviewer prepares a summary saying 3 records were visible to the wrong role.",
    workedEvidence: [
      "The reviewer compares the summary with the permitted fields. A count and role label fit the plan.",
      "The summary goes into the restricted findings report without copying record contents.",
    ],
    change: "Replace the summary with an attachment containing the three private records.",
    prediction: "Can that attachment go into the same findings report?",
    evidence: [
      "The attachment adds record contents that the evidence plan does not authorize.",
      "The reviewer excludes it and records the approved summary instead.",
    ],
  },
  "cybersecurity:hacker-types": {
    landmark: "hacker-types",
    starting: "A volunteer spots an error in a fictional training site. The site's owner authorizes a review of the training copy in writing.",
    workedEvidence: [
      "The coordinator checks the named owner, permitted copy and review scope.",
      "The volunteer qualifies as an authorized reviewer while working within those boundaries.",
    ],
    change: "Replace owner approval with a statement that the volunteer intends to help.",
    prediction: "How should the coordinator classify the proposed review now?",
    evidence: [
      "The stated intent gives a motive, while the permission check still requires an owner's authorization.",
      "The proposed review is treated as unauthorized and does not begin.",
    ],
  },
  "cybersecurity:security-mindset": {
    landmark: "security-mindset",
    starting: "A device inventory lists endpoint H as approved. Its owner verifies the serial number and supplies a current registration record.",
    workedEvidence: [
      "The reviewer compares the owner confirmation and device identifier with the inventory row.",
      "The matching record supports marking the device identity as verified.",
    ],
    change: "Remove the current registration record and leave only an unverified suggestion about the owner.",
    prediction: "What confidence should the inventory report assign to the device identity?",
    evidence: [
      "The suggestion provides a lead, but there is no current matching record that establishes the identity.",
      "The reviewer leaves the identity unverified and seeks confirmation.",
    ],
  },
  "cybersecurity:professional-ethics": {
    landmark: "professional-ethics",
    starting: "A restricted report describes a permissions mistake. The named remediation team owns the affected service, and the reporting policy designates its private queue.",
    workedEvidence: [
      "The reviewer checks the destination against the reporting policy and trims evidence to what the owner needs.",
      "The approved queue receives the finding and the authorized team can act on it.",
    ],
    change: "Address the same report to a public discussion channel instead.",
    prediction: "Should the reviewer post it, and where does the finding go?",
    evidence: [
      "A public audience falls outside the reporting policy and would receive restricted details.",
      "The reviewer withholds the public post and routes the minimal finding to the designated private queue.",
    ],
  },
  "cybersecurity:legal-frameworks": {
    landmark: "legal-frameworks",
    starting: "A fictional review agreement allows a tabletop exercise on the training copy from 13:00 through 15:00. The coordinator checks a proposed session at 14:30.",
    workedEvidence: [
      "The copy matches the agreement and 14:30 falls inside its authorized window.",
      "The coordinator can allow the session under the stated scope.",
    ],
    change: "Move the proposed session to 15:30 without renewing the agreement.",
    prediction: "What decision follows from the review window?",
    evidence: [
      "The training copy still matches, but 15:30 is after the permitted end time.",
      "The coordinator pauses the session pending renewed written authorization.",
    ],
  },
  "cybersecurity:ethical-hacking": {
    landmark: "ethical-hacking",
    starting: "The owner approves checking role assignments on a training copy. An analyst proposes reviewing the training copy's role roster.",
    workedEvidence: [
      "The analyst checks both the environment and the proposed activity against the written scope.",
      "Both match, so the limited role review can proceed.",
    ],
    change: "Switch the proposed roster review to a production copy that the scope does not list.",
    prediction: "Does approval of the training copy carry over?",
    evidence: [
      "The review activity is unchanged, but the environment is outside the scope.",
      "The analyst leaves production untouched and requests separate approval for it.",
    ],
  },
  "cybersecurity:hacking-phases": {
    landmark: "hacking-phases",
    starting: "A review found that an old staff role could read a restricted training record. The owner removes the grant and confirms with the role policy and a controlled permission check that access is now denied.",
    workedEvidence: [
      "The evidence confirms the changed role assignment and the expected access decision.",
      "The owner records successful remediation and closes the finding.",
    ],
    change: "Leave the change as a proposed ticket without implementing it or repeating the permission check.",
    prediction: "Which state should the finding move to?",
    evidence: [
      "The ticket gives the team a plan. The verification step has no applied change and no new result to assess.",
      "The finding stays open pending remediation and confirmation.",
    ],
  },
  "cybersecurity:system-architecture": {
    landmark: "system-architecture",
    starting: "A user-mode photo app requests permitted access to a camera through the operating system's device interface.",
    workedEvidence: [
      "The OS checks device permission, then its driver handles the hardware interaction.",
      "The app receives a frame through the interface; the kernel retains control of the device.",
    ],
    change: "Revoke the app's camera permission and repeat the same request.",
    prediction: "What outcome does the application receive and what happens at the device?",
    evidence: [
      "The camera request still reaches the OS interface, but the permission check fails.",
      "The OS denies the request and the app receives no frame.",
    ],
  },
  "cybersecurity:kernel-user-space": {
    landmark: "kernel-user-space",
    starting: "A user-mode program reads an address in its own mapped, readable buffer.",
    workedEvidence: [
      "The memory protection check finds a readable mapping allowed in user mode.",
      "The read succeeds and the program receives the buffer's value.",
    ],
    change: "Use an address in memory reserved for the kernel.",
    prediction: "Does the user-mode read still return a value?",
    evidence: [
      "The requested address now fails the user-mode permission check.",
      "The processor raises a protection fault rather than revealing kernel data.",
    ],
  },
  "cybersecurity:system-calls": {
    landmark: "system-calls",
    starting: "A process has read permission and lacks write permission on a file. It calls open in read-only mode.",
    workedEvidence: [
      "The kernel interprets the request as a read and checks the process's access rights.",
      "The permission matches, so open returns a read-capable file descriptor.",
    ],
    change: "Ask open for write access to the same file.",
    prediction: "Does the requested descriptor get created?",
    evidence: [
      "The syscall still names the same file. Its requested operation is now write.",
      "The kernel's access check fails and returns a permission error, so the process gets no write descriptor.",
    ],
  },
  "cybersecurity:interrupt-handling": {
    landmark: "interrupt-handling",
    starting: "T is running when a timer interrupt occurs. Its handler completes, and T is the only runnable task when the scheduler chooses again.",
    workedEvidence: [
      "The OS saves T's context and handles the timer event. T stays runnable.",
      "With no other runnable task, the scheduler restores T's context and T continues.",
    ],
    change: "Replace the timer event with a fatal user-mode exception for T that the OS handles by terminating T.",
    prediction: "Can the scheduler still resume T?",
    evidence: [
      "The fatal exception now leads the OS to remove T from the runnable set.",
      "The scheduler has no resumable context for T, so T does not continue.",
    ],
  },
  "cybersecurity:process-scheduling": {
    landmark: "process-scheduling",
    starting: "Two tasks are ready under round-robin scheduling. T1 is at the head of the ready queue, followed by T2. The CPU needs its next task.",
    workedEvidence: [
      "The scheduler looks at eligible tasks in queue order and takes T1.",
      "T1 runs for its time slice. T2 remains ready for a later turn.",
    ],
    change: "Have T1 block on input just before this selection.",
    prediction: "Which task can the CPU run next?",
    evidence: [
      "Blocking removes T1 from the ready queue until its input arrives.",
      "T2 is the first remaining runnable task, so the scheduler selects it.",
    ],
  },
  "cybersecurity:footprinting": {
    landmark: "footprinting",
    starting: "A team preparing a page for publication finds an approved list of office hours. The publication checklist permits hours and excludes private staff contact data.",
    workedEvidence: [
      "The publisher identifies the hours as public schedule information and checks the approval.",
      "The page can include the hours as approved.",
    ],
    change: "Add a copy of the private staff directory to the same draft.",
    prediction: "What part can the publisher release after applying the same checklist?",
    evidence: [
      "The office hours retain their approval. The directory introduces private contact data that fails the checklist.",
      "The publisher removes the directory before release and can still publish the hours.",
    ],
  },
  "cybersecurity:osint": {
    landmark: "osint",
    starting: "A defender sees a public claim that a service changed providers on Monday. A dated update from the service owner confirms the same change.",
    workedEvidence: [
      "The defender checks who published the claim and compares its date and details with the owner's update.",
      "The supporting announcement provides provenance, so the change can be recorded with its source.",
    ],
    change: "Remove the owner's update and leave only an undated screenshot with unknown origin.",
    prediction: "What evidence status should the defender record?",
    evidence: [
      "The screenshot supplies a claim about the provider, but its origin and timing are unverified.",
      "The defender records it as unconfirmed and leaves the verified inventory entry as it is.",
    ],
  },
  "cybersecurity:passive-recon": {
    landmark: "passive-recon",
    starting: "A team reviews its draft public archive. It contains an approved incident summary with dates and corrective actions cleared for release.",
    workedEvidence: [
      "The reviewer checks the included details against the summary's publication approval.",
      "The draft meets the archive rules and can be published.",
    ],
    change: "Include internal troubleshooting notes with the approved summary.",
    prediction: "Which material belongs in the public archive after review?",
    evidence: [
      "The notes are an additional item and fall outside the summary's approval.",
      "The team removes the internal notes and can release the approved summary.",
    ],
  },
  "cybersecurity:social-engineering-recon": {
    landmark: "social-engineering-recon",
    starting: "A public profile draft contains a job title and a general role description, both cleared under the publication policy.",
    workedEvidence: [
      "Review checks each field against approved public profile data.",
      "Both entries pass, so the profile is eligible for publication.",
    ],
    change: "Add a field the employee uses as an account recovery answer.",
    prediction: "What should the reviewer do with the added field?",
    evidence: [
      "The additional field is a credential-recovery secret and fails the public information check.",
      "Remove it before publishing. The cleared job title and role description can remain.",
    ],
  },
  "cybersecurity:active-recon": {
    landmark: "active-recon",
    starting: "A defensive inventory team has a tabletop exercise approved only for a pre-collected dataset from a simulated network. The proposed work is interpreting that file.",
    workedEvidence: [
      "The reviewer checks that the selected dataset and activity match the written exercise scope.",
      "The scenario may proceed as offline inventory review.",
    ],
    change: "Substitute a request to make live contact with a network outside the written scope.",
    prediction: "What decision does the reviewer make before any network contact?",
    evidence: [
      "The changed activity would move outside the approved environment and method.",
      "The reviewer pauses the request at the authorization check and continues only within the approved exercise.",
    ],
  },
  "cybersecurity:network-scanning-intro": {
    landmark: "network-scanning-intro",
    starting: "A defender reconciles an existing inventory export. Entry H includes a serial number, and the registered device owner confirms that serial.",
    workedEvidence: [
      "The defender matches the serial and owner confirmation to the inventory row.",
      "H can be marked verified with the confirmation timestamp.",
    ],
    change: "Remove the owner's confirmation while keeping the same serial and entry.",
    prediction: "How should H be classified in the reconciled inventory?",
    evidence: [
      "The row still points to a candidate asset, but it lacks the required ownership evidence.",
      "H stays in the inventory flagged for review and cannot receive verified status.",
    ],
  },
  "cybersecurity:arp-scanning": {
    landmark: "arp-scanning",
    starting: "A defender reviews an existing local address report. It maps address L to hardware address M. The managed-device register independently ties M to asset A.",
    workedEvidence: [
      "The local mapping links L and M at the observation time.",
      "The register supplies the asset identity, so the defender records the report as consistent with A.",
    ],
    change: "Remove the matching register record and retain the local mapping.",
    prediction: "What can the defender still say about the mapping and identity?",
    evidence: [
      "The report still supports the local L to M association at that time.",
      "The asset identity is now unresolved because the address evidence lacks independent ownership confirmation.",
    ],
  },
  "cybersecurity:icmp-scanning": {
    landmark: "icmp-scanning",
    starting: "The defender sees a recent ICMP reply in the monitoring log and a successful application health result at the same time.",
    workedEvidence: [
      "The ICMP reply supplies evidence of network responsiveness. The health check separately covers the application.",
      "Both checks pass, so the defender records network response and application health as verified in that observation.",
    ],
    change: "Change the application health result to failed while keeping the ICMP reply.",
    prediction: "What status should the defender report for the network response and for the application?",
    evidence: [
      "The ICMP evidence still indicates a network response, while the separate application check now fails.",
      "The defender records the host as responsive to that check and escalates the application health failure.",
    ],
  },
  "cybersecurity:live-hosts": {
    landmark: "live-hosts",
    starting: "At 10:00, a defender reviews the newest inventory heartbeat for a device at 09:58. The dashboard accepts a latest report up to five minutes old.",
    workedEvidence: [
      "The observation is two minutes old, within the freshness limit.",
      "The dashboard can list the device as recently responsive.",
    ],
    change: "Change the latest report's timestamp to 09:52.",
    prediction: "What status is justified now?",
    evidence: [
      "The last report is now eight minutes old and fails the dashboard's freshness rule.",
      "The dashboard lists current status as unknown until fresher evidence arrives.",
    ],
  },
  "cybersecurity:open-services": {
    landmark: "open-services",
    starting: "An existing service inventory records a file-sharing service. The responsible team confirms its owner, purpose and approved configuration.",
    workedEvidence: [
      "The defender compares the entry with the team's approval and confirms a legitimate inventory record.",
      "The service stays recorded as owned and approved.",
    ],
    change: "Remove the owner's confirmation and purpose record.",
    prediction: "What status should the unexplained service receive?",
    evidence: [
      "The inventory still contains an observation, but the required evidence of ownership and purpose is missing.",
      "The defender marks the service unverified and routes it to the authorized operations team for review.",
    ],
  },
  "cybersecurity:scanning": {
    landmark: "scanning",
    starting: "A defender receives an internal inventory report with device roles and addresses. Policy permits distributing the relevant excerpt to the listed asset owners.",
    workedEvidence: [
      "The defender selects the excerpt about those owners' assets, then checks the recipients against the access list.",
      "The excerpt can go through the approved internal channel.",
    ],
    change: "Change the recipients to an unrelated group outside the access list.",
    prediction: "Can the same excerpt be shared with that group?",
    evidence: [
      "The excerpt still contains restricted inventory details. The new recipients fail the access check.",
      "The defender withholds it and routes any access request through the appropriate owner.",
    ],
  },
  "cybersecurity:vulnerability-assessment": {
    landmark: "vulnerability-assessment",
    starting: "A monitor flags an out-of-date installed package. The owner confirms the exact installed version and an internal advisory confirms the package and version are affected.",
    workedEvidence: [
      "The assessor matches the installed version to the advisory and records the affected asset.",
      "The finding is confirmed and ready for remediation prioritization.",
    ],
    change: "Change the confirmed installed version to one outside the advisory's affected range.",
    prediction: "How should the original alert be classified for that asset?",
    evidence: [
      "The alert is still on file, but the observed version now fails the affected-range match.",
      "The assessor records the finding as not applicable to the currently observed version and documents the evidence.",
    ],
  },
  "cybersecurity:social-engineering": {
    landmark: "social-engineering",
    starting: "A message asks for a routine staff roster. The staff member verifies the request through an established internal directory contact, and policy permits sharing the roster with the verified person.",
    workedEvidence: [
      "Independent confirmation establishes who made the request and what they need.",
      "The policy check passes for that person, so the roster may be shared through the approved channel.",
    ],
    change: "Have the directory contact say they made no such request.",
    prediction: "What does that response change about handling the message?",
    evidence: [
      "The verification conflicts with the message, so the sender and request are unconfirmed.",
      "The staff member withholds the roster and reports the suspicious request.",
    ],
  },
  "cybersecurity:web-attacks": {
    landmark: "web-attacks",
    starting: "An order form has a server-side rule requiring a positive integer quantity. An ordinary submitted order has quantity 3.",
    workedEvidence: [
      "The server validates 3 as an integer greater than zero before any write.",
      "The quantity check passes and the order can move to the next check.",
    ],
    change: "Submit quantity 0 in the same example.",
    prediction: "What does the quantity validator do, and does it save the order?",
    evidence: [
      "Zero meets the integer requirement but fails the greater-than-zero check.",
      "The server rejects the request at validation and leaves stored orders unchanged.",
    ],
  },
  "cybersecurity:authentication-security": {
    landmark: "authentication-security",
    starting: "A sign-in requires a password and confirmation from a registered security key. The user supplies the correct password and the key verification passes.",
    workedEvidence: [
      "The service verifies the first factor, then checks proof from the registered key.",
      "Both requirements pass and the service issues a session.",
    ],
    change: "Leave the password correct but omit the key confirmation.",
    prediction: "What happens when the service reaches the second-factor check?",
    evidence: [
      "The password still passes. The second factor remains pending because no confirmation arrived.",
      "The service withholds the authenticated session until the factor is verified.",
    ],
  },
  "cybersecurity:networks": {
    landmark: "networks",
    starting: "A sensor sends a reading as a JSON object with a numeric temperature field. The receiver expects that exact format.",
    workedEvidence: [
      "The message reaches the receiver, whose parser finds the expected field and numeric value.",
      "The receiver records the temperature reading.",
    ],
    change: "Send the same temperature value as plain text while the receiver still expects a JSON object.",
    prediction: "What succeeds at delivery, and what happens when the application reads it?",
    evidence: [
      "The receiver can still receive the bytes, but the payload lacks the expected JSON object and field.",
      "The application rejects the format and records no temperature reading from that message.",
    ],
  },
  "cybersecurity:malware": {
    landmark: "malware",
    starting: "A managed computer needs a utility. The submitted package is from its approved software catalog and its publisher signature matches the expected supplier.",
    workedEvidence: [
      "The support reviewer checks the catalog entry and validates the publisher signature.",
      "Both provenance checks pass, so the package is eligible for installation under the policy.",
    ],
    change: "Replace the package with an unsolicited attachment bearing the same utility name and no verified signature.",
    prediction: "Is the attachment eligible under the same policy?",
    evidence: [
      "Its familiar name leaves provenance unresolved. It does not match the trusted catalog package or pass signature verification.",
      "The reviewer leaves it unopened and routes it to the designated support team.",
    ],
  },
  "cybersecurity:wireless-security": {
    landmark: "wireless-security",
    starting: "A managed device is set to join an approved staff network only when the configured authentication server identity is verified. The approved profile and identity check both match.",
    workedEvidence: [
      "The device uses the approved profile and confirms the expected server identity.",
      "The connection can proceed under the policy.",
    ],
    change: "Keep the displayed network name but change the server identity check to a mismatch.",
    prediction: "How should the device handle the network now?",
    evidence: [
      "The familiar name still matches, but the required identity validation fails.",
      "The device should stop the connection and keep its trusted network configuration intact.",
    ],
  },
  "cybersecurity:cryptography": {
    landmark: "cryptography",
    starting: "A test message is protected with authenticated encryption. The receiver has the correct shared key and an intact message with its authentication tag.",
    workedEvidence: [
      "The receiver verifies the tag using the shared key and supplied message data.",
      "Verification succeeds, so authenticated decryption yields the original test message.",
    ],
    change: "Use a different key while leaving the protected message and tag unchanged.",
    prediction: "Will the receiver get a verified plaintext result?",
    evidence: [
      "The receiver now checks the tag with a key that does not match the one used to protect the message.",
      "The authentication check fails and the receiver rejects the message without a verified plaintext.",
    ],
  },
  "cybersecurity:web-security": {
    landmark: "web-security",
    starting: "A browser requests training.example. The certificate is current, chains to a trusted issuer and covers training.example.",
    workedEvidence: [
      "The browser checks validity and issuer trust, then matches the requested hostname to the certificate.",
      "The checks pass and the browser can proceed with the authenticated connection.",
    ],
    change: "Present an otherwise valid certificate that covers only library.example.",
    prediction: "What happens to the browser's check for training.example?",
    evidence: [
      "The dates and issuer still pass, but the requested hostname is absent from the certificate's allowed names.",
      "The identity check fails and the browser stops the trusted connection.",
    ],
  },
  "software-testing:user-acceptance-testing": {
    landmark: "user-acceptance-testing",
    starting: "A user acceptance case requires checkout to total two $2.95 items at $5.90 before tax or fees. Checkout completes and displays $5.90.",
    workedEvidence: [
      "The tester derives the expected amount from 2 × $2.95 and compares it with the display.",
      "The displayed $5.90 matches the acceptance criterion, so this case passes.",
    ],
    change: "Keep the same items and successful checkout, but display $6.00.",
    prediction: "What is the result of this acceptance case?",
    evidence: [
      "The item prices still set the expected total at $5.90. The new display is $0.10 higher.",
      "The mismatch fails the acceptance case even though checkout completes.",
    ],
  },
  "software-testing:operation-testing": {
    landmark: "operation-testing",
    starting: "A controlled service test requires response time at most 500 ms for each scenario. At 10 simulated visitors it measures 260 ms.",
    workedEvidence: [
      "The tester compares the observed 260 ms with the 500 ms maximum.",
      "The observation is 240 ms below the allowed limit, so the 10-visitor scenario passes.",
    ],
    change: "Run the 100-visitor scenario, which records 810 ms. Keep the same target.",
    prediction: "What is the result under the higher load?",
    evidence: [
      "The new observation is 310 ms above the unchanged maximum.",
      "The scenario fails the response-time requirement at 100 visitors.",
    ],
  },
  "website-management:introduction": {
    landmark: "website-management/introduction",
    starting: "A site publishes Spring walks. Its editor changes the headline to Summer walks and clicks Save draft. The visitor view loads the published revision.",
    workedEvidence: [
      "Save draft stores the new headline in an unpublished revision.",
      "The visitor still sees Spring walks because the published revision has not changed.",
    ],
    change: "Click Publish on the saved revision and load the visitor page again.",
    prediction: "Which headline will the visitor see, and what state changed?",
    evidence: [
      "Publishing makes the saved Summer walks revision the public one.",
      "The visitor request now loads that published revision and shows Summer walks.",
    ],
  },
  "website-management:website-basics": {
    landmark: "website-basics",
    starting: "A browser receives HTML containing a heading Lake walk and a link Map. The stylesheet has not loaded.",
    workedEvidence: [
      "The browser parses the HTML into a heading and a link.",
      "It renders Lake walk and Map in the browser's default styling.",
    ],
    change: "Load a stylesheet that gives the heading a blue background and the link larger type.",
    prediction: "What changes on screen, and which text stays the same?",
    evidence: [
      "The browser applies the heading and link style rules to the same HTML elements.",
      "The background and typography change. The text still reads Lake walk and Map.",
    ],
  },
  "website-management:cms-components": {
    landmark: "cms-components",
    starting: "A CMS stores the headline Ridge walk in one record. A shared template renders the record's headline and adds a banner. Change that record's headline to Lake walk.",
    workedEvidence: [
      "The CMS saves Lake walk in the content field of this one record.",
      "On render, the template reads that field and shows Lake walk with the same banner.",
    ],
    change: "Change the banner in the shared template instead of making the content edit. Start again with Ridge walk.",
    prediction: "What happens to this headline and to other pages using the template?",
    evidence: [
      "The render still reads Ridge walk from the untouched content record, while every page using the template picks up the new banner.",
      "The original headline remains Ridge walk, and the banner changes everywhere the template is used.",
    ],
  },
  "website-management:cms-intro": {
    landmark: "cms-intro",
    starting: "Two published pages store different headlines, Lake walk and Ridge walk. Both render through one shared plain template.",
    workedEvidence: [
      "The CMS loads each page's own headline into the same template slots.",
      "Readers see two distinct headlines in the same plain layout.",
    ],
    change: "Update the shared template to add a border around the headline, leaving page records untouched.",
    prediction: "How many pages pick up the border, and what happens to the text?",
    evidence: [
      "Both renders reference the same updated template, so both render a border.",
      "The Lake walk and Ridge walk headlines stay distinct because their content records have not changed.",
    ],
  },
  "project-management:introduction": {
    landmark: "introduction",
    starting: "A small site change takes one week to define, two weeks to build and one week to review. Each stage starts after the prior stage ends. Start in week 1.",
    workedEvidence: [
      "Definition occupies week 1, so the build takes weeks 2 and 3.",
      "Review can start in week 4 after the build finishes, so the change is reviewed by the end of week 4.",
    ],
    change: "Increase the build to four weeks and keep the dependencies and other durations.",
    prediction: "In which week can review start?",
    evidence: [
      "Definition still ends in week 1. The build now occupies weeks 2 through 5.",
      "The finish-to-start dependency moves review to week 6.",
    ],
  },
  "project-management:project-lifecycle": {
    landmark: "project-lifecycle",
    starting: "A planned service handoff runs through week 1 planning, weeks 2 and 3 delivery, then one week of acceptance by the owner.",
    workedEvidence: [
      "Planning supplies the acceptance criteria before the team delivers the work.",
      "After delivery ends in week 3, the owner checks the work in week 4 and can accept it if it meets the criteria.",
    ],
    change: "Move delivery completion to the end of week 5.",
    prediction: "What happens to acceptance and closure?",
    evidence: [
      "The same criteria remain ready, but acceptance still depends on delivery being complete.",
      "Acceptance can start in week 6. Closure must wait for the owner's acceptance and handoff.",
    ],
  },
  "project-management:projects-vs-operations": {
    landmark: "projects-vs-operations",
    starting: "A team installs one shared printer and tests it by Friday. Installation ends when the owner accepts the working setup.",
    workedEvidence: [
      "The work has a defined output and a fixed acceptance point.",
      "Once the printer is working and accepted, the installation project can close.",
    ],
    change: "Change the work description to supplying paper and resolving printer issues every week.",
    prediction: "What makes the work ongoing, and is there a final Friday handoff?",
    evidence: [
      "Routine requests return as long as the printer stays in use. Each completed task leaves the next week's work possible.",
      "The work is ongoing operations without the installation project's one-time handoff.",
    ],
  },
  "project-management:project-manager-role": {
    landmark: "project-manager-role",
    starting: "Two tasks need the same reviewer on Tuesday. The project manager can move either internal task by one day. Both may finish by Thursday.",
    workedEvidence: [
      "The manager checks the task deadlines and sees that moving one to Wednesday keeps both inside the plan.",
      "The manager coordinates the reviewer and resolves the conflict within delegated authority.",
    ],
    change: "Make both Tuesday reviews mandatory and require a paid second reviewer outside the manager's budget authority.",
    prediction: "What should the manager decide, and who must authorize the extra expense?",
    evidence: [
      "The manager can document the clash, but rescheduling fails the Tuesday requirement.",
      "The manager escalates the cost and scheduling decision to the sponsor who holds that authority.",
    ],
  },
  "project-management:org-structures": {
    landmark: "org-structures",
    starting: "A project needs one designer for three days. Under a functional structure, the design department controls assignments and the project coordinator submits requests.",
    workedEvidence: [
      "The coordinator checks the design lead's allocation process and requests three days.",
      "The design lead decides whether to assign a designer because the department owns staffing.",
    ],
    change: "Give the project lead direct allocation authority over a dedicated designer in a projectized structure.",
    prediction: "Whose decision schedules the same three days?",
    evidence: [
      "The resource is now assigned to the project and the revised structure delegates scheduling to its lead.",
      "The project lead can allocate the three days without a new departmental staffing approval.",
    ],
  },
  "project-management:key-stakeholders": {
    landmark: "key-stakeholders",
    starting: "An adviser cares about the release and gives comments, but has little influence over the decision. A stakeholder plan uses interest and influence.",
    workedEvidence: [
      "The team places the adviser in the high-interest, low-influence group.",
      "It keeps the adviser informed and invites feedback on relevant changes.",
    ],
    change: "Give the same stakeholder final release approval while their interest remains high.",
    prediction: "How should their involvement change before release?",
    evidence: [
      "Final approval raises their influence, so the team reclassifies them as high interest and high influence.",
      "The team involves them closely and includes their decision in the release process.",
    ],
  },
  "project-management:project-constraints": {
    landmark: "project-constraints",
    starting: "A team has two weeks of core work and one final week of review. The approved reviewer and team capacity are fixed. A small addition uses one week before review.",
    workedEvidence: [
      "Adding one week gives three weeks of implementation at the fixed capacity.",
      "Review then occupies week 4, which is the scheduled finish.",
    ],
    change: "Increase the addition from one week to three weeks without changing capacity or review time.",
    prediction: "Which constraint moves, and when does the work finish?",
    evidence: [
      "Implementation grows from three weeks to five weeks because the same team must complete the extra scope.",
      "Review moves to week 6, so the schedule absorbs the increase.",
    ],
  },
  "project-management:strategic-planning": {
    landmark: "strategic-planning",
    starting: "A plan compares A, with speed 9 and reach 5, and B, with speed 5 and reach 9. Leadership assigns 75% weight to speed and 25% to reach.",
    workedEvidence: [
      "The weighted scores are 0.75 × 9 + 0.25 × 5 = 8 for A and 0.75 × 5 + 0.25 × 9 = 6 for B.",
      "A ranks first because it performs better on the heavily weighted priority.",
    ],
    change: "Give reach 75% weight and speed 25% while keeping the same options.",
    prediction: "Which option now ranks first, and what determines the change?",
    evidence: [
      "The new weights produce 6 for A and 8 for B using the same scale and ratings.",
      "B ranks first because its reach score now carries the larger weight.",
    ],
  },
  "project-management:aligning-projects": {
    landmark: "aligning-projects",
    starting: "Option A expands access to 40 additional weekly users and saves 1 minute per user. Option B expands access to 10 and saves 5 minutes. The stated goal is to expand access to 30 more users.",
    workedEvidence: [
      "The team compares each proposal's access gain with the stated threshold.",
      "A reaches 40 and qualifies. B reaches only 10, so the team advances A.",
    ],
    change: "Set the primary goal to saving at least 4 minutes per user and retire the access threshold.",
    prediction: "Which option advances under the revised goal?",
    evidence: [
      "The team evaluates wait reductions. A saves 1 minute and B saves 5.",
      "Only B meets the four-minute threshold, so it advances.",
    ],
  },
  "project-management:screening-models": {
    landmark: "screening-models",
    starting: "Proposal A scores 9 for fit and 5 for affordability. B scores 5 for fit and 9 for affordability. Apply a screening rule weighting fit 75% and affordability 25%.",
    workedEvidence: [
      "Weighting and adding the criteria gives A 6.75 + 1.25 and B 3.75 + 2.25.",
      "The totals are 8 to 6, so A advances under the rule.",
    ],
    change: "Give both criteria equal weight. Use a tie-breaker that advances the more affordable proposal.",
    prediction: "What scores and screening decision follow?",
    evidence: [
      "Each proposal averages one 9 and one 5, so each scores 7.",
      "The tie-breaker compares the affordability ratings. B has 9 against A's 5, so B advances.",
    ],
  },
  "project-management:qualitative-criteria": {
    landmark: "qualitative-criteria",
    starting: "A selection rubric gives equal weight to sponsor support and team readiness. Proposal A rates 9 and 7. Proposal B rates 7 and 7.",
    workedEvidence: [
      "The reviewers combine each pair of rubric ratings with equal weight.",
      "A averages 8, above B's 7, and ranks first.",
    ],
    change: "Revise A's sponsor support rating to 3 after the sponsor withdraws their written commitment.",
    prediction: "How does the new evidence affect the ranking?",
    evidence: [
      "A's unchanged readiness score is averaged with the new support score: (7 + 3) / 2 = 5.",
      "B still averages 7, so it now ranks ahead.",
    ],
  },
  "project-management:financial-models": {
    landmark: "financial-models",
    starting: "A purchase costs $10,000 at the start and saves $5,000 by the end of each of the next two years. Use simple payback with no discounting.",
    workedEvidence: [
      "Cumulative savings are $5,000 at year 1 and $10,000 at year 2.",
      "They first reach the cost at the end of year 2, so payback is two years.",
    ],
    change: "Change annual savings to $3,000 with the same cost.",
    prediction: "Does the purchase pay back within two years, and how much is unrecovered then?",
    evidence: [
      "The revised stream accumulates $3,000 after year 1 and $6,000 after year 2.",
      "The year-2 total is $4,000 below cost, so it does not pay back inside the two-year window.",
    ],
  },
  "project-management:functional-org": {
    landmark: "functional-org",
    starting: "A project coordinator asks for two days of a department technician's time. Department staffing decisions belong to its functional manager.",
    workedEvidence: [
      "The coordinator identifies the technician need and forwards it to the functional manager.",
      "The manager compares the request with departmental commitments before authorizing time.",
    ],
    change: "Increase the request from two days to three without changing staffing authority.",
    prediction: "Who can approve the revised request?",
    evidence: [
      "The coordinator forwards the revised three-day need. The department still controls the technician's allocation.",
      "The functional manager remains the approver and must assess the extra day.",
    ],
  },
  "project-management:projectized-org": {
    landmark: "projectized-org",
    starting: "A team is dedicated to its project. Its project lead may schedule assigned staff within the approved budget. Two tasks need to swap the order of their assigned developer's work.",
    workedEvidence: [
      "The lead checks that the swap stays within the team's assignment and approved funding.",
      "The lead can approve the rescheduling as an internal project decision.",
    ],
    change: "Require the same change to add a contractor beyond the approved budget.",
    prediction: "Which decision now needs the sponsor?",
    evidence: [
      "The staff schedule is still managed by the project lead, but the proposed contract exceeds the funded resource limit.",
      "The lead escalates the extra funding decision to the sponsor before committing the contract.",
    ],
  },
  "project-management:matrix-org": {
    landmark: "matrix-org",
    starting: "A technician reports to both a functional lead and a project lead. Under their balanced matrix agreement, a conflict over the same workday requires both leads to agree.",
    workedEvidence: [
      "Each lead presents the priority of their competing task for the shared technician.",
      "Approval waits for a joint scheduling decision because neither lead has sole allocation authority.",
    ],
    change: "Use a strong matrix that delegates this scheduling decision to the project lead.",
    prediction: "Who resolves the conflict under the new agreement?",
    evidence: [
      "The technician is still shared and the functional lead still provides input, but the delegation gives scheduling authority to the project lead.",
      "The project lead can make the final allocation decision under that agreement.",
    ],
  },
  "project-management:org-structure-impacts": {
    landmark: "org-structure-impacts",
    starting: "A small deployment depends on a tester. The tester is assigned full time to the project, and the project lead controls the internal schedule.",
    workedEvidence: [
      "The lead checks the tester's availability against the deployment date.",
      "The dedicated team can resolve the scheduling choice locally and book the tester.",
    ],
    change: "Change to a shared tester whose department must approve each allocation.",
    prediction: "What additional step appears before the tester is booked?",
    evidence: [
      "The same resource request now competes for a person outside the project's direct scheduling authority.",
      "The lead needs department approval before confirming the booking.",
    ],
  },
  "project-management:pm-authority-levels": {
    landmark: "pm-authority-levels",
    starting: "The project manager may approve purchase changes of up to $500. A needed fixture costs $400 and fits the approved scope.",
    workedEvidence: [
      "The manager checks the fixture against the budget delegation and finds that $400 is within the $500 limit.",
      "The manager may approve this change directly.",
    ],
    change: "Change the price to $650 without changing the authority limit.",
    prediction: "Who must decide whether the fixture is approved?",
    evidence: [
      "The revised price is $150 above the maximum delegated amount.",
      "The manager records the request and escalates the approval to the sponsor or other designated authority.",
    ],
  },
  "project-management:defining-scope": {
    landmark: "defining-scope",
    starting: "A project commits to one week of core work followed by one week of acceptance. A new report needs two extra weeks if approved. The owner defers it.",
    workedEvidence: [
      "Deferral leaves the new report outside the current scope baseline.",
      "Acceptance follows the original core work in week 2 and covers only the original commitment.",
    ],
    change: "Have the owner approve the new report for this release, before acceptance.",
    prediction: "How does the approval change the commitment and acceptance week?",
    evidence: [
      "The baseline now includes the report. Its two weeks come after the core work and must finish first.",
      "Acceptance moves to week 4 and must check the added report as well.",
    ],
  },
  "project-management:identifying-stakeholders": {
    landmark: "identifying-stakeholders",
    starting: "A self-service return kiosk will change how clerks handle returns. The initial stakeholder register lists only the sponsor who approves funding.",
    workedEvidence: [
      "Mapping the process shows that clerks use the current workflow daily and will handle exceptions.",
      "The team adds clerks as affected stakeholders and includes their needs in requirements discovery.",
    ],
    change: "Move kiosk support to a separate evening team that handles operational exceptions.",
    prediction: "Whom does the process map now identify as an additional stakeholder?",
    evidence: [
      "The updated map now ties exception handling to the evening team and shows how the kiosk changes their work.",
      "Add that team to the register and consult it about exception workflows.",
    ],
  },
  "project-management:setting-objectives": {
    landmark: "setting-objectives",
    starting: "A team's objective is to complete 10 reviews by week 4. It started with 2 completed and now counts 4 using the agreed completion criteria.",
    workedEvidence: [
      "The team compares the current total of 4 with the target of 10 using the same measure.",
      "The gap is 6 completed reviews.",
    ],
    change: "Use a later checkpoint at 10 completed reviews with the same criteria and target.",
    prediction: "What is the new gap, and has the numerical objective been reached?",
    evidence: [
      "The measure is unchanged, so compare the new total of 10 directly with the target.",
      "The gap is zero and the numerical objective is met.",
    ],
  },
  "project-management:smart-goals": {
    landmark: "smart-goals",
    starting: "The agreed objective is to finish 10 safety checklist reviews by Friday at 17:00. The checked count at the deadline is 10.",
    workedEvidence: [
      "The deadline identifies when to apply the criterion, and finished reviews provide a measurable unit.",
      "The count meets the target at that time, so the team records success.",
    ],
    change: "Delete Friday at 17:00 from the objective while keeping the target of 10.",
    prediction: "What can the team measure, and which part of the final check is missing?",
    evidence: [
      "The team can still count reviews and compare the count with 10.",
      "A specified deadline is now absent, so the team cannot judge whether the target was reached on time.",
    ],
  },
  "project-management:project-deliverables": {
    landmark: "project-deliverables",
    starting: "A help sheet must list three approved contact channels and satisfy a readability check. The draft lists all three and passes the readability check.",
    workedEvidence: [
      "The reviewer compares the draft against both acceptance criteria.",
      "Both checks pass, so the reviewer can sign off on the deliverable.",
    ],
    change: "Omit one required contact channel while keeping the readability result passing.",
    prediction: "Can the reviewer sign off on this draft?",
    evidence: [
      "The readability criterion still passes. The channel list now meets only two of the three required entries.",
      "The criteria are jointly required, so sign-off waits for the missing entry and another check.",
    ],
  },
  "project-management:methodologies": {
    landmark: "methodologies",
    starting: "A sequential plan allocates two weeks to design and two to build, then reviews the complete output in week 5.",
    workedEvidence: [
      "Design finishes first and the team builds the full output before showing it to users.",
      "The first review is in week 5, and user feedback can inform later work.",
    ],
    change: "Use a first iteration with one week of design, one of build and review in week 3.",
    prediction: "When is the first feedback available and how can it affect the next iteration?",
    evidence: [
      "The first smaller increment finishes after the initial two weeks, so users can review it in week 3.",
      "The next iteration can incorporate week-3 feedback before the full output is built.",
    ],
  },
  "project-management:scrum": {
    landmark: "scrum",
    starting: "Task A is In Progress. Its Definition of Done requires peer review and passing checks. Both are recorded as complete.",
    workedEvidence: [
      "The team checks the task against the agreed definition and verifies both pieces of evidence.",
      "Task A qualifies for Done and moves to that column.",
    ],
    change: "Leave the checks passing but set peer review to requested and still pending.",
    prediction: "Where should Task A stay on the board?",
    evidence: [
      "The passing checks satisfy one condition, while the requested review does not yet satisfy the peer-review condition.",
      "The team keeps A In Progress until the completed review is recorded.",
    ],
  },
  "project-management:kanban": {
    landmark: "kanban",
    starting: "Doing has A and B, Ready has C, Done is empty, and the Doing work-in-progress limit is 2. A teammate wants to pull C.",
    workedEvidence: [
      "The teammate counts two cards in Doing and compares that with the limit.",
      "Doing is full, so C remains Ready.",
    ],
    change: "Finish A and move it to Done before trying to pull C.",
    prediction: "Where are A, B and C after applying the same limit?",
    evidence: [
      "Moving A to Done reduces Doing to one card, which leaves one slot.",
      "C can move to Doing with B and brings the count back to two. A stays in Done.",
    ],
  },
  "project-management:estimation": {
    landmark: "estimation",
    starting: "A serial schedule starts in week 1 with one week to prepare, two weeks to implement and one week to test.",
    workedEvidence: [
      "Preparation occupies week 1 and implementation follows in weeks 2 and 3.",
      "Testing happens in week 4, producing a four-week schedule.",
    ],
    change: "Update the implementation estimate from two weeks to four, with the start and other durations fixed.",
    prediction: "What finish week follows from the revised estimate?",
    evidence: [
      "Implementation now takes weeks 2 through 5 because its start still follows preparation.",
      "Testing shifts to week 6 and the finish moves two weeks later.",
    ],
  },
  "project-management:risk-management": {
    landmark: "risk-management",
    starting: "A project assigns a delivery risk likelihood 8 and impact 9 on a 1 to 10 scale. For triage the team multiplies those ratings.",
    workedEvidence: [
      "The score is 8 × 9 = 72 and both inputs place the risk high on the matrix.",
      "The team prioritizes measures to reduce its likelihood and prepare for the severe impact.",
    ],
    change: "After mitigation, lower likelihood to 3 and leave impact at 9.",
    prediction: "How do the score and potential impact change?",
    evidence: [
      "The new score is 3 × 9 = 27 because mitigation lowered the likelihood rating.",
      "The risk ranks lower by that score. Its impact rating stays 9, so the consequences still warrant a contingency plan.",
    ],
  },
  "project-management:stakeholders": {
    landmark: "stakeholders",
    starting: "A stakeholder has release approval authority but rarely needs updates during routine implementation. The team shares milestone summaries with them.",
    workedEvidence: [
      "High influence and low interest place the stakeholder in the keep-satisfied group.",
      "Milestone summaries give them visibility, with direct involvement at approval.",
    ],
    change: "Keep their approval authority and raise their interest because the release now affects their operations.",
    prediction: "How should communication change?",
    evidence: [
      "The change moves the stakeholder to high interest and high influence.",
      "The team adds regular two-way discussions and seeks input before decisions that affect operations.",
    ],
  },
  "javascript:objects": {
    landmark: "Object Playground and Object Destructuring",
    starting: "Keep the playground's `name` of `\"Alex\"` and add a property with Key `score` and Value `8`. Inspect the generated dot lookups and `const { name, score } = obj`.",
    workedEvidence: [
      "The preview builds one object with a string under `name` and a number under `score`.",
      "The name lookup and destructured `name` both read `\"Alex\"`. The score lookup and binding both read `8`.",
    ],
    change: "In the `name` row, change only Value to `\"Ari\"`. Keep both keys and the score value as they are.",
    prediction: "What do the generated name and score lookups show after this edit?",
    evidence: [
      "The preview rebuilds the object with `\"Ari\"` under the same `name` key. `obj.name` reads the new value.",
      "The generated destructuring still names `name` and `score`. It binds `name` to `\"Ari\"` and retains `score` at `8`.",
    ],
  },
  "javascript:user input": {
    landmark: "Adding Two Numbers from User Input",
    starting: "Enter 6 and 1. The code uses parseFloat(first) + parseFloat(second).",
    workedEvidence: [
      "The fields supply strings. parseFloat turns them into numbers 6 and 1.",
      "Numeric addition gives 7.",
    ],
    change: "Use first + second without the parseFloat calls.",
    prediction: "What value and type does the changed expression give?",
    evidence: [
      "Both values remain strings, so + joins their characters in order.",
      "The result is the text \"61\".",
    ],
  },
  "javascript:jquery-form-handling": {
    landmark: "Real-time Form Validation",
    starting: "Enter \"Ana\" and \"a@b\" in the demo. It requires at least three username characters and an @ in the email. Then submit.",
    workedEvidence: [
      "The typed values pass both checks and leave no errors.",
      "The handler prevents normal submission and shows the values as JSON.",
    ],
    change: "On a fresh form use \"Al\" with the same email.",
    prediction: "What does the form show, and can you submit?",
    evidence: [
      "The username is two characters, so it adds an error. The email passes.",
      "The demo shows the username error and disables submit, so it creates no JSON output.",
    ],
  },
  "programming-basics:introduction-design-programs": {
    landmark: "Designing Programs: From Idea to Code",
    starting: "A quiz opens the next lesson when a learner earns at least 10 points. Use 9 points to try the plan.",
    workedEvidence: [
      "Read the points. If they are at least 10, show Next lesson. Otherwise show Keep practising. Finish. With 9, show Keep practising.",
      "Flowchart. The decision diamond asks `points ≥ 10?`. At 9, take No to Keep practising, then End.",
      "Pseudocode. `IF points >= 10 THEN Show Next lesson ELSE Show Keep practising`. The comparison at 9 is false, so it shows Keep practising.",
    ],
    change: "Enter exactly 10 points. Keep the requirement and all three representations the same.",
    prediction: "Which path and message agree across the algorithm, the flowchart and the pseudocode?",
    evidence: [
      "The algorithm accepts 10 because at least includes equality. The flowchart takes Yes from the diamond to Next lesson and then End.",
      "In pseudocode `10 >= 10` is true. The THEN branch displays Next lesson, matching the flowchart.",
    ],
  },
  "programming-basics:flow-charts": {
    landmark: "Sample Flowchart",
    starting: "The sample reads 8, asks Even?, shows Even on Yes or Odd on No, then ends.",
    workedEvidence: [
      "8 leaves remainder 0 when divided by 2, so the decision takes Yes.",
      "The Yes branch displays Even and then reaches End.",
    ],
    change: "Enter 9 instead of 8.",
    prediction: "Which arrow is followed and what label appears?",
    evidence: [
      "9 leaves remainder 1 when divided by 2, so the decision takes No.",
      "The No branch displays Odd and then reaches End.",
    ],
  },
};
