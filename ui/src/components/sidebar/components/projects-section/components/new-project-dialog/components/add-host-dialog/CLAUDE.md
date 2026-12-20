# AddHostDialog

The Add a host popup, which Add a host… at the end of New project's Machine menu opens. From a design review, the user picked two tabs across its top, Existing host and New host:

- Existing host, a computer that already runs the app's container, takes one thing, as the user asked: `localhost` for the container on this computer, or the line its snippet printed on another. The first address names the host too, as the popup has no name field.
- New host walks through setting a computer up, as the user asked, in three numbered steps on one page: pick the system it runs, Linux, macOS or Windows; paste the snippet that shows for that system on it, which starts the container, lets the app in and prints a line; and paste that line back. On Linux the snippet installs Docker first if it isn't there; a Mac or a PC needs Docker Desktop running, a Mac Remote Login on, and on a PC the snippet turns on its SSH server.
- With a snippet showing, New host is taller than the popup, so its steps scroll under the tabs.
- As the user asked, a snippet shows over several lines but goes on the clipboard as one, from its copy button or as a copy of what's selected in it: many terminals stop to ask before they paste a line break, as Windows Terminal does in PowerShell, and some ask about one at the end, a tab or another control character too, so what's copied has none. Two ask anyway: elementary OS's Terminal at any `sudo`, `|` or `;`, so at any snippet that needs root, and ConEmu at more than 200 characters, which the Windows snippet is.

## Checking the host before it's added

As the user asked, Add host checks that the app can reach the host before it adds it, and from a design review, the user picked how: on the button. It turns into a spinner and Connecting…, and a line beside the buttons says each step as it comes: for the container on this computer, finding it; for a host on another, reaching it, then signing in over SSH. Cancel turns into Stop. Once the host answers, the button says Connected for a moment, then both popups close and the host's row in the sidebar lights up, with focus on it (see `ProjectsSection`). When it doesn't, the button says Try again, and the line says what went wrong, in red, and what to do.

- As the user asked, it takes no relay: the app reaches the container on this computer with `docker exec` itself, and a host on another computer over SSH, which a host on the internet, such as on AWS, already has open.
- The user picked SSH with a key of the app's own over the container taking connections on a port of its own, after a security review. The app makes its key once, in its data folder, and the snippet lets it in to the app's connect command alone: the key's line has `restrict` and a `command`, so it can't open a shell, a terminal or a tunnel, and on Linux it runs docker through sudo, with a rule for that one command rather than the `docker` group. The app signs in with that key alone, reading none of your SSH settings, and trusts only the SSH key in the line you pasted, which the snippet read on the host itself.
- The line holds the address on the host's own network and the one the internet sees, and the app signs in at whichever answers first.
- Started with `--mock-hosts`, the app's check passes every step after a moment without running docker or ssh, for trying what comes once a host is reached.

The snippets pull the image GitHub publishes, `ghcr.io/floqix/floqix:latest` (see "Versions" in `host/CLAUDE.md`, at the repository's root, which also says who can pull it), and start the container as `host/CLAUDE.md` does, so change the two together (`lib/hostSetup.ts`).
