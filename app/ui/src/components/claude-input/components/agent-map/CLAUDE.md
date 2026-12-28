# AgentMap

The chat's map of its subagents, which the agents pill under the text box opens (see `../text-box/CLAUDE.md`), drawn as the Claude Code extension for VS Code draws its agent map, as the user asked. It's a dialog titled "Agent map": the conversation's row on the left, the subagents Claude started to its right, and those a subagent started to that one's right, joined by hairlines. Each row has a dot in its state's colour and its name, and under them how long it has worked and the tokens it has used, counting up while it works; the conversation's says how full its context window is. Those at work come first, then those that failed, then the rest, the last to end first.

Clicking a row opens its card over the map, with a back arrow before its title, and the ✕, which closes the map too. A subagent's card says its state, type and model, whether it works in the foreground or the background, who started it, and its figures; what it's doing now, why it failed, or its report once it finished; its prompt and its tool calls, each folding away; and "Open transcript", which shows its steps as the conversation does, and, while it works, "Stop agent". The conversation's card says how many subagents it has started, and how many are in each state.

- The Claude Code extension for VS Code: it isn't open source, so we take only its look and how it works, never its code. Its page is `webview/index.js` and `webview/index.css` in its folder under `~/.vscode/extensions/` (read at version 2.1.332): the dialog titled "Agent map", the `_iHnHpw` classes for its rows, lines and cards, and the cards it opens over the map.
- Where we differ from the extension: the dialog, its buttons and its back arrow are the app's (see `Dialog`), with the app's colours and text styles; a card keeps the ✕ beside its back arrow, as every dialog in the app has one, where the extension's has only the arrow; the rows are 220px wide, and the conversation's 240px, where the extension's are 300px and 320px, to fit our dialog; the line down the side of a row's subagents is unbroken, where the extension leaves it open between them; the conversation's row and card don't name the model; a subagent's transcript is its timeline from the conversation (see `../agent-step/CLAUDE.md`), so a subagent in the background, or one that a subagent started, shows only its call there; and nothing says that a subagent waits for your permission, as the app can't tell which one asks.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `agent-card-failed.png`: AgentCard over the map: a subagent that failed, saying why, its prompt folded and its tool calls open.
- `agent-card-finished.png`: AgentCard over the map: a finished subagent's facts, its prompt folded and its tool calls open, and Open transcript.
- `agent-card-transcript.png`: AgentCard showing the subagent's transcript, its steps as the conversation draws them.
- `agent-card-working.png`: AgentCard over the map: a subagent at work, its figures masked, with the call it waits on, its prompt and its tool calls open, and Open transcript and Stop agent.
- `one-working.png`: the conversation's row and the subagent it started, both at work, their dots green and the subagent's figures masked.
- `session-card.png`: SessionCard over the map: the conversation's state and context, and how many subagents are in each state.
- `two-failed.png`: the conversation's row and the two subagents it started, both failed, their dots red.
- `two-subagents.png`: the conversation's row and the two subagents it started, both finished.
