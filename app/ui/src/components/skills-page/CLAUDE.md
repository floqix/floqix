# SkillsPage

The Skills page, which the sidebar's Skills row opens in the panel, in the chat's place, with three tabs across the top of its list: Skills, which it opens on, MCP servers and Plugins (see "MCP servers" and "Plugins" below). Each tab says what it lists under the page's title, with a search over it that keeps its words from one tab to the other.

- The user picked the tabs from a design review, over a section for each kind on one page, one list of both with a filter, and tabs down the left as Settings has them, as VS Code and Devin Desktop give each kind a tab.

## Skills

The skills you've found on your local machine, each a folder with a SKILL.md in it, kept in the app's data folder, and beside them, by name, the skills in each of your projects' own `.claude/skills` (see "Project skills" below). Each is listed with its description, with a search over them. A click opens its details beside the list, in a side panel whose left edge you drag to resize it (`SidePanel`, see `src/components/common/CLAUDE.md`): a short summary, so you see at a glance what each skill does as you click down the list. It says where the skill is (Personal, a project's name, or the folder it's in), what it's for, the sections its instructions have, how long they are, its folder and its files, with Read SKILL.md, Show in folder, and Remove, which asks first and takes it off the list without touching its folder.

Read SKILL.md, or one of the sections, opens the skill on a page of its own in the list's place, laid out as a task's page is: what it's for, its buttons, and its instructions drawn from their Markdown as Claude's replies are, in the panel's column, with an outline of their sections beside them where there's room, which scrolls to one. Skills, over the page, or Escape, goes back to the list and the details as you left them.

- The user picked this from a design review, as the details showed SKILL.md as written, in monospace, about 45 characters to a line, which was hard to read. It was their own idea, over nine others: the Markdown drawn in the panel as it was, the panel in tabs (Overview, Instructions with Preview and Source, Files), a panel that expands to the whole page, the sections as folds in the panel, the instructions in a dialog, a page of its own with no panel, the skill's folder shown as files beside a viewer, a summary with the start of the instructions fading out, and the list folding into a column of names beside the skill. The review is in the commit that added it, `7d7cd011`.
- The details no longer say where Claude uses the skill, as the review left that out: the line under the name says where it is.

