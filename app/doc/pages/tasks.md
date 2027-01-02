# Tasks

Tasks are work for Claude that you write down once. Start one, and Claude works on it in a new session while its status shows where it stands.

![The Tasks page. A table lists tasks, each with its project, status, priority, and a button that opens its session.](../images/tasks.webp)

## What's on the page

| Part | What it does |
| --- | --- |
| **Group by, Show** | Group the list by status or project, and choose which statuses it shows. |
| **New task** | Opens a page for the task's name, project, and description. |
| **Search tasks** | Finds tasks by words in their name or description. It's the magnifying glass beside New task. |
| **Status** | Where the task stands. It changes as Claude works, and you can change it with a click. |
| **Priority** | How much the task matters, from Urgent to Low. |
| **Open** | Opens the session that works on the task. |
| **Start** | Has Claude start on a task that has no status yet. Setting its status to To do does the same. |
| **![Actions](../icons/dots-vertical.svg) menu** | Edits the task, marks it as done, or deletes it. |
| **Add a task by name** | Saves a task for later. Type its name and press Enter. |

### Work faster in the list

- Drag a row to reorder the list. Of the tasks you start together, the one nearest the top goes first.
- Click a column header to sort by it. A third click brings back your own order.
- Ctrl-click rows (Cmd-click on a Mac), or check their boxes, to start, change, or delete several at once.

## Give Claude a task

1. ### Open a new task

   Click **Tasks** in the sidebar, then **New task**.

   ![The top of the Tasks page, with the button New task.](../images/task-new.webp)

2. ### Describe what you want done

   Name the task, choose its project, and say what Claude should do. Claude works in that project's folder, with its skills and MCP servers. Without a project, it works on your local machine.

   Paste images if they help, or type / to name a skill.

   ![The New task page, with a task's name, its project, and a description that says what to do and how to tell that it's done.](../images/task-describe.webp)

3. ### Click Create and start

   Claude starts on it in a new session. To save the task for later, click **Create task** instead.

   ![The foot of the New task page, with the buttons Cancel, Create and start, and Create task.](../images/task-start.webp)

> [!NOTE]
> The tasks of a project work in the same folder, as its other sessions do. Keep apart those that change the same files, or [limit the project to one session at a time](guides/limit-concurrent-sessions.md).

## What each status means

| Status | What it means |
| --- | --- |
| ![](../icons/task-statuses/no-status.svg) **No status** | You haven't started it. Its row has a **Start** button. |
| ![](../icons/task-statuses/to-do.svg) **To do** | You've started it. Claude picks it up as soon as it can, or waits its turn while the project is at its limit. |
| ![](../icons/task-statuses/in-progress.svg) **In progress** | Claude is working on it. |
| ![](../icons/task-statuses/blocked.svg) **Blocked** | Claude can't go on, such as when it lacks access to something, or it stopped on an error. |
| ![](../icons/task-statuses/user-input.svg) **User input** | Claude needs your permission or an answer, or ended its turn without saying that it was done. |
| ![](../icons/task-statuses/review.svg) **Review** | Claude has finished, and the work is ready for you to check. |
| ![](../icons/task-statuses/done.svg) **Done** | Nothing is left to check. Done tasks are hidden at first. |

Claude sets Review and Done itself, or you do. Floqix sets In progress, User input, and Blocked as the session goes.

## What you can set

| Setting | Choices | Default |
| --- | --- | --- |
| **Status**<br>Where the task stands. Setting it to To do has Claude start on it.<br>*The task's row or its page* | No status, To do, In progress, Blocked, User input, Review, Done | No status |
| **Priority**<br>How much the task matters to you. It doesn't change which goes first.<br>*The task's row or its page* | Urgent, High, Medium, Low, No priority | No priority |
| **Project**<br>Where Claude works on the task.<br>*The task's row or its page* | Any of your projects, No project | No project at first, then the one you chose last |
| **Group by**<br>What the list is divided by.<br>*Above the list* | None, Status, Project | None |
| **Show**<br>Which statuses are in the list.<br>*Above the list* | Each status, on or off | All but Done |

## Ask Claude about your tasks

In any session, ask Claude about your tasks. You can also type `/task` and what you want done. Claude can create a task, change one, and set its status, but only you can start one. It deletes a task only once you allow it.

## What happens when you delete one

Deleting a task can't be undone, so Floqix asks first. The session that worked on it stays. Deleting the session leaves the task, which you can start again in a new one.

Tasks are kept on your local machine. Floqix doesn't import them from an issue tracker or send them to one.
