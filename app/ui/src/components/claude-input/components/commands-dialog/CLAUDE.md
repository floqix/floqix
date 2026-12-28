# CommandsDialog

The dialog that lists the commands Claude ran in the background in the chat, which the commands pill under the text box opens (see `../text-box/CLAUDE.md`), as the agents pill opens the agent map. It's titled "Background commands", with a row for each command: its square and the description Claude gave it, its state and how long it has run, counting up while it runs, its command line, and while it runs, the last line it printed. Those running come first, then those that failed, then the rest, the last to end first.

Clicking a row opens the command's card over the dialog (see `../command-card/CLAUDE.md`), with a back arrow before its title and the ✕, which closes the dialog too.

- The user picked this from a design review of four ways to show commands in the background: a pill and dialog of their own, built as the agents pill and the agent map are, so the two read as a pair. The Claude Code extension for VS Code lists its background commands under the agent map's tree instead, and its pill counts them only while no subagent works.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `one-exited.png`: one command that has exited, with its code, how long it ran and its command line.
- `one-failed.png`: one command that failed, its square red, with its exit code, how long it ran and its command line.
- `one-running.png`: one command running, its square green, with its command line and the last line it printed (its time masked).
