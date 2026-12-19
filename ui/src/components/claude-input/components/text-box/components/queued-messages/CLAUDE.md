# QueuedMessages

Messages you send while Claude works wait over the text box, and go in order once Claude is done, or all at once when you stop Claude (see "Stopping Claude while it works" in `src/components/claude-input/CLAUDE.md`). You can steer one into the turn Claude is on, edit it in the text box, delete it or drag it into another place. While Claude works, the send button queues a message, or with Ctrl/Cmd held, steers it, as Ctrl/Cmd+Enter does.

- As the user asked, folding the queue hides every message.
