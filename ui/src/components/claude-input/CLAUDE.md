# ClaudeInput

A chat with Claude: the conversation, and the text box under it, which sits in the middle of the panel until the first message.

- When Claude is done and waits for you, it says so, for the notifications noted in `src/components/sidebar/CLAUDE.md`.
- Forking the conversation at a reply, or where you stopped Claude, and rolling it back to before one, are noted in `components/message-list/components/reply-actions/CLAUDE.md`.

## One claude for the whole chat

As the user asked, a chat keeps one claude from one message to the next, as the Claude Code extension for VS Code keeps one per conversation, rather than starting one for each message. So what claude holds for the session lasts between messages: what you've allowed for it, the tools and MCP servers it has loaded, and the commands and subagents it left running in the background. When one of those ends while Claude waits for you, Claude answers it by itself, and the chat shows it at work as for a message you sent. When one ends while Claude is still answering, too late for that answer, as when the request Claude waited on fails with an API error, Claude goes straight on to it once it has answered, and the chat shows Claude at work throughout, with the answer it gave on the way, rather than done and then at work again. The chat's claude closes after half an hour with nothing to do and nothing running in the background, to free its memory, and the next message starts another on the same conversation.

## Stopping Claude while it works

While Claude works and the text box is empty, the send button is Stop, and Escape or Ctrl+C anywhere in the chat stops Claude too, unless something in the chat takes Escape first, such as a menu, the edit of a queued message or a queued message's drag. Ctrl+C stops Claude only while no text is selected: with some selected, it copies it, as in a terminal. claude ends its turn and any command it's running, as it does for Esc in Claude Code, and the turn ends with "The agent was interrupted by you", with "stopped" on a call it was in the middle of. The session is kept, so your next message carries on the conversation. Deleting a tab ends its run the same way, and also drops the messages claude hasn't started on, so it doesn't go on to them for no one.

- As the user asked, Stop works as it does in the Claude Code extension for VS Code: a message steered in that claude hasn't read yet is answered next, and queued messages go on as after any answer. Stop has no tooltip, as the send button has none, and nothing offers to continue a stopped turn.
- As the user asked, Ctrl+C stops Claude as Escape does. It's the Ctrl key on a Mac too, as in its terminal, where Cmd+C only copies.

## While the session's host is offline

A chat in a project on another computer, a host, has a strip across its top while the app can't reach the host, "build-box is offline", with Retry. You can read the chat, and the text box keeps what you write, but won't send it until the host connects. The app has no connection to hosts yet, so every chat on a host shows this for now.

- The strip names the host, as the chat has no top bar to name it.

## Asking you before Claude acts

What Claude waits on you to allow or deny is noted with the card that asks you, in `components/text-box/components/permission-prompt/CLAUDE.md`.

## Diff: a change, line by line

The diff under each file Claude changes and under each edit a subagent makes, drawn as WriteStep's notes in `components/message-list/CLAUDE.md` say.

## RollbackDialog: "Roll back to this point?"

The popup a Roll back button opens before the chat rolls back (see `components/message-list/components/reply-actions/CLAUDE.md`): that the agent will forget the exchange and everything after it, then the files that will go back as they were, listed once the app has checked, or why none can and that they're left as they are. Roll back waits until the check is done, and while the rollback is under way the popup stays, its buttons disabled; when it can't happen, the popup says why and nothing is rolled back.

- It's drawn in the app's `ConfirmDialog`.
