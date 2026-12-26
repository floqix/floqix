# TaskPage

A task's page, which opens in the Tasks page's place when you click a task's name there, or pick Edit in its row's menu (see `src/components/tasks-page/CLAUDE.md`): the task in its editor (see `src/components/task-editor/CLAUDE.md`). What you type or pick is kept as you type, with nothing to save. The page opens with the cursor at the end of the description, so you can type on at once.

- From a design review, the user picked this page, kept as you type, over a dialog like New project's.
- As the user picked from the design review of New task's page, the page says Saved at its top right once it has kept a change, as it has no button to press that would say so (see `NewTaskPage` in `src/components/CLAUDE.md`).
- As the user picked from a design review, Start is at the page's top right while the task has no status, as in its row on the Tasks page, and once it has one, Open session is there in its place, which opens the chat of the session that works on the task, if one does. Once you've deleted that session, it says Session deleted there instead, as the task's row does (see `src/components/tasks-page/CLAUDE.md`). The review is in the commit that added it, `2338db8d`.
- A task keeps a name: one you empty comes back as you leave the field, as a session's does when you rename it to nothing. New task used to create a task with none, which the page deleted when you left it blank.
- When Claude changes the task while its page is open (see `UpdateTaskTool` in `src/lib/app-mcp-server/`), the page shows the new name, description and project at once, and the cursor stays where it was in the description. What you've typed in a field in the last moment, and so isn't kept yet, stays in it and is kept in place of Claude's (`takeIn` in `TaskText`).
