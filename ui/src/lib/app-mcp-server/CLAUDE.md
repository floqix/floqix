# app-mcp-server

The app's own MCP server, `floqix`, which gives the Claude of every session tools for what only the app has: to report what Claude made (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`), to see your other sessions, and, once you've written down a task, to work with your tasks (see `src/components/tasks-page/CLAUDE.md`).

- As the user asked, a session sees and does the same with it wherever it runs, on the local machine, in a container or on an SSH host. The app keeps everything and answers each call itself, through claude's own input and output. So nothing is copied to a host, where it would go out of date, and a new tool needs no new host server.
- Every session gets the same tools. What a session may not do, a tool says when it's called, so Claude can tell you why, rather than not have the tool.
- While the app is closed, or can't reach a host, nothing answers there. A call times out after ten seconds, and Claude goes on without it, as the instructions for a session on a host say. What it reported or set still arrives once the app is back.
- A tool Claude may need at any time is loaded from the start (`anthropic/alwaysLoad`), which puts its description in every session. Claude knows the others by name and loads them when it needs them, so where the name doesn't say enough, the server's instructions do.

## Your sessions

As the user asked, you can ask Claude in any session about the others, such as which ones wait on you, as Claude Code's own `ListAgents` lists only those on the machine it runs on. `list_sessions` lists each under its project and machine, with what Claude is doing there, in the app's own words for it, how long ago its last message or answer came, and the ID of the task it works on.

- As the user agreed, every session sees all of them, so Claude in a container or on an SSH host reads the titles of all your sessions and the names of your projects and machines.
- It lists the 20 most recently active, unless Claude asks for all of them, and always says how many it left out, so Claude doesn't take them for sessions that aren't there.
- For a host the app can't reach, it says since when, as what the app last knew of a session there may have changed.
- A session's ID there, such as S-12, is only for Claude, as the app shows it nowhere.
