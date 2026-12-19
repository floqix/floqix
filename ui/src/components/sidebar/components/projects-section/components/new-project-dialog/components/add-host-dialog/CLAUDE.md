# AddHostDialog

The Add a host popup, which Add a host… at the end of New project's Machine menu opens. From a design review, the user picked two tabs across its top, Existing host and New host:

- Existing host, a computer that already runs the app's container, takes only its IP address, as the user asked. The address names the host too, as the popup has no name field.
- New host walks through setting a computer up, as the user asked, in three numbered steps on one page: pick the system it runs, Linux, macOS or Windows; paste the snippet that shows for that system on it, which starts the container and prints the computer's IP address; and give that address. On Linux the snippet installs Docker first if it isn't there; a Mac or a PC needs Docker Desktop running.
- With a snippet showing, New host is taller than the popup, so its steps scroll under the tabs.
- As the user asked, a snippet shows over several lines but goes on the clipboard as one, from its copy button or as a copy of what's selected in it: many terminals stop to ask before they paste a line break, as Windows Terminal does in PowerShell, and some ask about one at the end, a tab or another control character too, so what's copied has none. Two ask anyway: elementary OS's Terminal at any `sudo`, `|` or `;`, so at any snippet that needs root, and ConEmu at more than 200 characters, which the Windows snippet is.

## Checking the host before it's added

As the user asked, Add host checks that the app can reach the host before it adds it, and from a design review, the user picked how: on the button. It turns into a spinner and Connecting…, and a line beside the buttons says each step as it comes: reaching the computer, signing in over SSH, then finding the app's container. Cancel turns into Stop. Once the host answers, the button says Connected for a moment, then both popups close and the host's row in the sidebar lights up, with focus on it (see `ProjectsSection`). When it doesn't, the button says Try again, and the line says what went wrong, in red, and what to do.

- For now the app reaches a host over SSH, with your own login, as `host/CLAUDE.md` plans: few computers are set up for that (an SSH server, a login with a key, and Docker for that login), so most checks fail at their first or second step. As the user asked, the experience came first, and how the app connects to a host may change.
- Started with `--mock-hosts`, the app's check passes every step after a moment without running ssh, for trying what comes once a host is reached.

The snippets pull the image GitHub publishes, `ghcr.io/floqix/floqix:latest` (see "Versions" in `host/CLAUDE.md`, at the repository's root, which also says who can pull it), and start the container as `host/CLAUDE.md` does, so change the two together (`lib/hostSetup.ts`).
