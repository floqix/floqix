# AgentStep

Each subagent Claude starts, on a timeline, as the user asked, whose dots blink while a step runs and turn green once it went fine, or red when it failed. First comes "Agent:" and the description Claude gave it, with its prompt in a box under "IN", cut to about three lines until you click it. Under it come the subagent's own calls as it makes them, each titled and drawn by its tool, such as a command with its IN and OUT, or "Glob" with "Found 7 files" under it, which opens onto them. It stays in view once Claude answers. A subagent that runs in the background, or one that a subagent started, shows only its call.

A subagent in the background has a line under its box, with its dot, saying it's working in the background and on what, or how it ended. It works on after Claude's turn ends, and the line, the agents pill and the agent map show it at work, in green, until claude says it has ended. A chat that opens on a subagent that was at work when the app closed shows it stopped, as it ended with the app.

- A subagent's calls sit together under it, rather than where each comes in the conversation, so two subagents' calls don't mix.
- A cut-off box opens in place.
- The colours, fonts, text sizes and diff are the chat's own.
- There's no "Run in background" under a subagent at work.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `background-failed.png`: a subagent in the background that failed, saying so under its prompt.
- `background-finished.png`: a subagent in the background that has finished, saying so under its prompt.
- `background-working.png`: a subagent at work in the background, saying what it does, its dot green.
- `every-kind-of-step.png`: a subagent's timeline with each kind of step it can take, the last one failed.
- `foreground-failed.png`: a subagent in the foreground that failed, its dot red, with why under OUT, then the call it made.
- `foreground-with-calls.png`: a subagent in the foreground: its call with its prompt under IN, then the two calls it made.
- `foreground-working.png`: a subagent at work in the foreground, its dot grey: a call that's done, its dot green, and the one it waits on.
