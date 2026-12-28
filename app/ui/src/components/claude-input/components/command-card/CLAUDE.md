# CommandCard

A command Claude ran in the background, in a dialog, as a subagent's card is drawn over the agent map: titled with its square and its description, with its state and time and who started it under the title. Under them is the end of what it has printed, read each second while it runs and following as it prints, then Copy command and, while it runs, Stop command.

- It opens over the chat's commands dialog (see `../commands-dialog/CLAUDE.md`), with a back arrow, or from a command's line in the conversation, on its own. Either way it has the ✕, as every dialog does.
- Its output comes from the claude that ran the command, so once the app has restarted, the card says the output isn't available.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `failed.png`: a command that failed, over the commands dialog, with its exit code, how long it ran and what it printed.
- `output-tail.png`: OutputTail: the command line, over the end of what it printed.
- `running.png`: a command at work over the commands dialog, with what it has printed, Copy command and Stop command (its time masked).
