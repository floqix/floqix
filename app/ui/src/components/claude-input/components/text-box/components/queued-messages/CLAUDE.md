# QueuedMessages

Messages you send while Claude works wait over the text box, and go in order once Claude is done, or all at once when you stop Claude (see "Stopping Claude while it works" in `src/components/claude-input/CLAUDE.md`). You can steer one into the turn Claude is on, edit it in the text box, delete it or drag it into another place. While Claude works, the send button queues a message, or with Ctrl/Cmd held, steers it, as Ctrl/Cmd+Enter does. While the session waits its turn to run, it queues a message behind the one that waits (see "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`).

- As the user asked, folding the queue hides every message.
- As the user asked of a session cut off or stopped by a problem, the queue doesn't go on by itself once Claude's answer is an error: it waits until you've sent your next message, which goes first rather than joining the queue, and goes on once Claude has answered it, so the session keeps its red alert until you've picked the session up again (see "When a session is cut off" in `src/components/claude-input/CLAUDE.md`).
- The queue is kept with the session's conversation, so it comes back when the app reopens, and waits as above if the app was closed on Claude's work.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `dragged.png`: the second message on its way to the first place, dragged by its handle.
- `editing.png`: while the first is edited in the text box, which it says.
- `folded.png`: folded to how many wait.
- `held-after-a-problem.png`: a message held after Claude ran into a problem, with no Steer.
- `two-waiting.png`: two messages waiting, the first with Steer, each with Edit, Delete and its drag handle.