After your skills come the ones that come with Floqix, its system skills (see `plugin/CLAUDE.md` in the app's folder), folded away under a quiet line that says how many there are, "2 system skills", until you click it to unfold them. A search finds them too, and the line counts the ones it matches. Their details say Comes with Floqix, and as they can't be removed, Remove is disabled, and pointing at it says why. Show in folder still opens a system skill's folder.

- The user picked this from a design review: hidden until you ask for them, behind a line that says they're there, over a row in a ⋮ menu, a checkbox beside the search, and a setting in Settings. "System" is the word the review recommended and showed with it, as Codex calls the skills it ships, and Android, Docker and pgAdmin what they hide until you ask, over built-in, bundled, from Floqix and harness.

Add skills opens the system's folder picker, searches the folder picked and the folders in it for skill folders, and lists the skills it found with checkboxes, one row for each. Folders whose SKILL.md gives the same name are copies of one skill, such as a repository's copies for different AI tools: its row adds one copy, Claude Code's, in a `.claude` folder, or else the first, names that copy's folder, and lists them all, to pick another. A skill already in the list is disabled, and one with the same name as a skill in the list starts unchecked. The search leaves out `.git`, `node_modules`, the worktrees in `.claude/worktrees`, and the skill folders that Claude Code leaves out, whose name or whose parent's starts with a dot. It also leaves out the skills made for other tools, in a hidden folder other than `.claude`, such as `.cursor/skills`, which Claude Code never loads, and those in test folders, which are tests' data, saying how many. It stops after 20,000 folders, saying so.

- The user picked this layout from a design review. As the user asked, it has no filters by where skills are, and Add skills sits beside the title, with the line under the title clear of it.
- A row of yours doesn't say where its skill is: only the details do. A project skill's row does (see "Project skills").
- The user picked Add skills' one row for each skill, however many copies the folder holds, from a design review, after the impeccable repository listed one skill 27 times, as `npx skills` offers each skill once and Font Book offers the copies of a font to pick from.
- On the local machine, the list doesn't change what Claude loads: Claude Code loads a personal skill or a project's from where its folder is, and any skill in the sessions it's installed in (see the + menu below).
- As the user asked, the list stays where it is as the details open, close or change width: where they reach into it, they narrow it from its right rather than move it, though that can leave room on its left (see the centre panel in `src/components/CLAUDE.md`). In a window too narrow for both, such as one 800px wide, they cover it, as beside them it would get 212px, a word to a line in places. Their ✕ or Escape then gives it back as you left it, with the focus on the row they're about.
- The + menu under a chat's text box lists these skills, to install them in its session (see `src/components/claude-input/components/text-box/components/add-menu/CLAUDE.md`).

### Project skills

Claude Code loads every skill in a project's own `.claude/skills` in that project's sessions, so the list has them too, for every project in the sidebar, on the local machine, in a container or on an SSH host, read where the project is each time the page opens (see "Project skills" in `app/host/CLAUDE.md`). They're listed among yours, by name, and each row ends with a grey label: the project's name after the icon the sidebar gives where it is, a folder, a box for a container or a rack for an SSH host. Their details say "Project skill in" the project, and, for a project on the local machine, when one of your personal skills has the same name, that Claude Code loads yours in its place, as a personal skill comes before a project's.

- The user picked the label on the row from a design review, over a section for each project, a switch between yours and the projects' skills, and a project picker that showed what Claude has in one project. It sets aside, for project skills alone, the rule that a row doesn't say where its skill is.
- A project skill can't be taken off the list, as it's listed because it's in the project: its Remove is disabled, and pointing at it says to delete its folder there instead. Show in folder is there only for a project on the local machine.
- A project you've also added a skill from by hand lists that skill once, as yours.
- A project whose container or host the app can't reach, or whose host server is from before it could read them, lists none.
- As the user asked, the app no longer syncs your skills to containers and hosts, which it did from 24 December 2026: a session there has the project's own skills, those on the host and the system skills, which the app sends as it starts claude there (see `plugin/CLAUDE.md` in the app's folder), and the + menu's Skills is disabled there. The copies in a project's `.floqix` there aren't that: claude doesn't load them (see "Copies in each project").

## MCP servers

The MCP servers Claude has in every session: yours, from your Claude Code settings and your claude.ai account, which the app asks claude for each time the page opens, as claude connects to each, without calling the model, which takes a few seconds; and after them the ones that come with Floqix, its system MCP servers, such as `floqix`, which gives Claude the tools to report what it made, to list and read your sessions and to ask you for access to another project's, and to list your tasks, read one, set its status, create one, change one and delete some (see `lib/systemMcpServers.main.ts`), folded away under a quiet line as the system skills are. A row has the server's command or URL under its name, and at its right how many tools it gives Claude, or Needs sign-in, Failed, Connecting… or Disabled, the words of the Claude Code extension for VS Code, short enough to leave room for the name in a narrow list. While one of yours needs a sign-in or has failed to connect, the tab has an orange triangle or a red circle after its name, as the Performance page marks its tabs, so it doesn't hide behind the tab. A click opens its details, as a skill's: where it comes from, whether Claude Code connects to it, with Check again while it doesn't, which asks claude again, where Claude has it, its tools, and how it runs.

- As with skills, a row doesn't say where its server comes from: only the details do.
- claude is asked in your home folder, so a project's own servers, in its `.mcp.json`, don't show. A task's page names those its project has, and its skills and plugins (see "What the project gives Claude" in `src/components/task-editor/CLAUDE.md`).
- The page doesn't add servers yet, nor sign you in to one: Claude Code's `claude mcp` and `/mcp` do, and claude.ai's connectors on claude.ai.
- With `--mock-claude`, the tab lists the mock's servers, one in each state, rather than asking claude, and removes and puts them back in the mock alone, touching no settings (see `lib/claude-mcp/mockClaudeMcp.main.ts`).

### Removing an MCP server

