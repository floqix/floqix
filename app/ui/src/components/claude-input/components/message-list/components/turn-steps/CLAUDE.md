# TurnSteps

The steps Claude takes on the way to its answer, in the turn under way and in each one before it. Back-to-back tool calls fold into one line (see `components/step-run/CLAUDE.md`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `background-command-step-exited.png`: BackgroundCommandStep: the same once it has exited.
- `background-command-step-failed.png`: BackgroundCommandStep: the same once it has failed, its square red.
- `background-command-step-running.png`: BackgroundCommandStep: a command running in the background, with the last line it printed.
- `write-step-created.png`: WriteStep: a file Claude created, with how many lines it has, and its lines open.
- `write-step-diff.png`: WriteStep: a file Claude edited, with how many lines it added and deleted, and its diff open.
- `write-step-failed.png`: WriteStep: a change that failed, in red, with why.
- `write-step-running.png`: WriteStep: two changes waiting on your answer, each with its spinner.
- `write-step-stopped.png`: WriteStep: a write you denied, stopped.

## WriteStep: each file Claude changes

On a line of its own, such as "Edited src\notes.txt +1 −1", with its diff under it, open and never folded away. The line names the file by its path from the project's folder, or by its absolute path when the file is anywhere else or the chat is in no project.

- As the user asked, it shows a change as the Claude Code extension for VS Code does, open and in view. When the diff scrolls sideways, each added or removed line's band reaches as far as the longest line. An unchanged line drops its leading space, to line up with the changed ones, and the diff's scrollbar is thin and without a track, as the text box's is.
- Also as the user asked, the line names the file by its path. A long path wraps, as the extension wraps one, but onto as many lines as it needs, where the extension stops at two, so the file's name always shows.

## BackgroundCommandStep: each command Claude runs in the background

On its own rather than in a run, its row as a command's row is drawn, and under it a line with its square: "Running in the background" with the last line it printed, or how it ended and after how long, such as "Exited 1 after 13s". It stays in view under "Worked for", as a subagent does, and the line opens the command's card (see `src/components/claude-input/components/command-card/CLAUDE.md`).
