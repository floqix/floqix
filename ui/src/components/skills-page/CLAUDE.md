# SkillsPage

The Skills page, which the sidebar's Skills row opens in the panel, in the chat's place: the skills you've found on this computer, each a folder with a SKILL.md in it, kept in the app's data folder. Each is listed with what it's for, with a search over them. A click opens its details beside the list, in a side panel whose left edge you drag to resize it (`SidePanel`, see `src/components/common/CLAUDE.md`): where it is (Personal, a project's name, or the folder it's in), where Claude uses it, its SKILL.md and its files, with Show in folder and Remove, which asks first and takes it off the list without touching its folder.

Add skills opens the system's folder picker, searches the folder picked and the folders in it for skill folders, and lists what it found with checkboxes. A skill already in the list is greyed out, and one with the same name as a skill in the list, or above it in the search, starts unchecked, so many copies of one skill add one. The search leaves out `.git`, `node_modules`, the worktrees in `.claude/worktrees`, and skills in hidden folders, and stops after 20,000 folders, saying so.

- The user picked this layout from a design review. As the user asked, it has no filters by where skills are, and Add skills sits beside the title, with the line under the title clear of it.
- As the user asked, a row doesn't say where its skill is: only the details do.
- The list doesn't change what Claude loads: Claude Code loads a personal skill or a project's from where its folder is, and any skill in the sessions it's installed in (see the + menu below).
- As the user asked, the list stays where it is as the details open, close or change width: where they reach into it, they narrow it from its right rather than move it, though that can leave room on its left (see the centre panel in `src/pages/CLAUDE.md`).
- The + menu under a chat's text box lists these skills, to install them in its session (see `src/components/claude-input/components/text-box/components/add-menu/CLAUDE.md`).
