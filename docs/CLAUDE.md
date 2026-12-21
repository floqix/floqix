# docs

`images/` holds the screenshots in the repository's `README.md`. Take them again when the parts of the app they show change. `logo/` holds the logo, with its notes in `logo/CLAUDE.md`.

## Taking the screenshots

- Take them from the app run hidden, as "Checking the app" in the `run-floqix` skill says, with a `--user-data-dir` of its own, never from the user's sessions. Have Claude work in a small project you make in your scratchpad, a git repository so that Fork works, rather than in this one, whose `CLAUDE.md` would have it make worktrees and merge into `main`.
- Hold the page at 1200 by 760 with a device scale factor of 2 (`Emulation.setDeviceMetricsOverride`), so each window is 2400 by 1520 pixels and sharp on high-density screens. The Skills page's is 1200 by 700 (see below). The override lasts only while the DevTools connection that set it stays open, so keep one connection open for the whole session.
- Before you keep a screenshot, check that no path from this computer, and so the user's name, shows in it. A subagent's prompt and its tool calls, a skill's Folder, the popup that adds skills, and a command's output can all show one: frame the shot so they don't, as the agent map's is opened over the end of its conversation, where none shows, and the Skills page's is short enough to leave the Folder out.
- Hide only what's passing and covers the content, such as the Jump to latest button, and leave everything else as the app draws it.
