# MessageList

The conversation in a chat: each message you send, the steps Claude takes on the way to its answer as they come in, and the answer. It parks the message you send near its top, and while you're at its end, follows what comes in until you scroll away. Its edges fade.

## WorkedFor: "Worked for 12s" above each reply

Once Claude answers, its steps fold under this line, which opens onto them. Each file Claude changed (see WriteStep), each subagent (see `../agent-step/CLAUDE.md`), each command it ran in the background (see BackgroundCommandStep), the questions Claude asked you (see `components/question-step/CLAUDE.md`) and a run with a call that failed stay in view under it.

## WriteStep: each file Claude changes

On a line of its own, such as "Edited src\notes.txt +1 −1", with its diff under it, open and never folded away. The line names the file by its path from the project's folder, or by its absolute path when the file is anywhere else or the chat is in no project.

- As the user asked, it shows a change as the Claude Code extension for VS Code does, open and in view. When the diff scrolls sideways, each added or removed line's band reaches as far as the longest line. An unchanged line drops its leading space, to line up with the changed ones, and the diff's scrollbar is thin and without a track, as the text box's is.
- Also as the user asked, the line names the file by its path. A long path wraps, as the extension wraps one, but onto as many lines as it needs, where the extension stops at two, so the file's name always shows.

## WaitingRow: what shows while the session waits its turn

Where "Thinking" would be, the hourglass that the session's row in the sidebar has, where the session is in line and why it waits, such as "Next in line · Website runs at most 1 concurrent session". After them, Start now runs it at once, past the limit, and Change limit opens the project's settings on it. Once you've answered what Claude asked, it says "Next in line with your answer". When a session waits, and what for, is in "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`.

## BackgroundCommandStep: each command Claude runs in the background

On its own rather than in a run, its row as a command's row is drawn, and under it a line with its square: "Running in the background" with the last line it printed, or how it ended and after how long, such as "Exited 1 after 13s". It stays in view under "Worked for", as a subagent does, and the line opens the command's card (see `../command-card/CLAUDE.md`).

## TurnError: what a turn shows when Claude couldn't answer

"Claude ran into a problem" and the reason, with its URLs as links.

## SignInCard: what the chat shows when Claude isn't signed in on its host

In place of the error, a card that signs Claude in there, in your browser (see "ClaudeSignInPanel" in `src/components/CLAUDE.md`). Once you have, your message goes again by itself, and the card gives way to a line under it that says which account Claude is signed in as (`SignedInLine`). As the user picked in a design review, that takes no terminal, where the chat used to give a command to run in one. That review is in the commit that added it, `90d8213f`.

- Where Claude Code isn't installed there, as in a container you chose to sign in to later before the install was done, or one recreated from an image that had it, the card installs it first, under the title Install Claude Code on the host, and then signs Claude in. When Claude's sign-in was kept, your message goes again as soon as it's installed.
- Signing in from one chat goes on in every chat that waits for it on the same host.
- A chat that you reopen, or where Claude turns out to be signed in already, sends nothing by itself: the card has Send your message again.
- Until then it counts as a turn that ended in an error: the session has its red alert, and its queue waits (see "When a session is cut off" in `src/components/claude-input/CLAUDE.md`).
- While the container is offline, the card says that you can sign in once it connects, as the text box says of sending.

## TurnStopped: what a turn shows when you stopped Claude

"You stopped Claude" under "Worked for", then the row a turn ends on, with Roll back, which rolls the conversation back to before the turn, and Fork, which forks the conversation as the stop left it (see `components/reply-actions/CLAUDE.md`). It's part of stopping Claude while it works, noted in `src/components/claude-input/CLAUDE.md`.

## JumpToLatest: the button that takes you back to the latest message

It shows while you've scrolled away from it.
