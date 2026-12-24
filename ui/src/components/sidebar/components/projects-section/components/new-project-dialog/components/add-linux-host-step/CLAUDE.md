# AddLinuxHostStep

Add a host, a step of the New project dialog that adds an SSH host: a Linux host that the app reaches over SSH, where Claude runs directly, as you, with the host's own tools and files, rather than in a container. First it asks for the host's address, with the port its SSH server listens on, 22 unless it's another, and shows one command to run there. Then Connect sets the host up and shows how it goes.

- As the user asked, it asks for no username, as the command sets up the app's credentials on the host. The command runs a script from floqix.com with `sudo`, which creates a system user, `floqix`, that the app logs in as with its own SSH key. What the app runs there runs as whoever ran the command, so that's who Claude runs as (see "The script for Add a host" in `site/CLAUDE.md`, at the repository's root). It also leaves a one-time pairing code there, which the app reads as it first connects, to verify that it reached that host before it trusts its host key.
- As the user asked, it's for Linux alone, and the connection comes first, with everything else done over it, so that Claude on the local machine can fix a step that fails.
- The steps, in order: reaching the host, which says what may be wrong, and shows the command again, once five seconds have gone by without an answer; verifying the host; checking its operating system; installing Node.js, a copy of Floqix's own, in `~/.floqix`; installing the host server; installing Claude Code with Anthropic's installer, unless the user has it there; starting the host server, now and each time the host boots; and signing in to Claude, which the user does there by running `claude auth login`, as whoever Claude runs as, whom the step names, as Anthropic's terms keep sign-in in claude's own flow, while the app waits, and goes on by itself once they have. "On a Linux host" in `host/CLAUDE.md` says what this leaves on the host.
- The host is added once the app can run Claude there, which is before the sign-in, so it stays added whatever comes after. Adding a host again, at the same address and port, sets it up again and keeps it with its projects: that's how to update its host server, to set up a host that was added before the app could, or to have Claude run there as another user, by running the command as them. The chats begun as the first user can't go on then, as their sessions are that user's.
- When the host accepts no more connections for now, as some firewalls limit how many one machine makes, the step under way says so, and tries again after 30 seconds.
- It calls the host a host, as the design the user picked does, and never a container, which is the other kind New project adds (see `../add-host-step/CLAUDE.md`).
- In an app started with `--mock-hosts`, it sets up a mock host, whatever the address (see the `run-floqix` skill).

## How setup shows

From a design review, the user picked how setup shows from ten designs, each a page that played the same four cases, a new host, one already set up, a step that fails and a host that doesn't answer yet: design 2, Three chapters. The steps are told in three chapters, Connect, Install and Finish, one under another in the dialog. The chapter under way is open, with its steps, each with its mark, its line and how long it took, and a chevron that opens what it ran on the host; a finished chapter folds to one line of what it achieved, such as "Installed Node.js 24.24.0, the host server and Claude Code 2.1.353"; one still to come says what's in it. A chapter that waits on the user or failed opens by itself, with what to do: the command to run, with a copy button, or Try again and Fix with Claude. A line beside the buttons says where the setup is. Stop goes back to the fields, and once the host is ready, New project on the host goes on to a project there.

- In the design, signing in came before the host server was set to start at boot, which could end in a warning, as only an administrator may let a user's service run while they're logged out. The command the user runs does that part now, so the server starts first, and signing in, the one step that waits on the user, comes last.

## In New project

New project goes on to it from SSH host, in Add a container or host (see `../../CLAUDE.md`), and its Back and back arrow go back there.

- Fix with Claude shows only once New project gives it somewhere to go (`onFixWithClaude`), a chat on the local machine that works on the step, still to be designed. Until then a step that fails offers Try again alone.
