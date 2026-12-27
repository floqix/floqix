# TaskPage

A task's page, which opens in the Tasks page's place when you click a task's name there, or pick Edit in its row's menu (see `src/components/tasks-page/CLAUDE.md`): the task in its editor (see `src/components/task-editor/CLAUDE.md`). What you type or pick is kept as you type, with nothing to save. The page opens with the cursor at the end of the description, so you can type on at once.

- From a design review, the user picked this page, kept as you type, over a dialog like New project's.
- As the user picked from the design review of New task's page, the page says Saved at its top right once it has kept a change, as it has no button to press that would say so (see `NewTaskPage` in `src/components/CLAUDE.md`).
- As the user picked from a design review, Start is at the page's top right while the task has no status, as in its row on the Tasks page, and once it has one, Open session is there in its place, which opens the chat of the session that works on the task, if one does. Once you've deleted that session, it says Session deleted there instead, as the task's row does (see `src/components/tasks-page/CLAUDE.md`). The review is in the commit that added it, `2338db8d`.
- A task that Claude created says so at the top of its page, after the word Task, with the session it came from, such as "Task created by Claude in Water the beds" (see `src/components/tasks-page/CLAUDE.md`). One you created says "Task changed by Claude in …" there once Claude has changed its name or description, with the session that last did, so you can tell that its words aren't all yours. A click on the session's title opens its chat. Once you've deleted the session, its title stays, as it was when Claude created or changed the task, with "(session deleted)" after it and nothing to click. No design review picked where this goes: it's on a line that the page had already, so it moves nothing.
- A task keeps a name: one you empty comes back as you leave the field, as a session's does when you rename it to nothing. New task used to create a task with none, which the page deleted when you left it blank.
- When Claude changes the task while its page is open (see `UpdateTaskTool` in `src/lib/app-mcp-server/`), the page shows the new name, description and project at once, the cursor stays where it was in the description, and the focus stays where it is, such as on the project's button. What you've typed in a field in the last moment, and so isn't kept yet, stays in it and is kept in place of Claude's (`takeIn` in `TaskText`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `by-claude-note-changed.png`: ByClaudeNote: changed by Claude in, with the session as a link.
- `by-claude-note-created.png`: ByClaudeNote: created by Claude in, with the session as a link.
- `by-claude-note-session-deleted.png`: ByClaudeNote of a deleted session: its title truncated, (session deleted), nothing to click.
- `changed-by-claude.png`: a task Claude changed while its page was open, saying in which session.
- `created-by-claude.png`: a task Claude created, saying in which session, as a link.
- `creator-session-deleted.png`: a task Claude created in a session since deleted: its title truncated, with (session deleted).
- `not-started.png`: a task's page as it opens: Start at its top right, its project's skills unreadable without claude.
- `saved.png`: the page after typing in its description, saying Saved beside Start.
- `saved-note.png`: SavedNote: the check and Saved.
- `session-deleted.png`: a task whose session was deleted: Session deleted where Open session was.
- `started-no-customizations.png`: a task Claude has started on: no Start, nothing named of what its project gives Claude, an empty description.
- `started-open-session.png`: the page once Start has had Claude pick the task up: Open session in its place.
