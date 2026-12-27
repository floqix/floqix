# TurnMinimap

The conversation's scrollbar: a tick for each turn. Pointing at one shows that turn's message and the start of its reply, and pressing it brings that message into view, where your latest message sits at the end of the conversation.

- As the user asked, a press takes you to the turn's message rather than centring the whole turn, which would leave a long turn's message off screen.
- Also as the user asked, it stays in view when the chat narrows, such as when the side panel opens: the chat keeps room for it at its right, and the conversation's column narrows instead.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `preview.png`: pointing at a tick shows its turn's message and the start of its reply.
- `three-turns.png`: the conversation's scrollbar with a tick for each of three turns, the first the current one.
