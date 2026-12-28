# StepRun

Back-to-back tool calls folded into one line that sums them up, such as "Read 3 files · Searched for 2 patterns", which opens onto a row for each call, with a call that failed kept in view under it. A call's row says what it did and to what, and opens onto the command and what it printed, or what the tool was given and answered.

- A command is named by the description Claude gives it, rather than by reading the command line. And as the user asked, a call that starts a subagent isn't one of a run's rows: it's drawn on its own, as the Claude Code extension for VS Code draws it (see `src/components/claude-input/components/agent-step/CLAUDE.md`).
- Not built yet: groups of similar calls inside an open run, repeated commands drawn as one row, the path in full in a tooltip on a shortened target, and colouring a tool's input as JSON.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `folded.png`: a run of calls folded into one line that sums them up.
- `open.png`: a run of calls open onto a line for each, saying how many exited with an error code, and which.