A server's details have Remove, as a skill's do, which asks first, saying what removing it does, and then removes it from Claude Code (see `lib/claude-mcp/real-claude-mcp/mcp-server-removal/`). One in your Claude Code settings, or in your home folder's `.mcp.json`, is removed from them, as `claude mcp remove` does. A claude.ai connector, or a server a plugin or your organization's managed settings give, which Floqix can't remove from where it comes from, is blocked by its name in your own Claude Code settings instead (`deniedMcpServers`, in `~/.claude/settings.json`), and stays where it comes from, such as on your claude.ai account. Those blocked fold away after your servers, under a quiet line such as "1 removed MCP server", as the system ones do, and a removed one's details have Put back, which stops blocking it. The system MCP servers can't be removed: their Remove is disabled, and pointing at it says why, as a system skill's does.

- The user picked Remove in the details, asking first, from a design review, as a skill's is, over a trash on each row that removes at once with Undo, a switch on each row that disables a server, and a ⋮ menu on each row.
- As the user agreed, removing holds for every Claude Code session on the local machine, in Floqix and in a terminal, as the page lists what Claude has in every session. In a terminal, claude may say that a blocked server is blocked by enterprise policy, its words for any blocked server.
- The removed list is every server your own settings block by name, whether the page blocked it or you did by hand.

## Plugins

The plugins installed in Claude Code, which the app asks claude for each time the page opens (`claude plugin list --json`), each read from its folder for what it's for and what it gives Claude. A row has the plugin's name, what it's for under it, and at its right Enabled, Disabled, or Failed, in red as an MCP server's, for one Claude Code couldn't load. After yours, the plugins built into Claude Code fold away under a quiet line, such as "9 built-in plugins", as the system skills do. A click opens its details: where it comes from (its marketplace, Built into Claude Code, or Managed by your organization), what it's for, whether Claude Code loads it, and why it couldn't when it failed to, where Claude has it, its skills, commands, subagents, hooks and MCP servers, and its version, author and ID.

- Its details have Disable or Enable, which changes it at once, and Uninstall, which asks first, as an MCP server's Remove does (`claude plugin disable`, `enable` and `uninstall`, in the settings that install it). A change applies to the sessions Claude Code starts from then on, in Floqix and in a terminal, which the details say.
- One built into Claude Code has no Uninstall, and one your organization manages has neither button, and its state says why.
- As with the MCP servers, the tab lists what Claude has in every session, so a project's own plugins don't show, though a task's page names those its project has. claude is asked in your home folder, and lists the plugins that projects' own settings install too, as disabled, so the app leaves those out: Enable there would turn one on in every session, not in its project, and Uninstall would fail.
- The tab lists the local machine's plugins only, not those of Claude in a container or on an SSH host.
- claude gives the same reasons for a plugin that didn't load at all as for one that loaded without a part, such as its hooks, and doesn't say which it was, so the details say "couldn't load it, or part of it".
- The page doesn't install plugins or add marketplaces yet: Claude Code's `claude plugin` and `/plugin` do.
- No design review picked this: it follows the MCP servers tab, its rows, details and fold, so it reads as the same page.
- With `--mock-claude`, the tab lists the mock's plugins, of each kind, and changes them in the mock alone, touching no settings (see `lib/claude-plugins/mockClaudePlugins.main.ts`).

## Copies in each project

As the user asked, every project has a `.floqix` folder in its own, with copies of what you've added: the skills in your list, the plugins you've installed in Claude Code, and the MCP servers in your own Claude Code settings, those of its user scope. A `CLAUDE.md` in it says not to modify the folder, as Floqix updates it. `FloqixFolders`, in `lib/floqix-folders/`, has all of that done, by the app itself for a project on the local machine, and by the host server for one in a container or on an SSH host. What's in the folder, and how it's written, is in "The .floqix folder" in `app/host/CLAUDE.md`.

