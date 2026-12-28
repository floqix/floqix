# HostsPage

The Hosts page, which the sidebar's Hosts row opens in the chat's place, as the Tasks row opens the Tasks page: your local machine and every container and SSH host the app has, in a table, a row to each, with its name, how it is, the version of its host server, and its sessions, counted by what Claude is doing in them. A click on a row opens the host's own page (see "A host's page" below). Reconnect gets a container or SSH host that Claude can't work on working again. Add opens New project's Add a container or host, and a row's ⋮ starts a project there or removes the container or host, which asks first.

- From a design review, the user picked this table over a card for each host, every session listed under its host, and a drawing of each host's memory. The review is in the commit that added it, `d3dd2d61`. A click on a name opened a panel beside the table then, with the host's sessions and projects, whose place the host's page has taken.
- Status says how each is in one word: Healthy, while everything that's checked there passes; Unhealthy, while the app can reach it, but something there keeps Claude from working, such as a full disk, or Claude being signed out; and Offline, while the app can't reach it. The Projects page's Host column says the same of each, as both take it from `HostAvailability`, in `src/lib/host-availability/`, which goes by the host's own health checks (see "How each host is" in `src/lib/CLAUDE.md`).
- Those words came with the host's page that the user picked. Before, as they had asked, a container or SSH host was Offline whatever was wrong with it.
- It's Connecting while the app tries to reach a host because you asked, and Checking until its first health checks have run. One whose host server is from before the health checks is only Connected, as that's all the app knows of it, or Unhealthy without Claude Code or a sign-in there.
- Reconnect, beside the status and on the host's page, is the one way to put right what the app can: a host it can't reach, one that was never set up, and one where Claude Code isn't installed or Claude's sign-in doesn't work. As the user asked, it has no UI of its own: it opens the steps that add a container or an SSH host again, with the address filled in (see "Reconnecting a container or host" in `src/components/host-setup-steps/CLAUDE.md`). What still works ticks itself off, and it stops at the step that needs you. The projects and sessions stay, even at a new address, which you type there. For anything else, such as a full disk, there's no Reconnect, as it would change nothing, and the host's page says what to do.
- The user picked that over ways to repair a host that each added UI. Over the chat, the sidebar and this page: a fix for each problem where it shows, a list of checks, a menu of repairs, and repairs the app makes by itself. On this page alone: Reconnect with the rest said in the unfolded row, in the panel, in a popover on the status, or in a menu beside it. Those reviews are in the commits that added them, `936da916` and `117ebd7f`, and the pick in `5e5b60c9`.
- A host's sessions aren't counted while it's offline, as the app can't tell then what Claude is doing in them.
- In a narrow window, the table leaves out Sessions, before Version.
- Version says which version of the host server each container and SSH host runs, the same numbers for both, as the user chose, and under one older than the latest, which floqix.com publishes, Update to opens a dialog that updates it, from the app wherever it can (see `components/update-host-dialog/CLAUDE.md`). A host whose host server is from before versions has an update too, and the local machine has no version, as it runs the app's own.
- From a design review, the user picked that, a count on the sidebar's Hosts row and a Version column, over a dot on the row with Update beside the status, and an arrow by the name with a panel. The review is in the commit that added it, `a9b84305`.
- As the user asked, a host too old for the app to connect to has no status of its own: it's Offline, with Reconnect, as any host the app can't connect to is, and the command there updates it.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `add-open.png`: Add, open on Add a container or host: Container or SSH host.
- `all-healthy.png`: the local machine and a container, both Healthy, the container on the latest version.
- `host-actions-menu-open.png`: HostActionsMenu: an SSH host's ⋮ menu open on its row, with New project and Remove host.
- `local-machine-alone.png`: the Hosts page with the local machine alone, Healthy, and Add.
- `narrowest.png`: in the narrowest window: a long name cut short, Reconnect under Offline, Version and Sessions left out.
- `offline.png`: a container Offline, with Reconnect, and no version.
- `reconnect-host-dialog-command.png`: Reconnect on an SSH host it couldn't reach by itself: the command to run there, waiting for the host server.
- `reconnect-host-dialog-installed.png`: Reconnect once it has installed Claude Code by itself, waiting for the sign-in.
- `reconnect-host-dialog-sign-in.png`: Reconnect (ReconnectHostDialog) on a container where Claude is signed out: the steps done again, down to Sign Claude in.
- `reconnect-host-dialog-signed-in.png`: Reconnect once Claude is signed in again, with Done.
- `search-no-match.png`: a search that finds no host, saying so, with Clear search.
- `searched.png`: the table searched for "build", down to an offline SSH host.
- `sessions-counted.png`: in a wide window, Sessions counting the local machine's: one that stopped on an error and two unread.
- `unhealthy-with-update.png`: a container Unhealthy, with Reconnect, and Update to 1.6.7 under its older version; the search button beside Add.

## A host's page

A click on a host's row opens it in the table's place, for the local machine too, and Hosts, over it, goes back to the table as you left it. It has what the row says of the host itself, its name, kind and address, status and version, and under that everything that's checked of it, one by one and always in the same place, in three groups named for what needs it:

- Floqix: the app's connection to it, and its host server.
- Claude: Claude Code, its sign-in, with the account, and whether the Claude API can be reached from there.
- Machine: how much of its disk is free, how much memory is available, and whether new processes start and exit.

What fails is red where it stands, with why under it, in the words of what ran into it, such as ssh's, and what to do about it, with Reconnect where that does it.

- From a design review, the user picked this page, with everything on it at once, over one that starts with a sentence on what's wrong and folds away what passed; one with a tab each for its health, its sessions and its projects; and the table's panel with the checks in it. The review is in the commit that added it, `41ffbe4a`.
- As they then asked, it has only the host's own stats: in the review, its sessions and projects were on it too, under the checks.
- The host checks itself as its page opens, and with Check again, rather than when it next would by itself. That tries to reach it too, while the app can't.
- The local machine has no Connection, as it needs none, and no Memory, as only Linux says how much is available.
- A host server from before the health checks, or from before it said what each of them found, can't fill the page in: it says so, with the update that puts that right. Until then, each check says only Passed, Failed or Not checked, but for Claude Code and its sign-in, which the app asks after itself.
- The CPU isn't on it, as the host server doesn't report it.
