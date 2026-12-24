# TaskPage

A task's page, which opens in the Tasks page's place when you click a task's name there, pick Edit in its row's menu, or make a task with its New task (see `src/components/tasks-page/CLAUDE.md`): the task's name as the page's heading, typed straight into, the project it's for under it, and under a line its description. What you type or pick is kept as you type, with nothing to save. The page opens with the cursor at the end of the description, so you can type on at once, and a new task's with it in the name. Tasks, in a bar across its top, goes back to the Tasks page.

- From a design review, the user picked this page, kept as you type, over a dialog like New project's.
- The Tasks page takes the new name once you stop typing for a moment or leave the field, rather than at each key: handing each key to the sessions drew every chat again, which made typing lag with many sessions open.
- As the user asked, the project is picked from a dropdown: No project, which leaves the task for a session under Sessions, or one of the projects. It's drawn as a raised grey button that opens the app's menu, as New project's Machine was before New project asked first where a project runs.
- A task left with neither a name nor a description goes when you leave its page, as Apple Notes drops a note left empty.
