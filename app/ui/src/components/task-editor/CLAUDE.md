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

## Skills in the description

Type / in the description to name a skill that a session on the task would have: Claude reads a skill named in a message's text as your permission to use it, though it doesn't run it there as one at a message's start would (see Claude Code's skills docs). The skill menu opens at the slash, with the chat's slash menu's rows and matching, and the skill you pick becomes a chip in the text, as does a skill's whole name you type and end with a space or a line break, and each in text you paste or drop. Backspace after a chip deletes it whole. With the cursor on a chip or a skill named in text, a card under it says what it does, or that the project has no such skill, with Change to … for a typo. Under the description, Skills lists each skill it names, once each, warning of a typo or a skill the project doesn't have, and clicking one puts the cursor on it.

- As the user picked from a design review, skills are chips in the text (C), with the list under the description from another option (D), over the menu alone (A), and marks in plain text with a card at the cursor (B). The review is in the commit that added it, `c936a366`.
- The description is still kept as text, a chip as its /name, so Claude gets it as it was written, and each skill it names becomes a chip again when the page opens. A chip whose skill the project doesn't have, as after you pick another project, stays, grey and struck through, until the page closes.
- The skills come from claude itself, as the chat's slash menu's do: from a claude started in the task's project's folder, on its host, or where the app started for No project, with no skills installed in its session (`TabClaude.skillsForTask`). So it's the same on the local machine, in a container and on an SSH host. They're read as the page opens and when you pick another project, and kept for the app's run, so a page shows the last ones at once. Only skills and plugins' skills are listed, not Claude Code's own commands or MCP servers' prompts, which a message can't use. While its host is offline, or claude can't say, the list says it couldn't read them, with Try again, and nothing is marked missing.
- The menu opens only while you type a name, not when you click into one, and closes once nothing matches, so a path such as /etc/hosts doesn't keep it open. Enter picks a skill only while one is picked in the menu, so a typo is never swapped without your seeing it.
