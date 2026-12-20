# CommandCard

A command Claude ran in the background, in a popup, as a subagent's card is drawn over the agent map: titled with its square and its description, with its state and time and who started it under the title. Under them is the end of what it has printed, read each second while it runs and following as it prints, then Copy command and, while it runs, Stop command.

- It opens over the popup of the chat's commands (see `../commands-dialog/CLAUDE.md`), with a back arrow, or from a command's line in the conversation, on its own. Either way it has the ✕, as every popup does.
- Its output comes from the claude that ran the command, so once the app has restarted, the card says the output isn't available.
