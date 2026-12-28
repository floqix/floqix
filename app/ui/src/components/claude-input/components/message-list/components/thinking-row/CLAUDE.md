# ThinkingRow

"Thinking", with its dots and timer, at the end of the conversation while Claude works on a reply. While Claude runs a tool, it names that step instead ("Reading a.ts"), and for a moment once it's done ("Read a.ts"), before the step moves up into the conversation. It never names a subagent or a step one takes, as those show in the conversation as they come (see `src/components/claude-input/components/agent-step/CLAUDE.md`).

- As the user asked, a file Claude changes is named by its path from the project's folder ("Editing src\a.ts"), as its line in the conversation names it. A long path wraps, as in the Claude Code extension for VS Code, and the row grows a line at a time. Every other step's name is still truncated with an ellipsis.
- Not built yet: opening the row onto the running step's command.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `running-a-command.png`: the command that Claude runs, by its description (its time masked).
- `thinking.png`: Thinking, before Claude's first step (its time masked).
