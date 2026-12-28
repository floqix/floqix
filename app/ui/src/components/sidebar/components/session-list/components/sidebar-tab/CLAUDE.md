# SidebarTab

A session's row in the sidebar.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `delete-asks.png`: the dialog its trash opens, asking before it deletes the session.
- `delete-button.png`: DeleteButton: the trash on a row you point at.
- `delete-fork-asks.png`: the same dialog for a fork, saying its worktree goes too.
- `dragged.png`: a session's row while you drag it, with its grip.
- `failed.png`: a session that ran into a problem, with the red alert.
- `hovered.png`: a session pointed at, showing its trash.
- `idle.png`: a session that isn't open, with nothing new.
- `mark-unread-button.png`: MarkUnreadButton: a read session's indicator pointed at, turned into the check of an unread one, with its tooltip.
- `menu-open.png`: its right-click menu open, with Rename and Delete session.
- `message-age.png`: MessageAge: now.
- `renaming.png`: its title turned into a field, the title selected.
- `selected.png`: the open session.
- `tab-menu.png`: TabMenu: Rename, and Delete session in red.
- `unread-done.png`: a session Claude has answered in, unread: semibold, with the done check and the time of its last message.
- `waiting-its-turn.png`: the open session, waiting its turn, with the hourglass.
- `waiting-its-turn-tooltip.png`: pointed at, its hourglass's tooltip saying where it is in line and why, and its trash showing.
- `waits-on-you.png`: a session in which Claude waits on you to allow something.
- `working.png`: a session Claude works in, with the spinner.

## Deleting a session

The trash that takes the time's place on the row while you point at it, and the dialog that asks first. For a fork with a worktree, the dialog says that goes too.

## A session's right-click menu, and renaming in place

The menu has Rename and Delete session, and Rename turns the title into a field.

- As the user asked, the right-click also makes the session current, as a click does.
- From a design review of how renaming should feel, the user picked motion: the title turns into a field once the menu has faded out, and once you keep a new name, the row lights up in the rename field's light blue and fades back over a second, as Basecamp's "yellow fade" shows what just changed.

## What Claude is doing in each session

On its row: a spinner while Claude works, on through the messages you've queued, even when you stop it with one waiting, and, as the user asked, while any command or subagent it started works on in the background, until they've all ended and Claude has answered what came of them; an amber question mark in a circle in the spinner's place while Claude waits on you to allow or deny something, such as an edit; once it's done, a red alert while its latest answer is an error, a green check while an answer you haven't opened waits, and a small grey dot when there's nothing new; and how long since you last sent it a message. Opening a session marks it read, and as the user asked, the session you're in never turns unread: an answer that comes while you're in it leaves it read. A button over a read session's indicator marks it unread again.

- As the user asked, the red alert doesn't mean that something is unread: it stays when you open the session, or answer in it, and goes once Claude works again, as when you send it a message.
- As the user asked, the red alert comes as soon as Claude runs into a problem, even while a command or subagent it started works on in the background. The session has stopped and waits for you, and a spinner would hide that, for good when what works on never ends, as a dev server doesn't. Once something there does end, Claude goes on by itself, and the spinner is back.
- As the user asked, the red alert also marks every session whose work was cut off for a reason you didn't mean, such as its claude ending while a command still ran in the background, or the app closing while Claude worked, so you can pick it up again: such a session is never shown done. The chat says what cut it off (see "When a session is cut off" in `src/components/claude-input/CLAUDE.md`, which lists each way, and which a new way must join).
- From design reviews, the user picked the green check and the small dot, so a finished session isn't taken for a working one; and an unread session's title in semibold near-black.
- From a design review, the user picked the question mark in a circle, drawn as the check and the alert are, in an amber darker than the light theme's, as a bare question mark in the lighter amber was the faintest indicator in the sidebar at 12px.
- As the user asked, so a question doesn't hide behind a spinner, a session in which Claude waits on you is also as an unread one is: its title in semibold near-black, and counted with the unread ones by its project and section.
- As the user asked, a session that waits its turn, as its project runs as many sessions as it may (see "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`), has an indicator of its own in the spinner's place: an hourglass, in the spinner's grey, whose tooltip says where the session is in line and why it waits, "Next in line · max 1 concurrent session". The user picked it from a design review, over a clock and over the position in digits. The review is in the commit that added it, `e86a4039`. Such a session isn't unread, as it needs nothing of you.
- As the user asked, a working session's title stays as it is.
- The button that marks a session unread is the user's design.
