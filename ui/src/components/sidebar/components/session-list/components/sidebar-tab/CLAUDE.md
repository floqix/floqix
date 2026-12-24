# SidebarTab

A session's row in the sidebar.

## Deleting a session

The trash that takes the time's place on the row while you point at it, and the dialog that asks first. For a fork, the dialog says its worktree goes too.

## A session's right-click menu, and renaming in place

The menu has Rename and Delete session, and Rename turns the title into a field.

- As the user asked, the right-click also makes the session current, as a click does.
- From a design review of how renaming should feel, the user picked motion: the title turns into a field once the menu has faded out, and once you keep a new name, the row lights up in the rename field's light blue and fades back over a second, as Basecamp's "yellow fade" shows what just changed.

## What each session's agent is doing

On its row: a spinner while the agent works, on through the messages you've queued, even when you stop it with one waiting, and, as the user asked, while any command or subagent it started works on in the background, until they've all ended and the agent has answered what came of them; an amber question mark in a circle in the spinner's place while the agent waits on you to allow or deny something, such as an edit; once it's done, a red alert while its latest answer is an error, a green check while an answer you haven't opened waits, and a small grey dot when there's nothing new; and how long since you last sent it a message. Opening a session marks it read, and as the user asked, the session you're in never turns unread: an answer that comes while you're in it leaves it read. A button over a read session's mark marks it unread again.

- As the user asked, the red alert isn't a mark of something unread: it stays when you open the session, or answer in it, and goes once the agent works again, as when you send it a message.
- As the user asked, the red alert also marks every session whose work was cut off for a reason you didn't mean, such as its claude ending while a command still ran in the background, or the app closing while the agent worked, so you can pick it up again: such a session is never shown done. The chat says what cut it off (see "When a session is cut off" in `src/components/claude-input/CLAUDE.md`, which lists each way, and which a new way must join).
- From design reviews, the user picked the green check and the small dot, so a finished session isn't taken for a working one; and an unread session's title in semibold near-black.
- From a design review, the user picked the question mark in a circle, drawn as the check and the alert are, in an amber darker than the light theme's, as a bare question mark in the lighter amber was the faintest mark in the sidebar at 12px.
- As the user asked, so a question doesn't hide behind a spinner, a session whose agent waits on you is also as an unread one is: its title in semibold near-black, and counted with the unread ones by its project and section.
- As the user asked, a working session's title stays as it is.
- The button that marks a session unread is the user's design.
