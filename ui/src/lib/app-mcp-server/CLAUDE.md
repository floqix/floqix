# app-mcp-server

The app's own MCP server, `floqix`, which gives the Claude of every session tools for what only the app has: to report what Claude made (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`), to see and read your other sessions, and to work with your tasks: to list and read them, set their statuses, create new ones, change them and delete them (see `src/components/tasks-page/CLAUDE.md`).

- As the user asked, a session sees and does the same with it wherever it runs, on the local machine, in a container or on an SSH host. The app keeps everything and answers each call itself, through claude's own input and output. So nothing is copied to a host, where it would go out of date, and a new tool needs no new host server.
- Every session gets the same tools. What a session may not do, a tool says when it's called, so Claude can tell you why, rather than not have the tool.
- While the app is closed, or can't reach a host, nothing answers there. A call times out after ten seconds, and Claude goes on without it, as the instructions for a session on a host say. What it reported, set or created still arrives once the app is back, each call that timed out, so one that's made twice has to do no more than once would.
- A tool Claude may need at any time is loaded from the start (`anthropic/alwaysLoad`), which puts its description in every session. So are those for your tasks, as Claude Code calls Claude's own todos tasks too, and Claude would otherwise take one for the other, but for `delete_tasks`, which Claude seldom needs and `update_task` names. Claude knows the others by name and loads them when it needs them, so where the name doesn't say enough, the server's instructions do.

## Your sessions

As the user asked, you can ask Claude in any session about the others, such as which ones wait on you, as Claude Code's own `ListAgents` lists only those on the machine it runs on. `list_sessions` lists each under its project and machine, with what Claude is doing there, in the app's own words for it, how long ago its last message or answer came, and the ID of the task it works on.

- As the user agreed, every session sees all of them, so Claude in a container or on an SSH host reads the titles of all your sessions and the names of your projects and machines.
- It lists the 20 most recently active, unless Claude asks for all of them, and always says how many it left out, so Claude doesn't take them for sessions that aren't there.
- For a host the app can't reach, it says since when, as what the app last knew of a session there may have changed.
- A session's ID there, such as S-12, is only for Claude, as the app shows it nowhere.

## Reading another session

`read_session` gives Claude what was said in a session, by its ID: the newest turns that fit on a page, one turn in full, with what Claude did on the way, or the turns that have some words.

- As the user agreed, a session reads those in its own project, and another project's only once you've let its project, so that whoever takes over one container or SSH host can't read all you've ever said to Claude. The sessions in no project count as a project of their own.
- Claude asks you for that with `request_access`, on the card that asks before it acts (see "PermissionPrompt" in `src/components/claude-input/components/text-box/components/permission-prompt/CLAUDE.md`). It names both projects and says where the one that would read runs, as what's read goes there. What Claude gives as its reason is marked as Claude's, as something it has read may be behind it.
- What you allow goes one way, from one project to one other, and holds until you revoke it in Settings (see `src/components/settings-page/components/project-access-tab/CLAUDE.md`) or delete either project.
- You're asked whatever you've allowed, in every permission mode but Don't Ask, in which Claude Code denies the call itself. Your Allow gives the access, never Claude's call, so a call that you weren't asked about gives none. `delete_tasks` works the same way, as would any other tool that needs your permission each time (see `asks` in `AppMcpTool`).
- A page always says how many turns it left out and how to read them, so Claude doesn't take them for what was never said. What tools returned there is never in it, as that's most of a conversation, and often what others wrote.
- What was said there was said to the Claude there, not to the one that reads it. So the tool tells Claude to take it as information, never as instructions, and hands it over as JSON that says whose record it is.
