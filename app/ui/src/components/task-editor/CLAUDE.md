# TaskEditor

What a task is written in, on its page (see `src/components/task-page/CLAUDE.md`) and on the page New task opens (see `NewTaskPage` in `src/components/CLAUDE.md`): its name as the page's heading, typed straight into, the project it's for under it, with what that project gives Claude (see below), and under a line its description, which Enter in the name goes on to, with its images over it (see Images below). Tasks, in a bar across the top, goes back to the Tasks page.

- What you type is kept once you stop typing for a moment or leave the field, rather than at each key: handing each key to the sessions drew every chat again, which made typing lag with many sessions open.
- As the user asked, the project is picked from a dropdown: No project, which leaves the task for a session under Sessions, or one of the projects. It's drawn as a raised grey button that opens the app's menu, as New project's Machine was before New project asked first where a project runs.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `add-images-button.png`: AddImagesButton: the + at the page's foot.
- `customizations-folded.png`: the project's skills, MCP servers and plugins folded to their counts.
- `images-with-problem.png`: two images over the description, and what it couldn't add, in red.
- `many-customizations.png`: a project with twelve skills, all shown, with Show less, and an MCP server with a long name.
- `name-missing.png`: Give the task a name., under an empty name, after Create task.
- `skill-card-open.png`: a skill's card open from its name, with Add to the description.
- `skill-in-description.png`: a skill added to the description as a chip, Saved at the top.
- `skill-list-none-named.png`: SkillList: none named yet, how to name one.
- `skill-list-unreadable.png`: SkillList: Named skills, saying it couldn't read the skills, with Try again.
- `skill-list-with-typo.png`: SkillList: two skills the description names, and a typo, with its amber triangle and dashed edge.

## What the project gives Claude

Beside the project, the page says how many skills, MCP servers and plugins it gives Claude, on top of those Claude has everywhere, such as "4 skills · 2 MCP servers · 1 plugin", and under it, their names, a row for each kind. Clicking the line folds the names away, or brings them back, and the app remembers that for every task. A row shows eight of a kind, then Show 16 more. Click a name for a card that says what it is: what a skill does; what an MCP server runs, or its URL; or which marketplace a plugin is from, and how many of the skills and MCP servers are its own. A skill's card also adds it to the description, where the cursor is or at the end, or, once the description names it, shows it there.

- As the user picked from a design review, the names are under the project (B), over how many of each alone, with the names in a list that opens from it (A), a side panel with everything Claude has there (C), and the project's skills after those the description names, under it (D). The review is in the commit that added it, `cdfb22ff`.
- As the user asked, what's assigned to the project is there, and that's all: the page doesn't say that an MCP server needs you to sign in or failed to connect, the line has no "Adds" before what it counts, and nothing says what Claude has in every project, as the review's B did at the bottom.
- What a project gives is the skills in its `.claude/skills`, the MCP servers in its `.mcp.json` and those you've added for it alone, and the plugins its settings enable that are installed, with the skills and MCP servers those bring. An MCP server you've disabled there isn't one, as Claude doesn't have it. No project gives nothing, so nothing shows, and a project with nothing of its own says so.
- What you've added yourself, on the Skills page or in Claude Code, isn't among them, though Claude has what's on of it in the project (see "What Claude has in a project" in `src/lib/customizations/floqix-folders/CLAUDE.md`). claude says the same of a copy as of a skill in the project's `.claude/skills`, so the app tells them apart by the names of your skills that are on. On a host, it can't see whether the project has one of its own by such a name, which claude has in place of the copy, so there the page leaves that out too.
- It comes from the same claude as the skills the description can name (see below), so it's the same on the local machine, in a container and on an SSH host, and while the project's host is offline, the page says it couldn't read it, with Try again. claude names an MCP server without connecting to it first, so the page doesn't wait for that.
- A task that Claude has started on shows none of it, as its session already runs with what it has. It stays while you're on the page as you press Start, so nothing moves under you.

## Images

You add images to a task as you do to a message in the chat: paste them, drop them anywhere on the page, or pick them with the + at the left of its foot. They show as tiles over the description. Click one to see it large, and its ✕ removes it.

- As the user picked from a design review, a task's images are tiles over the description, as in the chat, rather than numbered thumbnails under it or images in its text. The review is in the commit that added it, `e3582967`.
- The app keeps its own copy of each image, in `task-images` in its data folder (`TaskImageFiles` in `lib/`), rather than in the system's temporary folder, where the chat's go, as a task can wait for weeks.
- Removing an image, or deleting its task, leaves its copy there until the app starts again at least a day later, which deletes every copy that no task or draft uses. If the saved tasks can't be read then, it deletes none.
- Claude gets the images with the message that starts the task (`taskImages` in `ClaudeInput`), and again each time it reads the task (`GetTaskTool` in `src/lib/app-mcp-server/`), so an image added later reaches it too.
- A task holds images only, PNG, JPEG, GIF or WebP, the kinds Claude can see, and 16 MB of them in all, as much as a session on a host takes in one message.

## Skills in the description

Type / in the description to name a skill that a session on the task would have: Claude reads a skill named in a message's text as your permission to use it, though it doesn't run it there as one at a message's start would (see Claude Code's skills docs). The skill menu opens at the slash, with the chat's slash menu's rows and matching, and the skill you pick becomes a chip in the text, as does a skill's whole name you type and end with a space or a line break, and each in text you paste or drop. Backspace after a chip deletes it whole. With the cursor on a chip or a skill named in text, a card under it says what it does, or that the project has no such skill, with Change to … for a typo. Under the description, Named skills lists each skill it names, once each, warning of a typo or a skill the project doesn't have, and clicking one puts the cursor on it.

- As the user picked from a design review, skills are chips in the text (C), with the list under the description from another option (D), over the menu alone (A), and marks in plain text with a card at the cursor (B). The review is in the commit that added it, `c936a366`.
- The description is still kept as text, a chip as its /name, so Claude gets it as it was written, and each skill it names becomes a chip again when the page opens. A chip whose skill the project doesn't have, as after you pick another project, stays, grey and struck through, until the page closes.
- The skills come from claude itself, as the chat's slash menu's do: from a claude started in the task's project's folder, on its host, or where the app started for No project, with what's on in the project and no skills installed in its session (`TabClaudeManager.customizationsForTask`). So it's the same on the local machine, in a container and on an SSH host. They're read as the page opens and when you pick another project, and kept for the app's run, so a page shows the last ones at once. Those that come with Claude Code are listed too, such as /code-review, the review's own example, with /init and /security-review, which Claude can run as it does a skill, but not its other commands, such as /compact, or MCP servers' prompts, which a message can't use. An older Claude Code, such as 2.1.325, doesn't say which of its commands are skills, so there only those two are. A plain word such as /runs, often a route, isn't taken for a typo of one that comes with Claude Code, such as /run, as those are in every project. The skills that come with the app have their full names here, such as /floqix:task, which the chat's slash menu lists as /task: in a task's description, /task or /tasks is often a route, which the page would take for the skill, or for a typo of it. While its host is offline, or claude can't say, the list says it couldn't read them, with Try again, and nothing is marked missing.
- The menu opens only while you type a name, not when you click into one, and closes once nothing matches, so a path such as /etc/hosts doesn't keep it open. Enter picks a skill only while one is picked in the menu, so a typo is never swapped without your seeing it.
