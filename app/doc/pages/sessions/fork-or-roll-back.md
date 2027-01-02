# Fork or roll back a Claude Code session

Try something else from one of Claude's replies in a new session, or take a session back to before a message, with the files that Claude edited.

| Button | What it does |
| --- | --- |
| **Fork** | Opens a new session that goes on from a reply. The session you're in stays as it is, so you can try two approaches and keep the better one. |
| **Roll back** | Takes the session you're in back to before a message, with the files that Claude has edited since. |

## Fork a session

1. ### Click the fork button under a reply

   It's under the earlier replies too, and you don't have to wait for Claude to finish.

   ![One of Claude's replies, which offers two ways to go on. Under it are three buttons: copy, roll back, and fork.](../../images/fork.webp)

2. ### Say what to do instead

   The fork opens right under the session that it came from, with the conversation up to that reply. Type your message there and press Enter.

   ![The fork of a session, called Fork of Speed up checkout, right under that session in the sidebar. Its chat has the same conversation, and a new message in the text box.](../../images/fork-session.webp)

A fork starts with the model and the effort level of its session, and with the permission mode that you chose last.

## What a fork works on

| Where the session works | Where the fork works |
| --- | --- |
| **In a Git repository** | In a worktree of its own, in the repository's `.claude/worktrees` folder, on a new branch. So the two never change each other's files. |
| **Anywhere else** | In the same folder, so both change the same files. |

A worktree has the files as they are now, not as they were at that reply. Your uncommitted changes and new files come along. What Git ignores doesn't, such as `node_modules`, so Claude may have to install packages there first.

This is the same on your local machine, in a container, and on an SSH host.

## Merge or delete a fork

Floqix doesn't merge a fork. Have Claude commit what it did there, then merge the fork's branch yourself or ask Claude to.

To drop a fork, delete it as you would any session. Its worktree goes too, with any changes there that aren't committed, so Floqix asks first. Its branch stays if it has commits that aren't merged.

## Roll a session back

1. ### Click the roll back button

   It's under Claude's answer to the message that you want to go back to before. If Claude is working, stop it first.

   ![The end of one of Claude's replies. Under it are three buttons: copy, roll back, and fork.](../../images/roll-back.webp)

2. ### Check which files change, then click Roll back

   You can't undo a rollback.

   ![The dialog Roll back to this point. It says that Claude will forget this turn and everything after it, and lists the two files that go back to how they were.](../../images/roll-back-dialog.webp)

Claude forgets the message and everything after it. What you send next goes on from the answer before it.

## What a rollback changes

| What | What happens to it |
| --- | --- |
| **Files that Claude edited** | They go back whole, so you lose your own changes to them since then, too. |
| **Files that Claude created** | They're deleted. |
| **What commands changed** | It stays as it is, commits and pushes included. |
| **Background commands and subagents** | They're stopped. |

In a container or on an SSH host, a rollback takes back only the conversation, and the files stay as they are. So it does when Claude Code has no copies of the files to go back to, such as when its settings turn file checkpointing off. The dialog says so before you roll back.

## If you can't fork or roll back

- **The fork fails.** The button's tooltip says why, such as that Git isn't installed there, or that the host is offline.
- **The roll back button is faded.** Claude is working, or the session waits its turn. Stop it first.
- **There's no button.** An error has neither, and what a slash command prints has no fork button. An answer that Claude gave by itself, such as once a background command ended, goes back with the one before it.
