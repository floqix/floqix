# UpdateHostDialog

The dialog that Update to, under an older version in the Hosts page's table, opens: it updates that container or SSH host to the latest version of the host server. As the user asked, you do it from the app, rather than go back to the host to run a command, wherever the app can:

- A remote container or an SSH host updates itself once you click Update. The app asks its host server to, over the connection it has to it (see "Updating itself" in `app/host/CLAUDE.md`, at the repository's root), and shows the two steps, installing the version and restarting the host server, until it has connected to the host again, on that version.
- The container on the local machine, the app updates, as it can reach Docker there: it downloads the latest image, and recreates the container from it. When the container has a folder mounted, the app looks for that first, as the new one gets it too. If it's gone, the update fails there and leaves the container as it is, where Docker Desktop on Windows would mount an empty folder instead. Another folder is entered where the container was added, so what the step says to do points there.
- Where the app can't, the dialog shows the command that added the host, which updates it too, and waits for the host to come back. That's so for a host server from before it could update itself, which needs the command once, and for a host that's offline. The command also shows when an update fails, or when the host hasn't come back a minute after it restarted.

No host updates by itself, as updating stops Claude there. So the dialog first says what it stops, with a warning while Claude is working there, or a command or subagent it started works on in the background, even in a session that stopped on an error, and what it keeps. What Claude installed in a container with `sudo` is lost only when the container is recreated, as on the local machine, or by the command.

You can close the dialog while a host updates itself, as that goes on there, but not while the app recreates the container on the local machine.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `command-ssh-host.png`: an SSH host whose host server can't update itself yet: the command to run there (masked), waiting for it to restart.
- `in-place-failed.png`: a remote container that couldn't update itself: why, Try again, and the command that updates it instead (masked).
- `in-place-while-claude-works.png`: Update on a remote container, warning that Claude is working in a session there, with what it keeps.
- `local-folder-gone.png`: the container on the local machine, whose mounted folder is gone: the steps open, with what to do and Try again, and nothing updated.
- `local-up-to-date.png`: the container on the local machine, updated by the app, up to date, with Done.
- `updated-in-place.png`: the SSH host up to date on version 1.6.7, with Done.
- `updating-in-place.png`: an SSH host updating itself: Installing version 1.6.7, 0 of 2 steps done, with Close.