- As the user asked, each is copied once, as you add it, and for now not again as it changes. You add a skill on this page, so it's copied at once. A plugin or an MCP server you add in Claude Code, which doesn't tell the app, so it's copied once the app finds it: ten seconds after it starts, and each time this page opens.
- A project gets its folder as soon as the app has the project, with copies of all you've added by then, and one in a container or on an SSH host once the app is connected to it.
- The app keeps no record of what it has copied. Each folder says what it has, and gets what it lacks, so what couldn't be copied, as while a host was offline, is copied once it can be, and a copy that's deleted comes back.
- Adding a skill to the list replaces the copies by its folder's name, so removing it from the list and adding it again gives every project the skill as it is now. Of two skills whose folders have the same name, the one you added last is copied.
- Removing a skill, a plugin or an MCP server leaves its copies, and so does deleting a project, or giving it another folder, which leaves the one it had as it was.
- What comes from somewhere else isn't copied: the system skills and MCP servers, which the app gives each session itself, a claude.ai connector, whose sign-in is your account's, and a plugin that's built into Claude Code or that your organization manages.
- An MCP server is copied with all of its config, a token in it too, to a container or an SSH host as well, as Claude couldn't use the copy without it. So git ignores the folder, and only you can read the file that the servers are in.
- A skill or a plugin isn't copied when its files come to more than 20 MB, or when it has a link that leads out of its folder, such as to your SSH keys, or to another folder (see `FolderFiles`), which the app logs. A host whose host server is from before it could take copies gets none until it's updated. The page shows nothing of the copies yet.
- Claude loads nothing from the folder yet, in a session on any of the three.
- With `--mock-claude`, the app copies the mock's MCP servers, into the real folders of the projects it has on the local machine, and none of the mock's plugins, as they have no folder. A mock host keeps none of the copies it's sent.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`). A skill's own page has its crops in `components/skill-page/`.

- `add-skills-open.png`: Add skills open over the page, with the skills it found in the folder picked.
- `empty.png`: the Skills tab with no skills yet, saying how to add them.
- `mcp-server-details.png`: a failed MCP server's details beside the list, with Check again.
- `mcp-server-removed.png`: a removed MCP server folded under its own line, its details with Put back.
- `mcp-servers.png`: the MCP servers tab, each server with its tools, Failed or Needs sign-in, and the tab marked with a red circle.
- `mcp-servers-no-claude.png`: the MCP servers tab saying it can't ask Claude Code, which isn't installed.
- `mcp-servers-system.png`: the system MCP servers unfolded, floqix's details saying what it's for.
- `narrowest.png`: the Skills tab in the narrowest window, the line under the title below the search and Add skills.
- `plugin-details.png`: a managed plugin's details beside the list, with what it gives Claude and no buttons.
- `plugin-disabled.png`: a plugin just disabled, its row saying Disabled and its details offering Enable.
- `plugin-failed.png`: a plugin Claude Code couldn't load, its row saying Failed and its details saying why.
- `plugins.png`: the Plugins tab, each plugin Enabled, Disabled or Failed, the built-in ones folded under a line.
- `plugins-built-in.png`: the built-in plugins unfolded, one's details with no Uninstall.
- `plugins-no-claude.png`: the Plugins tab saying it can't ask Claude Code, which isn't installed.
- `project-skills.png`: a project's own skills listed among yours, each ending with its project's name.
- `remove-mcp-server-asks.png`: an MCP server's Remove asking first, saying what removing a claude.ai connector does.
- `remove-skill-asks.png`: Remove asking first, saying the skill's folder stays where it is.
- `search.png`: the search open with words typed, listing only the skills that match.
- `search-no-match.png`: a search that finds no skill, saying so, with Clear search.
- `skill-details.png`: a personal skill's details beside the list, with its sections and its facts (`e2e/screenshots/skills-details-win32.png`).
- `skill-details-covering.png`: the details covering the list in the narrowest window (`e2e/screenshots/skills-details-narrow-win32.png`).
- `skill-details-project-skill.png`: a project skill's details, with Remove disabled (`e2e/screenshots/skills-project-skill-details-win32.png`).
- `skills-list.png`: the Skills tab listing three skills, with the system skills folded under a line.
- `system-skill-remove-disabled.png`: a system skill's details covering the list, pointing at its disabled Remove saying why.
- `system-skills-open.png`: the system skills unfolded under your skills, saying they come with Floqix.
