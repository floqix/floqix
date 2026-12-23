# TaskPage

A task's page, which opens in the chat's place, as the Settings page does, when you make a task with the + beside Tasks in the sidebar or click its row there (see `TasksSection` in `src/components/sidebar/CLAUDE.md`): the task's name as the page's heading, typed straight into, the project it's for under it, and under a line its description. What you type or pick is kept as you type, with nothing to save. A new task's page opens with the cursor in its name.

- From a design review, the user picked this page, kept as you type, over a popup like New project's.
- As the user asked, the project is picked from a dropdown: No project, which leaves the task for a session under Sessions, or one of the projects. It's drawn as New project's Machine is, at a page's size.
