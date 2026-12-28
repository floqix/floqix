# AgentStep

Each subagent Claude starts, drawn as the Claude Code extension for VS Code draws one, as the user asked. It sits on a timeline whose dots blink while a step runs and turn green once it went fine, or red when it failed. First comes "Agent:" and the description Claude gave it, with its prompt in a box under "IN", cut to about three lines until you click it. Under it come the subagent's own calls as it makes them, each titled and drawn as the extension draws that tool, such as a command with its IN and OUT, or "Glob" with "Found 7 files" under it, which opens onto them. It stays in view once Claude answers. A subagent that runs in the background, or one that a subagent started, shows only its call, as in the extension.

A subagent in the background has a line under its box, with its dot, saying it's working in the background and on what, or how it ended. It works on after Claude's turn ends, and the line, the agents pill and the agent map show it at work, in green, until claude says it has ended. A chat that opens on a subagent that was at work when the app closed shows it stopped, as it ended with the app.

- The Claude Code extension for VS Code: it isn't open source, so we take only its look, never its code. Its page is `webview/index.js` and `webview/index.css` in its folder under `~/.vscode/extensions/` (read at version 2.1.332): the Agent tool's renderer (`name="Agent"`) and the base class it extends, `.timelineMessage` for the dots and line, `.toolBody` for the box, and `.secondaryLine` for the line under a title.
- Where we differ from the extension: a subagent's calls sit together under it, where the extension shows each call where it comes in the conversation, so two subagents' calls mix there; a cut-off box opens in place, where the extension opens it in an editor tab; and the colours, fonts, text sizes and diff are the chat's own. There's no "Run in background" under a subagent at work, which the extension has.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `background-failed.png`: a subagent in the background that failed, saying so under its prompt.
- `background-finished.png`: a subagent in the background that has finished, saying so under its prompt.
- `background-working.png`: a subagent at work in the background, saying what it does, its dot green.
- `every-kind-of-step.png`: a subagent's timeline with each kind of step it can take, the last one failed.
- `foreground-failed.png`: a subagent in the foreground that failed, its dot red, with why under OUT, then the call it made.
- `foreground-with-calls.png`: a subagent in the foreground: its call with its prompt under IN, then the two calls it made.
- `foreground-working.png`: a subagent at work in the foreground, its dot grey: a call that's done, its dot green, and the one it waits on.
