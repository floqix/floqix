# SkillsPage

The Skills page, which the sidebar's Skills row opens in the panel, in the chat's place, with three tabs across the top of its list: Skills, which it opens on, MCP servers and Plugins (see "MCP servers" and "Plugins" below). Each tab says what it lists under the page's title, with a search over it that keeps its words from one tab to the other.

- The user picked the tabs from a design review, over a section for each kind on one page, one list of both with a filter, and tabs down the left as Settings has them, as VS Code and Devin Desktop give each kind a tab.

## Skills

The skills you've found on your local machine, each a folder with a SKILL.md in it, kept in the app's data folder. Each is listed with its description, with a search over them. A click opens its details beside the list, in a side panel whose left edge you drag to resize it (`SidePanel`, see `src/components/common/CLAUDE.md`): where it is (Personal, a project's name, or the folder it's in), where Claude uses it, its SKILL.md and its supporting files, with Show in folder and Remove, which asks first and takes it off the list without touching its folder.

After your skills come the ones that come with Floqix, its system skills (see `plugin/CLAUDE.md` in the app's folder), folded away under a quiet line that says how many there are, "2 system skills", until you click it to unfold them. A search finds them too, and the line counts the ones it matches. Their details say Comes with Floqix, and as they can't be removed, Remove is disabled, and pointing at it says why. Show in folder still opens a system skill's folder.

- The user picked this from a design review: hidden until you ask for them, behind a line that says they're there, over a row in a ⋮ menu, a checkbox beside the search, and a setting in Settings. "System" is the word the review recommended and showed with it, as Codex calls the skills it ships, and Android, Docker and pgAdmin what they hide until you ask, over built-in, bundled, from Floqix and harness.

Add skills opens the system's folder picker, searches the folder picked and the folders in it for skill folders, and lists the skills it found with checkboxes, one row for each. Folders whose SKILL.md gives the same name are copies of one skill, such as a repository's copies for different AI tools: its row adds one copy, Claude Code's, in a `.claude` folder, or else the first, names that copy's folder, and lists them all, to pick another. A skill already in the list is disabled, and one with the same name as a skill in the list starts unchecked. The search leaves out `.git`, `node_modules`, the worktrees in `.claude/worktrees`, and the skill folders that Claude Code leaves out, whose name or whose parent's starts with a dot. It also leaves out the skills made for other tools, in a hidden folder other than `.claude`, such as `.cursor/skills`, which Claude Code never loads, and those in test folders, which are tests' data, saying how many. It stops after 20,000 folders, saying so.

- The user picked this layout from a design review. As the user asked, it has no filters by where skills are, and Add skills sits beside the title, with the line under the title clear of it.
- As the user asked, a row doesn't say where its skill is: only the details do.
- The user picked Add skills' one row for each skill, however many copies the folder holds, from a design review, after the impeccable repository listed one skill 27 times, as `npx skills` offers each skill once and Font Book offers the copies of a font to pick from.
- On the local machine, the list doesn't change what Claude loads: Claude Code loads a personal skill or a project's from where its folder is, and any skill in the sessions it's installed in (see the + menu below).
- As the user asked, the list stays where it is as the details open, close or change width: where they reach into it, they narrow it from its right rather than move it, though that can leave room on its left (see the centre panel in `src/components/CLAUDE.md`). In a window too narrow for both, such as one 800px wide, they cover it, as beside them it would get 212px, a word to a line in places. Their ✕ or Escape then gives it back as you left it, with the focus on the row they're about.
- The + menu under a chat's text box lists these skills, to install them in its session (see `src/components/claude-input/components/text-box/components/add-menu/CLAUDE.md`).

### Synced to containers and hosts

Claude in a container or on an SSH host can't reach the skills on the local machine, so the app copies them there. While there's a container, or an SSH host with a project, a skill's details have Synced to, with a row for each container and each project on an SSH host (`SyncTargets` in `src/lib/syncTargets.ts`): the folder the skill goes in, how it stands there, why it failed, with Retry, and a switch. The end of the skill's row sums them up in one icon and a word or two, what needs you first: "1 of 3 failed", "Syncing…", "1 of 2 synced", "3 synced", or "Local only".

- The user picked this from a design review (`fa1722ef`), over an icon for each host on the row, a grid of skills by hosts, and a tab that lists the hosts.
- As the user asked, the skills go in `floqix_skill_sync`, at the root of the project's folder (see "Synced skills" in `host/CLAUDE.md`). A container's projects share one folder, so a container is one row.
- `SkillSyncs` (`src/lib/skill-syncs/skillSyncs.main.ts`) keeps the syncs in the app's data folder, in `skill-syncs.json`, and `SkillSyncList`, beside it, does the copying. Skills go only from the local machine to the host. Each check compares a hash of each skill's files with the host's, and copies those that differ: as the app connects to the host, as this page opens, and as a claude starts there. So an edit reaches the host at the next of those, not as you save it.
- Turned on or off while the host is offline, a skill waits for it, across runs of the app. Claudes running in the project load their skills again once one changes.
- Taking a skill off the page deletes its copies on hosts, which the dialog says. Removing a host or a project from the app leaves what's there as it is.
- Everything in the skill's folder is copied but `.git`, up to 20 MB, and the details say so, as secrets in it would leave the local machine. A link that leads out of the folder fails the skill, rather than have it arrive without a part.
- System skills need no sync, as the app gives them to each claude it starts on a host (see `plugin/CLAUDE.md` in the app's folder), so their details have no Synced to.

## MCP servers

The MCP servers Claude has in every session: yours, from your Claude Code settings and your claude.ai account, which the app asks claude for each time the page opens, as claude connects to each, without calling the model, which takes a few seconds; and after them the ones that come with Floqix, its system MCP servers, such as `floqix`, which gives Claude the tool to report what it made, and once you've written down a task, those to list the tasks, read one and set its status (see `lib/systemMcpServers.main.ts`), folded away under a quiet line as the system skills are. A row has the server's command or URL under its name, and at its right how many tools it gives Claude, or Needs sign-in, Failed, Connecting… or Disabled, the words of the Claude Code extension for VS Code, short enough to leave room for the name in a narrow list. While one of yours needs a sign-in or has failed to connect, the tab has an orange triangle or a red circle after its name, as the Performance page marks its tabs, so it doesn't hide behind the tab. A click opens its details, as a skill's: where it comes from, whether Claude Code connects to it, with Check again while it doesn't, which asks claude again, where Claude has it, its tools, and how it runs.

- As with skills, a row doesn't say where its server comes from: only the details do.
- claude is asked in your home folder, so a project's own servers, in its `.mcp.json`, don't show.
- The page doesn't add servers yet, nor sign you in to one: Claude Code's `claude mcp` and `/mcp` do, and claude.ai's connectors on claude.ai.
- With `--mock-claude`, the tab lists the mock's servers, one in each state, rather than asking claude, and removes and puts them back in the mock alone, touching no settings (see `lib/claude-mcp/mockClaudeMcp.main.ts`).

### Removing an MCP server

A server's details have Remove, as a skill's do, which asks first, saying what removing it does, and then removes it from Claude Code (see `lib/claude-mcp/real-claude-mcp/mcp-server-removal/`). One in your Claude Code settings, or in your home folder's `.mcp.json`, is removed from them, as `claude mcp remove` does. A claude.ai connector, or a server a plugin or your organization's managed settings give, which Floqix can't remove from where it comes from, is blocked by its name in your own Claude Code settings instead (`deniedMcpServers`, in `~/.claude/settings.json`), and stays where it comes from, such as on your claude.ai account. Those blocked fold away after your servers, under a quiet line such as "1 removed MCP server", as the system ones do, and a removed one's details have Put back, which stops blocking it. The system MCP servers can't be removed: their Remove is disabled, and pointing at it says why, as a system skill's does.

- The user picked Remove in the details, asking first, from a design review, as a skill's is, over a trash on each row that removes at once with Undo, a switch on each row that disables a server, and a ⋮ menu on each row.
- As the user agreed, removing holds for every Claude Code session on the local machine, in Floqix and in a terminal, as the page lists what Claude has in every session. In a terminal, claude may say that a blocked server is blocked by enterprise policy, its words for any blocked server.
- The removed list is every server your own settings block by name, whether the page blocked it or you did by hand.

## Plugins

The plugins installed in Claude Code, which the app asks claude for each time the page opens (`claude plugin list --json`), each read from its folder for what it's for and what it gives Claude. A row has the plugin's name, what it's for under it, and at its right Enabled or Disabled. After yours, the plugins built into Claude Code fold away under a quiet line, such as "9 built-in plugins", as the system skills do. A click opens its details: where it comes from (its marketplace, Built into Claude Code, or Managed by your organization), what it's for, whether Claude Code loads it, where Claude has it, its skills, commands, subagents, hooks and MCP servers, and its version, author and ID.

- Its details have Disable or Enable, which changes it at once, and Uninstall, which asks first, as an MCP server's Remove does (`claude plugin disable`, `enable` and `uninstall`, in the settings that install it). A change applies to the sessions Claude Code starts from then on, in Floqix and in a terminal, which the details say.
- One built into Claude Code has no Uninstall, and one your organization manages has neither button, and its state says why.
- As with the MCP servers, claude is asked in your home folder, so a project's own plugins don't show, and the tab lists the local machine's plugins only, not those of Claude in a container or on an SSH host.
- The page doesn't install plugins or add marketplaces yet: Claude Code's `claude plugin` and `/plugin` do.
- No design review picked this: it follows the MCP servers tab, its rows, details and fold, so it reads as the same page.
- With `--mock-claude`, the tab lists the mock's plugins, of each kind, and changes them in the mock alone, touching no settings (see `lib/claude-plugins/mockClaudePlugins.main.ts`).
