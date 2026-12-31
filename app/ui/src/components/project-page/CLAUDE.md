# ProjectPage

A project's own page, in the chat's place. It opens once you've created the project, from Project settings in its ⋮ menu, from Change limit in the chat of a session that waits its turn, and from a chat's + menu (see `src/components/claude-input/components/text-box/components/add-menu/CLAUDE.md`). Under its name, with the host it's on and its folder, are two tabs: Skills, with a switch for each of your skills, MCP servers and plugins (see `components/project-skills-tab/CLAUDE.md`), and Settings (see "ProjectSettingsTab" below). New session opens a session in the project, the empty one it comes with while you haven't used that yet.

- The user asked for the skills a project needs to be picked as it's made and as it's changed, and picked this from a design review of seven ways: New project stays as it is, and once it has created the project, the project's own page opens, with a switch for every skill, which Project settings opens too. They picked it over the skills as a field in both dialogs, a step of their own in New project, one page with everything on it in place of both dialogs, the form with the skills beside it, what the project has with your skills at its side, and a new project that starts with the same skills as another. The review is in the commit that added it, `ac44ba358`.
- It opens over what the panel shows, and its way back, named for that, and Escape go back to it as you left it, such as a chat with its draft, or New task with what you've written. Project settings in the sidebar can open another project's page over it, which goes back to it in turn. A session or another page that you open closes them all.
- Its row in the sidebar is the selected one while it's open, as a session's is.

## ProjectSettingsTab: the project's settings

The page's Settings tab: the project's name, its folder, and under Advanced, the limit on its concurrent sessions. Nothing changes until you press Save, which then says Saved. It's laid out as New project is, field for field, and its folder and its Advanced are New project's (see `src/components/project-folder-field/CLAUDE.md` and `src/components/project-advanced-section/CLAUDE.md`), so what a project can be made with and changed to stay the same. These settings had a dialog of their own until the user picked the page.

- What you've typed stays while you look at the other tab. Leaving the page drops what you haven't saved, as Cancel did in the dialog.
- Change limit, in the chat of a session that waits its turn, opens it on the number, with Advanced expanded.
