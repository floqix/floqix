# ReplyActions

The row a turn ends on: under each of Claude's replies, its copy button, its Roll back and Fork buttons, and the time it came, which shows while you point at the reply; and under a turn you stopped (`TurnStopped`), its Roll back and Fork buttons alone.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `after-a-stop.png`: under a turn you stopped: Roll back and Fork, with nothing to copy.
- `hovered.png`: under a reply you point at: the same buttons, then when it came.
- `under-a-reply.png`: under a reply: Copy, Roll back and Fork.

## RollbackButton: rolling the conversation back to before a turn

As the user asked, a small Roll back icon sits beside Fork, before it. It asks first, in a dialog (`RollbackDialog`, see `src/components/claude-input/CLAUDE.md`), "Roll back to this point?", which lists the files it will restore. Confirmed, Claude forgets the turn, your message and its answer, and everything after it; the files it changed in them are restored to how they were before it, from the copies Claude Code keeps of a file before Claude first changes it after each message you send (its file checkpoints, which the app has claude keep); and your next message carries on from the answer before it. Rolling back the first turn leaves the chat empty. It can't be undone.

Only the changes Claude made with its own file tools are undone: what a command it ran changed stays, and the dialog says so. A turn from before the app had Claude Code keep those copies, or one whose copies are gone, rolls back only the conversation, and the dialog says that the files are left as they are. While Claude works, or the session waits its turn to run, the button is faded and does nothing, so the row doesn't shift; rolling back ends the chat's claude, with the commands and subagents it left running in the background, so nothing it does later lands in the conversation rolled back. A fork rolls back its own worktree's copies.

A turn that only follows on from the one before it, such as one Claude started by itself when a command it ran in the background ended, has no Roll back of its own and goes with the turn before it, and so does a turn after an answer that doesn't say where the session went on, such as one from before rollbacks came in or one claude couldn't start.

As the files are restored from claude's checkpoints, the dialog's list says nothing of how each file changes or of commits made since. A reply with no text still gets the row, but without the time. There's no note afterwards saying how many turns were rolled back.

## ForkButton: forking the session at a reply, or where you stopped it

Fork opens a new session right under this one in the sidebar, in the same project, named "Fork of" this one's name, with the conversation up to and including the reply. The first message you send it starts Claude from this session as it was at that reply, and the fork carries on in a session of its own, while this one carries on unchanged. Like any new session, the fork then takes its name from the messages you send it. A reply from before forks came in, or one Claude wrote nothing for, such as a slash command's, has no Fork.

Under a turn you stopped, Fork forks the conversation as the stop left it: with whatever Claude did before you stopped it, and the fork's Claude knows it was interrupted, as this session's does. A turn stopped before claude had started on it has no Fork, and neither has one stopped before stopped turns could be forked.

As the user asked, a session forks by one rule wherever it runs, on the local machine, in a container or on an SSH host: when its folder is in a git repository, the fork works in a git worktree of its own there, so that the two never change each other's files, and otherwise it forks the conversation alone, and works in the same folder as the session. A folder that git ignores, whose worktree would have none of its files, counts as outside the repository.

When the app can't tell, or can't make the worktree, nothing is forked, and Fork's tooltip says why: Git isn't installed there, though the folder is in a repository; the container or host is offline; or its host server is from before it made worktrees, and the tooltip says where to update it.

The worktree is `.claude/worktrees/fork-<n>` in the repository's main checkout, on a branch `worktree-fork-<n>`, as Claude Code places its own worktrees. It has the files as they are when you fork, with uncommitted changes and new files, uncommitted there too, and without the ones git ignores, such as `node_modules`. The fork's Claude is told that the files the conversation named before are the other session's. Deleting the fork removes its worktree, with any changes in it that aren't committed, and its branch, unless the branch has commits of its own. While its container or host is offline, they go once the app reaches it again, unless you quit Floqix first, and removing the container or host from the app leaves them there, as that changes nothing on it.

Under a reply before the latest answer, Fork's tooltip says the fork gets the files as they are now. As the user asked, Fork doesn't wait for Claude to finish: while Claude works, the fork gets the files partway through Claude's changes, which its conversation doesn't include, and the tooltip says Claude is still changing them.

There's no "Fork 2 of" for a second fork of the same session.
