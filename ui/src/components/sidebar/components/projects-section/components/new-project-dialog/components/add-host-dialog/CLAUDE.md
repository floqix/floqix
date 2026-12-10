# AddHostDialog

The Add a host popup, which Add a host… at the end of New project's Machine menu opens. From a design review, the user picked two tabs across its top, Existing host and New host:

- Existing host, a computer that already runs the app's container, takes only its IP address, as the user asked. The address names the host too, as the popup has no name field.
- New host walks through setting a computer up, as the user asked, in three numbered steps on one page: pick the system it runs, Linux, macOS or Windows; paste the snippet that shows for that system on it, which starts the container and prints the computer's IP address; and give that address. On Linux the snippet installs Docker first if it isn't there; a Mac or a PC needs Docker Desktop running.
- With a snippet showing, New host is taller than the popup, so its steps scroll under the tabs.

The snippets pull the image GitHub publishes, `ghcr.io/floqix/floqix:latest` (see "Versions" in `host/CLAUDE.md`, at the repository's root, which also says who can pull it), and start the container as `host/CLAUDE.md` does, so change the two together (`lib/hostSetup.ts`).
