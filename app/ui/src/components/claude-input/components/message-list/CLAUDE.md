# MessageList

The conversation in a chat: each message you send, the steps Claude takes on the way to its answer as they come in, and the answer. It parks the message you send near its top, and while you're at its end, follows what comes in until you scroll away. Its edges fade.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `jump-to-latest.png`: JumpToLatest: the round arrow over the end of the conversation once you've scrolled up from it.
- `reply.png`: a message and Claude's reply, with how long Claude worked over it.
- `steered.png`: a queued message steered into the turn under way, answered right after it.
- `steps-open.png`: the steps Claude took, open under how long it worked, one of them open on what it read.
- `waiting-row-next-in-line.png`: WaitingRow: next in line, under the project's limit, with Start now and Change limit.

## WaitingRow: what shows while the session waits its turn

Where "Thinking" would be, the hourglass that the session's row in the sidebar has, where the session is in line and why it waits, such as "Next in line · Website runs at most 1 concurrent session". After them, Start now runs it at once, past the limit, and Change limit opens the project's settings on it. Once you've answered what Claude asked, it says "Next in line with your answer". When a session waits, and what for, is in "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`.

## JumpToLatest: the button that takes you back to the latest message

It shows while you've scrolled away from it.
