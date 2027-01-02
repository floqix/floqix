# Give Claude Code a list of tasks to work through

Write down what you want done as tasks in Floqix, then start them together. Claude works on each in its own session, and you check each when it's ready.

## What you need

- [x] **Project.** The tasks you start together can be for one project or for several.
- [x] **Floqix, open.** A task that waits its turn starts only while Floqix is open and connected to where the project is.

## Work through the list

1. ### Choose how many sessions run at once

   The sessions of a project work in the same folder, so two tasks that change the same files get in each other's way. To have Claude do one task at a time, [limit the project's concurrent sessions](../projects/concurrent-sessions.md) to 1.

2. ### Write each task

   Open **Tasks** in the sidebar and click **New task**. Say what done looks like, such as which tests should pass, as Claude starts with only what the task says. Then click **Create task**, which saves it without starting it.

   ![The New task page, with a task's name, project, and description, and the buttons Cancel, Create and start, and Create task.](../../images/task-save.webp)

3. ### Put them in order and start them

   Drag the rows into order, as the task nearest the top goes first. Then Ctrl-click the tasks (Cmd-click on a Mac), or check their boxes, and click **Start** in the bar that appears.

   ![The Tasks page with three tasks selected, and a bar with Start, Status, Priority, Project, and Delete.](../../images/tasks-selected.webp)

4. ### Answer Claude when it needs you

   A task turns to User input when Claude wants your permission or an answer. Click **Open** in its row to go to its session.

   ![The Tasks page, where the row of a task that needs an answer has the status User input and the button Open.](../../images/tasks-open.webp)

5. ### Check what's ready

   A task turns to Review when Claude says that it's finished. Look at the work in its session, and tell Claude there what to change. Once nothing is left, click the task's status and choose **Done**.

   ![The Tasks page, where the menu of a finished task's status is open, from No status to Done.](../../images/tasks-done.webp)

[What each status means](../tasks.md#what-each-status-means) has the rest of them.

## If a task doesn't start

A task stays at To do until Claude starts on it. Open its session to see what it waits for:

- **It's next in line, or further back.** The project is running as many sessions as it may. **Start now** has this one start anyway.
- **Floqix can't reach the host.** Its tasks wait until it's connected again. Open **Hosts** to see what's wrong.

## Stop a task

Open its session and press Escape. Your next message there goes on from where Claude stopped. A task that was still waiting its turn goes back to No status, and you can start it again later.
