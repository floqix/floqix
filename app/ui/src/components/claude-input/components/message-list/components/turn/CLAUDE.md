# Turn

One message of the conversation: what you sent, or Claude's answer to it, with the steps it took folded over it.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `reply-with-thinking.png`: a turn: how long Claude worked, open on its thinking and a step, its reply and the buttons under it.
- `sign-in-card.png`: SignInCard: Claude signed out in the container, with Sign in with your browser and Use a code instead.
- `sign-in-card-installing.png`: SignInCard: installing Claude Code there first, at its third step.
- `signed-in-line.png`: SignedInLine: which account Claude is signed in as, over the turn that went on.
- `turn-error.png`: TurnError: a turn that went wrong, saying Claude ran into a problem, with claude's error and its link.
- `turn-stopped.png`: TurnStopped: a turn you stopped, with Roll back and Fork.
- `worked-for-folded.png`: WorkedFor: folded, its chevron saying it opens on steps.
- `worked-for-open.png`: WorkedFor: how long Claude worked, open on the steps it took.
- `worked-for-plain.png`: WorkedFor: with no steps folded in it, so nothing to open.

## WorkedFor: "Worked for 12s" above each reply

Once Claude answers, its steps fold under this line, which opens onto them. Each file Claude changed (see WriteStep in `../turn-steps/CLAUDE.md`), each subagent (see `src/components/claude-input/components/agent-step/CLAUDE.md`), each command it ran in the background (see BackgroundCommandStep there), the questions Claude asked you (see `../question-step/CLAUDE.md`) and a run with a call that failed stay in view under it.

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
