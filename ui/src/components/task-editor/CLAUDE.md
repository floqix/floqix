# TaskEditor

What a task is written in, on its page (see `src/components/task-page/CLAUDE.md`) and on the page New task opens (see `NewTaskPage` in `src/components/CLAUDE.md`): its name as the page's heading, typed straight into, the project it's for under it, and under a line its description, which Enter in the name goes on to. Tasks, in a bar across the top, goes back to the Tasks page.

- What you type is kept once you stop typing for a moment or leave the field, rather than at each key: handing each key to the sessions drew every chat again, which made typing lag with many sessions open.
- As the user asked, the project is picked from a dropdown: No project, which leaves the task for a session under Sessions, or one of the projects. It's drawn as a raised grey button that opens the app's menu, as New project's Machine was before New project asked first where a project runs.
