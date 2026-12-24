# TaskEditor

What a task is written in, on its page (see `src/components/task-page/CLAUDE.md`) and on the page New task opens (see `NewTaskPage` in `src/components/CLAUDE.md`): its name as the page's heading, typed straight into, the project it's for under it, and under a line its description, which Enter in the name goes on to, with its images over it (see Images below). Tasks, in a bar across the top, goes back to the Tasks page.

- What you type is kept once you stop typing for a moment or leave the field, rather than at each key: handing each key to the sessions drew every chat again, which made typing lag with many sessions open.
- As the user asked, the project is picked from a dropdown: No project, which leaves the task for a session under Sessions, or one of the projects. It's drawn as a raised grey button that opens the app's menu, as New project's Machine was before New project asked first where a project runs.

## Images

You add images to a task as you do to a message in the chat: paste them, drop them anywhere on the page, or pick them with the + at the left of its foot. They show as tiles over the description. Click one to see it large, and its ✕ removes it.

- As the user picked from a design review, a task's images are tiles over the description, as in the chat, rather than numbered thumbnails under it or images in its text. The review is in the commit that added it, `e3582967`.
- The app keeps its own copy of each image, in `task-images` in its data folder (`TaskImageFiles` in `lib/`), rather than in the system's temporary folder, where the chat's go, as a task can wait for weeks.
- Removing an image, or deleting its task, leaves its copy there until the app starts again at least a day later, which deletes every copy that no task or draft uses. If the saved tasks can't be read then, it deletes none.
- Claude gets the images with the message that starts the task (`taskImages` in `ClaudeInput`), and again each time it reads the task (`GetTaskTool` in `src/lib/app-mcp-server/`), so an image added later reaches it too.
- A task holds images only, PNG, JPEG, GIF or WebP, the kinds Claude can see, and 16 MB of them in all, as much as a session on a host takes in one message.
