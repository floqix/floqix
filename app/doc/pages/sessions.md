# Sessions

A session is a conversation with Claude in a project's folder. The sidebar lists every session, wherever it runs, and shows which ones need you.

![The sidebar lists seven sessions in three projects. Two are working. The others need an answer, wait their turn, stopped on an error, have an answer that hasn't been read, or have nothing new.](../images/sessions.webp)

## What the sidebar shows

| In the sidebar | What it means |
| --- | --- |
| ![](../icons/session-states/working.svg) **Spinner** | Claude is working, or a command or subagent that it started is still running in the background. |
| ![](../icons/session-states/asking.svg) **Question mark** | Claude needs your permission or an answer. |
| ![](../icons/session-states/waiting.svg) **Hourglass** | It waits its turn, as its project runs [as many sessions as it may](projects/concurrent-sessions.md). |
| ![](../icons/session-states/failed.svg) **Red circle** | It stopped on an error. |
| ![](../icons/session-states/unread.svg) **Green check** | Claude has answered since you last looked. |
| ![](../icons/session-states/read.svg) **Small dot** | There's nothing new. |

At the end of its row is how long ago you sent your last message. The number after a project's name says how many of its sessions need you or have an answer that you haven't read.

## Start a session

Click **+** in a project's row, or **New session** on the project's page. Then type what you want done and press Enter. [Your first session](install.md#start-your-first-session) shows each step.

The **+** beside **Sessions** starts one outside any project. It always runs on your local machine, in the folder that Floqix was started in.

The sessions of a project work in the same folder, except for [a fork](sessions/fork-or-roll-back.md) in a Git repository, which gets its own worktree. Keep those that change the same files apart, or [limit the project to one at a time](projects/concurrent-sessions.md).

## What a chat shows

![A chat where Claude has answered. Its steps are folded into the line Worked for 2s. Under it are the file that it edited, with the diff, and its reply, which names the file in a link.](../images/chat.webp)

- **Each step that Claude takes,** as it happens. Once Claude answers, the steps fold into one line, such as "Worked for 12m". Click it to see them again.
- **Each file that Claude changed,** with its diff. These stay in view, and so do [subagents and background commands](sessions/subagents-and-background-commands.md), and the questions that Claude asked.
- **Claude's reply,** once it's complete, rather than word by word. On your local machine, the files that it names are links, which open in the app that your system has for them. Click an image in the reply to see it large. Under the reply are buttons to copy it, and to [roll the session back or fork it](sessions/fork-or-roll-back.md).
- **Your last message,** in a line at the top once it has scrolled away. Click it to go back to it, or use the arrows beside it to go from one message to the next.

To send Claude a message while it works, or to stop it, see [Queue a message while Claude Code is working](sessions/queue-messages.md).

## Notifications

While Floqix's window isn't in front, your system notifies you when Claude is done, needs your permission, has a question for you, or runs into a problem. Click the notification to open the session.

Claude isn't done while a command or subagent that it started still runs in the background. So a dev server that it left running holds back the notification that it's done, though not one about a question or a problem.

## Rename, move, or delete a session

| To | Do this |
| --- | --- |
| **Rename it** | Right-click it and click **Rename**. Until you do, its name is your latest message, or the name of the task that it works on. |
| **Move it** | Drag it to another position in its project. It can't go to another project. |
| **Mark it as unread** | Click the small dot in its row, for a reminder to come back to it. |
| **Delete it** | Right-click it and click **Delete session**. |

> [!WARNING]
> Deleting a session ends what Claude is doing in it and deletes its chat, which can't be undone. With a fork goes its worktree too, along with any changes there that aren't committed.

Two records of a deleted session stay: Claude Code's own, in `~/.claude`, and the start of each message you sent, in [Floqix's history of events](../../../docs/guide.md#what-floqix-stores-and-sends).

## If Claude stops on an error

The chat says **Claude ran into a problem** and why. Send a message to go on from there. What you had queued waits until you do.

A session has a red circle too if its work was cut off, such as when you close Floqix while Claude works on your local machine. [What keeps going without Floqix](hosts.md#what-keeps-going-without-floqix) says what happens in each place.

## Ask Claude about your other sessions

Ask Claude in any session what the others are up to, such as which ones need you. It can list them all, wherever they run, and read what was said in those of its own project. To read another project's, it asks you first. What you allow holds until you [revoke it](settings.md#project-access).

The list has each session's name, which is your latest message there unless you've renamed it. So Claude sees that much of every session, from a container or an SSH host too.

Claude can't start, message, or stop another session. It can [write a task](tasks.md#ask-claude-about-your-tasks) for one, which you start.

## Keyboard shortcuts

These work in a chat. On a Mac, press Cmd where it says Ctrl, except in Ctrl+C.

| Keys | What they do |
| --- | --- |
| **Enter** | Send the message, or queue it while Claude works |
| **Shift+Enter** | Start a new line |
| **Ctrl+Enter** | [Steer](sessions/queue-messages.md#steer-claude-without-stopping-it): give Claude the message in the turn it's on |
| **Escape** | Stop Claude, or deny what it asks. Ctrl+C does the same with nothing selected. |
| **Ctrl+Shift+B** | Open or close the [side panel](sessions/side-panel.md) |
| **/** | List the [slash commands](sessions/messages.md#run-a-slash-command) |
