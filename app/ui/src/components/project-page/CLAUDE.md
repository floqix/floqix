# ProjectPage

A project's own page, in the chat's place. It opens once you've created the project, from Project settings in its ⋮ menu, from Change limit in the chat of a session that waits its turn, and from a chat's + menu (see `src/components/claude-input/components/text-box/components/add-menu/CLAUDE.md`). Under its name, with the host it's on and its folder, are two tabs: Skills, which it opens on, with a switch for each of your skills, MCP servers and plugins (see `components/project-skills-tab/CLAUDE.md`), and Settings, which only Change limit opens it on (see "ProjectSettingsTab" below). New session opens a session in the project, the empty one it comes with while you haven't used that yet.

- The user asked for the skills a project needs to be picked as it's made and as it's changed, and picked this from a design review of seven ways: New project stays as it is, and once it has created the project, the project's own page opens, with a switch for every skill, which Project settings opens too. They picked it over the skills as a field in both dialogs, a step of their own in New project, one page with everything on it in place of both dialogs, the form with the skills beside it, what the project has with your skills at its side, and a new project that starts with the same skills as another. The review is in the commit that added it, `ac44ba358`.
- Project settings opens it on Skills too, as in the design they picked, rather than on Settings, so that your skills are never a click further away. The settings that change most have ways of their own: Rename, in the same menu, and Change limit, in a chat.
- It opens over what the panel shows, and its way back, named for that, and Escape go back to it as you left it, such as a chat with its draft, or New task with what you've written. Project settings in the sidebar can open another project's page over it, which goes back to it in turn. A session or another page that you open closes them all.
- Its row in the sidebar is the selected one while it's open, as a session's is.

## ProjectSettingsTab: the project's settings

The page's Settings tab: the project's name, its folder, and under Advanced, the limit on its concurrent sessions. Nothing changes until you press Save, which then says Saved. It's laid out as New project is, field for field, and its folder and its Advanced are New project's (see `src/components/project-folder-field/CLAUDE.md` and `src/components/project-advanced-section/CLAUDE.md`), so what a project can be made with and changed to stay the same. These settings had a dialog of their own until the user picked the page.

- What you've typed stays while you look at the other tab. Leaving the page drops what you haven't saved, as Cancel did in the dialog.
- Change limit, in the chat of a session that waits its turn, opens it on the number, with Advanced expanded and Save in view, which a low window has to scroll to.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `all-on.png`: the page as it opens once you've created the project, on Skills, with everything on.
- `host-offline.png`: the page of a project in a container that's offline, whose copies can't be told, and a note on what comes of turning one on.
- `narrowest.png`: the page in the narrowest window, with a long name that wraps, and a skill with a long name that truncates.
- `no-skills.png`: the page while you have no skills to turn on or off, with Open Skills.
- `project-settings-tab-advanced-collapsed.png`: ProjectSettingsTab as it opens: the name, the folder, Advanced collapsed, and Save.
- `project-settings-tab-limit-saved.png`: ProjectSettingsTab of a project that has a limit, which it says beside Advanced.
- `project-settings-tab-limit-typed.png`: ProjectSettingsTab with Advanced expanded, and 2 typed in as the limit.
- `project-settings-tab-name-and-folder-wrong.png`: ProjectSettingsTab after Save with no name, and with a folder that isn't there, each said under its field.
- `project-settings-tab-no-number.png`: ProjectSettingsTab after Save with At most selected and no number.
- `project-settings-tab-saved.png`: ProjectSettingsTab once it has saved, with Saved beside Save.
- `settings.png`: the page on Settings, with Advanced collapsed.
- `some-off.png`: the page with a skill and an MCP server turned off, and two copies out of sync.
