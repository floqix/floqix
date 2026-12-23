# QueuedMessages

Messages you send while Claude works wait over the text box, and go in order once Claude is done, or all at once when you stop Claude (see "Stopping Claude while it works" in `src/components/claude-input/CLAUDE.md`). You can steer one into the turn Claude is on, edit it in the text box, delete it or drag it into another place. While Claude works, the send button queues a message, or with Ctrl/Cmd held, steers it, as Ctrl/Cmd+Enter does.

- As the user asked, folding the queue hides every message.
- The queue is kept when the app closes: as the user asked of a session cut off for a reason you didn't mean, the messages waiting then go back in the text box when it reopens, as one message, for you to send when you choose, rather than going by themselves (see "When a session is cut off" in `src/components/claude-input/CLAUDE.md`).
