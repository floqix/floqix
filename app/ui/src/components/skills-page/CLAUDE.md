# SkillsPage

The Skills page, which the sidebar's Skills row opens in the panel, in the chat's place, with three tabs across the top of its list: Skills, which it opens on, MCP servers and Plugins (see "MCP servers" and "Plugins" below). Each tab says what it lists under the page's title, with a search over it that keeps its words from one tab to the other.

- The user picked the tabs from a design review, over a section for each kind on one page, one list of both with a filter, and tabs down the left as Settings has them.
- As the user asked, each tab lists only what you've added or set up yourself, and what comes with Floqix or with Claude Code. On Skills, that's the skills you've added with Add skills. On MCP servers and Plugins, it's what Claude has in all your projects, as the user picked: what you've set up in Claude Code for all of them, your claude.ai connectors, and what your organization manages. The page doesn't look for what a single project or folder has, such as the skills in its `.claude/skills` or the servers in its `.mcp.json`, though Claude has those in that project's sessions: a task's page names them (see "What the project gives Claude" in `src/components/task-editor/CLAUDE.md`). From 25 to 30 December 2026, the Skills tab also listed each project's own skills, until the user asked for this.
- As the user picked from a design review, a click on a row, on each of the tabs, opens what it's about on a page of its own in the list's place, with a tab that says how the copy of it in each of your projects is, and resyncs it (see `components/customization-page/CLAUDE.md`). The row says how its copies are at its right, such as "4 out of sync", or Synced once all of them are, so you see what needs you without opening each.

## Skills

The skills you've added from your local machine, each a folder with a SKILL.md in it, which stays where it is: the app keeps only the list, in its data folder. Each is listed with its description, with a search over them. Its page says where it is (Personal, a project's name, or the folder it's in) and what it's for, with Show in folder, and Remove, which asks first and takes it off the list without touching its folder. Its Instructions tab has its instructions, drawn from their Markdown as Claude's replies are, with an outline of their sections beside them, which scrolls to one, and what the skill is made of: how long its instructions are, its folder and its files. Where there's no room beside them, there's no outline, and what it's made of is over them.

- The user picked a page for the instructions from a first design review, as a skill's details beside the list showed SKILL.md as written, in monospace, about 45 characters to a line, which was hard to read. It was their own idea, over nine others: the Markdown drawn in the panel as it was, the panel in tabs (Overview, Instructions with Preview and Source, Files), a panel that expands to the whole page, the sections as folds in the panel, the instructions in a dialog, a page of its own with no panel, the skill's folder shown as files beside a viewer, a summary with the start of the instructions fading out, and the list folding into a column of names beside the skill. The review is in the commit that added it, `7d7cd011`. That page opened from a summary beside the list, until the page that a row opens took the place of both.

After your skills come the ones that come with Floqix, its system skills (see `plugin/CLAUDE.md` in the app's folder), folded away under a quiet line that says how many there are, "2 system skills", until you click it to unfold them. A search finds them too, and the line counts the ones it matches. Their pages say Comes with Floqix, and as they can't be removed, Remove is disabled, and pointing at it says why. Show in folder still opens a system skill's folder.

- The user picked this from a design review: hidden until you ask for them, behind a line that says they're there, over a row in a ⋮ menu, a checkbox beside the search, and a setting in Settings. "System" is the word the review recommended and showed with it, over built-in, bundled, from Floqix and harness.

Add skills opens the system's folder picker, searches the folder picked and the folders in it for skill folders, and lists the skills it found with checkboxes, one row for each. Folders whose SKILL.md gives the same name are copies of one skill, such as a repository's copies for different AI tools: its row adds one copy, Claude Code's, in a `.claude` folder, or else the first, names that copy's folder, and lists them all, to pick another. A skill already in the list is disabled, and one with the same name as a skill in the list starts unchecked. The search leaves out `.git`, `node_modules`, the worktrees in `.claude/worktrees`, and the skill folders that Claude Code leaves out, whose name or whose parent's starts with a dot. It also leaves out the skills made for other tools, in a hidden folder other than `.claude`, such as `.cursor/skills`, which Claude Code never loads, and those in test folders, which are tests' data, saying how many. It stops after 20,000 folders, saying so.

- The user picked this layout from a design review. As the user asked, it has no filters by where skills are, and Add skills sits beside the title, with the line under the title clear of it.
- As the user asked, a row doesn't say where its skill is: only its page does.
- A project's own skills are listed once you add them with Add skills, as any other folder's are, and their pages then say which project they're in.
- The user picked Add skills' one row for each skill, however many copies the folder holds, from a design review, after a repository listed one skill 27 times.
- Claude has a skill in the list in each project that it's on in (see "What Claude has in a project"). In a session outside any project, being in the list changes nothing: Claude Code loads a personal skill, and those of the folder it works in, from where they are, and any other only in the sessions it's installed in (see the + menu below).
- The + menu under a chat's text box lists these skills, to install them in its session on the local machine, and opens the project's page on a host (see `src/components/claude-input/components/text-box/components/add-menu/CLAUDE.md`).
- As the user asked, the app no longer syncs your skills to containers and hosts, which it did from 24 December 2026, each time one of them changed. What it copied is still there, in `floqix_skill_sync` at the root of a project's folder, with the line it added to `.git/info/exclude`. A session there has the system skills, which the app sends as it starts claude there (see `plugin/CLAUDE.md` in the app's folder), those on the host, and in a project, its own and the copies of what's on in it, which change only when you resync them (see "Copies in each project").

## MCP servers

The MCP servers Claude has in every session, but for the projects where you've turned one off (see "What Claude has in a project"): yours, from your Claude Code settings and your claude.ai account, which the app asks claude for each time the page opens, as claude connects to each, without calling the model, which takes a few seconds; and after them the ones that come with Floqix, its system MCP servers, such as `floqix`, which gives Claude the tools to report what it made, to list and read your sessions and to ask you for access to another project's, and to list your tasks, read one, set its status, create one, change one and delete some (see `lib/systemMcpServers.main.ts`), folded away under a quiet line as the system skills are. A row has the server's command or URL under its name, and at its right how many tools it gives Claude, or Needs sign-in, Failed, Connecting… or Disabled, words short enough to leave room for the name in a narrow list. While one of yours needs a sign-in or has failed to connect, the tab has an orange triangle or a red circle after its name, as the Performance page marks its tabs, so it doesn't hide behind the tab. Its page says where it comes from, with Check again while Claude Code doesn't connect to it, which asks claude again, and its Details tab whether Claude Code connects to it, where Claude has it, its tools, and how it runs.

- As with skills, a row doesn't say where its server comes from: only its page does.
- claude is asked in your home folder, so a project's own servers, in its `.mcp.json`, don't show, and the app leaves out those set for your home folder rather than for every folder (Claude Code's local and project scopes), as the tab lists only what Claude has in every session. That goes for a `.mcp.json` in your home folder too, though Claude Code also reads it in the folders inside it.
- The page doesn't add servers yet, nor sign you in to one: Claude Code's `claude mcp` and `/mcp` do, and claude.ai's connectors on claude.ai.
- With `--mock-claude`, the tab lists the mock's servers, one in each state, rather than asking claude, and removes and puts them back in the mock alone, touching no settings (see `lib/claude-mcp/mockClaudeMcp.main.ts`).

### Removing an MCP server

A server's page has Remove, as a skill's does, which asks first, saying what removing it does, and then removes it from Claude Code (see `lib/claude-mcp/real-claude-mcp/mcp-server-removal/`). One in your Claude Code settings is removed from them, as `claude mcp remove` does. A claude.ai connector, or a server a plugin or your organization's managed settings give, which Floqix can't remove from where it comes from, is blocked by its name in your own Claude Code settings instead (`deniedMcpServers`, in `~/.claude/settings.json`), and stays where it comes from, such as on your claude.ai account. Those blocked fold away after your servers, under a quiet line such as "1 removed MCP server", as the system ones do, and a removed one's page has Put back, which stops blocking it. The system MCP servers can't be removed: their Remove is disabled, and pointing at it says why, as a system skill's does.

- The user picked Remove beside what the server is, asking first, from a design review, as a skill's is, over a trash on each row that removes at once with Undo, a switch on each row that disables a server, and a ⋮ menu on each row.
- As the user agreed, removing holds for every Claude Code session on the local machine, in Floqix and in a terminal, as the page lists what Claude has in every session. In a terminal, claude may say that a blocked server is blocked by enterprise policy, its words for any blocked server.
- The removed list is every server your own settings block by name, whether the page blocked it or you did by hand.

## Plugins

The plugins installed in Claude Code, which the app asks claude for each time the page opens, and as you come back to the window (`claude plugin list --json`), each read from its folder for what it's for and what it gives Claude. A row has the plugin's name, what it's for under it, and at its right Enabled, Disabled, or Failed, in red as an MCP server's, for one Claude Code couldn't load. After yours, the plugins built into Claude Code fold away under a quiet line, such as "9 built-in plugins", as the system skills do. Its page says where it comes from (its marketplace, Built into Claude Code, or Managed by your organization) and what it's for, and its Details tab whether Claude Code loads it, and why it couldn't when it failed to, where Claude has it, its skills, commands, subagents, hooks and MCP servers, and its version, author and ID.

- Its page has Disable or Enable, which changes it at once, and Uninstall, which asks first, as an MCP server's Remove does (`claude plugin disable`, `enable` and `uninstall`, in the settings that install it). A change applies to the sessions Claude Code starts from then on, in Floqix and in a terminal, which the page says.
- One built into Claude Code has no Uninstall, and one your organization manages has neither button, and its state says why.
- As with the MCP servers, the tab lists what Claude has in every session, so a project's own plugins don't show, though a task's page names those its project has. claude is asked in your home folder, and lists the plugins that projects' own settings install too, as disabled, so the app leaves those out: Enable there would turn one on in every session, not in its project, and Uninstall would fail. It leaves out those installed for your home folder alone too (Claude Code's local scope), but not those installed there as a project's, as that project's `.claude/settings.json` is your own settings file, so Claude has them in every session.
- The tab lists the local machine's plugins only, not those of Claude in a container or on an SSH host.
- claude gives the same reasons for a plugin that didn't load at all as for one that loaded without a part, such as its hooks, and doesn't say which it was, so the page says "couldn't load it, or part of it".
- The page doesn't install plugins or add marketplaces yet: Claude Code's `claude plugin` and `/plugin` do.
- No design review picked this: it follows the MCP servers tab, its rows, pages and fold, so it reads as the same page.
- With `--mock-claude`, the tab lists the mock's plugins, of each kind, and changes them in the mock alone, touching no settings (see `lib/claude-plugins/mockClaudePlugins.main.ts`).

## Copies in each project

As the user asked, every project has a `.floqix` folder in its own, with copies of what you've added, but for what you've turned off in the project (see `src/components/project-page/components/project-skills-tab/CLAUDE.md`): the skills in your list, the plugins you've installed in Claude Code, and the MCP servers in your own Claude Code settings, those of its user scope. A `CLAUDE.md` in it says not to modify the folder, as Floqix updates it. `FloqixFolders`, in `lib/floqix-folders/`, has all of that done, by the app itself for a project on the local machine, and by the host server for one in a container or on an SSH host. What's in the folder, and how it's written, is in "The .floqix folder" in `app/host/CLAUDE.md`.

- As the user asked, each is copied once, as you add it, and for now not again as it changes, until you press Resync, on the Projects tab of its page (see `components/customization-page/components/projects-tab/CLAUDE.md`) or on the project's. You add a skill on this page, so it's copied at once. A plugin or an MCP server you add in Claude Code, which doesn't tell the app, so it's copied once the app finds it: ten seconds after it starts, each time this page or a project's opens, and as you come back to the window while it's open.
- A project gets its folder as soon as the app has the project, with copies of all you've added by then, and one in a container or on an SSH host once the app is connected to it. When you've just added the project, or given it another folder, they're copied anew even where there's a `.floqix` folder already, as its copies are from when the folder was last a project of yours. Those that a project brought along from someone else's machine don't count as yours, unless the folder was yours before it was theirs (see "The .floqix folder" in `app/host/CLAUDE.md`).
- The app keeps no record of what it has copied where. Each folder says what it has, and gets what it lacks, so what couldn't be copied, as while a host was offline, is copied once it can be, and a copy that's deleted comes back. That goes for what was to be copied anew there too, such as a skill you added again meanwhile, unless you've restarted the app since: its old copy then shows as out of sync.
- Turning something off in a project deletes its copy there, and turning it on again copies yours as it is now. A copy that can't be deleted yet, as a plugin's that a claude still runs with, or while the host is offline, goes the next time the app fills the folder. Of two projects in one folder, a copy stays while either has it on, and so it does while another copy of the app has it there, such as yours on another machine that shares the host.
- The page asks each folder how its copies are as it opens, and as the window gets the focus, as you may have changed one, or what it's a copy of, outside the app. That changes nothing in a project: only Resync writes over a copy that's there. Claude Code installs each version of a plugin in a folder of its own, so the app asks it which one you have each time, and once more as you press Resync, so that it never copies the version you had before.
- Adding a skill to the list replaces the copies by its folder's name, so removing it from the list and adding it again gives every project the skill as it is now. Of two skills whose folders have the same name, the one you added last is copied, and the other's page says so.
- Removing a skill, a plugin or an MCP server leaves its copies, and so does deleting a project, or giving it another folder, which leaves the one it had as it was.
- What comes from somewhere else isn't copied: the system skills and MCP servers, which the app gives each session itself, a claude.ai connector, whose sign-in is your account's, and a plugin that's built into Claude Code or that your organization manages.
- An MCP server is copied with all of its config, a token in it too, to a container or an SSH host as well, as Claude couldn't use the copy without it. So git ignores the folder, and only you can read the file that the servers are in, except on Windows, where whoever may read the project's folder can (see "The .floqix folder" in `app/host/CLAUDE.md`).
- A skill or a plugin is copied without what's no part of it, such as a repository's `.git`, and not at all when its files come to more than 20 MB, or when it has a link that leads out of its folder, such as to your SSH keys, or to another folder (see `FolderFiles`), which its row and its page say. A host whose host server is from before it could take copies gets none until it's updated, which the rows of its projects on the Projects tab say.
- With `--mock-claude`, the app copies the mock's MCP servers, into the real folders of the projects it has on the local machine, and of the mock's plugins only changelog, once it has a folder (see `lib/claude-plugins/mockClaudePlugins.main.ts`). A mock host keeps the copies it's sent for as long as the app runs, and one with `before-copies` in its hostname takes none, as one from before copies.

## What Claude has in a project

Claude has what's on in a project in all of its sessions, on the local machine, in a container or on an SSH host, and not what's off. As the app starts a session's claude, it does two things for that (`SessionCustomizations`, in `lib/floqix-folders/session-customizations/`):

- It names the copies in the project's `.floqix` folder that claude is to load (see "What claude loads from it" in `app/host/CLAUDE.md`, at the repository's root). On a host, those are the copies of all that's on. On the local machine, they're only the skills', as Claude Code has your MCP servers and plugins there by itself.
- It turns off what's off, where Claude Code would have it all the same, with settings for that claude alone (`--settings`), so none of your settings files change: a skill by its folder's name (`skillOverrides`), a plugin by its ID (`enabledPlugins`), and an MCP server or a claude.ai connector by its name (`deniedMcpServers`). On the local machine, that's your personal skills, your MCP servers and your plugins, and on a host, your connectors.

What comes of that:

- A claude keeps what it started with. So once you've turned something on or off in the project, or the copies that claude loads have changed, as when you add a skill to your list or resync one, a session's next message starts another claude on the same conversation (see `SessionCustomizations.isSameAs`). That goes for a claude that was left at work on a host as the app quit too, but for a copy that was resynced before then. One that's still at work, if only on a command or a subagent in the background, takes the message all the same, as starting another would stop that.
- claude starts once the copies are there, or after ten seconds without those that aren't, which a session then has from its next message on. On a host, it starts without your plugins when Claude Code on the local machine can't say which you have, as while it's being updated, and a session has them from its next message on once Claude Code has said.
- Two projects in one folder, such as the front end and the back end of one repository, can have other things on in each, and Claude has in each what's on there.
- What the project has of its own comes first: a skill in its `.claude/skills`, or an MCP server in its `.mcp.json`, is what Claude has there under that name, whether yours is on or off. Those in the folders above it count too, as Claude Code looks there as well (see "What claude loads from it" in `app/host/CLAUDE.md`). The exception is a personal skill that's off, as Claude Code hides every skill of that name.
- A skill goes by its folder's name. So where you have a personal skill of that name, which may be a link to it, or another copy, Claude has that one rather than the project's copy while the skill's on, and neither while it's off.
- An MCP server that's off is off by its name, so one that you've added in Claude Code for that project alone goes with it.
- On a host, what you've set up there yourself stays, whatever the switches say, and Claude has it rather than the copy of yours by that name, as an MCP server set up there is made for that host. The exception is a plugin with the ID of one of yours.
- A skill installed in a session from the + menu is there even when it's off in the project, and only once when it's on. The menu offers one that's on too when it couldn't be copied to the project, as Claude has it there no other way.
- Settings that turn a skill off only hide it from Claude and from the slash menu: it can still read the folder, as it can any other.
- claude 2.1.357 did each of these. It also takes such settings while it runs, on top of those it started with, which is how a skill you install in a session reaches it at once.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`). A skill's own page has its crops in `components/skill-page/`, and what the pages of all three kinds share in `components/customization-page/`.

- `add-skills-open.png`: Add skills open over the page, with the skills it found in the folder picked.
- `empty.png`: the Skills tab with no skills yet, saying how to add them.
- `mcp-server-page.png`: McpServerPage for one that failed to connect, on Details, with Check again and Remove.
- `mcp-server-page-removed.png`: McpServerPage for a removed one: no tabs, Put back alone, and its state.
- `mcp-server-page-system.png`: McpServerPage for floqix, which comes with Floqix: what it's for, no tabs, and Remove disabled.
- `mcp-servers.png`: the MCP servers tab, each server with its tools, Failed or Needs sign-in, and the tab marked with a red circle.
- `mcp-servers-no-claude.png`: the MCP servers tab saying it can't ask Claude Code, which isn't installed.
- `mcp-servers-removed.png`: a removed MCP server unfolded under a line of its own.
- `mcp-servers-system.png`: the system MCP server unfolded under yours, saying it comes with Floqix.
- `narrowest.png`: the Skills tab in the narrowest window, the line under the title below the search and Add skills.
- `plugin-page-built-in.png`: PluginPage for one built into Claude Code: no tabs, and no Uninstall.
- `plugin-page-disabled.png`: PluginPage for one just disabled, offering Enable.
- `plugin-page-failed.png`: PluginPage for one Claude Code couldn't load, on Details, which says why.
- `plugin-page-managed.png`: PluginPage for one your organization manages: no tabs or buttons, and what it gives Claude.
- `plugins.png`: the Plugins tab, each plugin Enabled, Disabled or Failed, the built-in ones folded under a line.
- `plugins-built-in.png`: the built-in plugins unfolded under yours.
- `plugins-no-claude.png`: the Plugins tab saying it can't ask Claude Code, which isn't installed.
- `remove-mcp-server-asks.png`: an MCP server's Remove asking first, saying what removing a claude.ai connector does.
- `remove-skill-asks.png`: Remove asking first, saying the skill's folder stays where it is.
- `search.png`: the search open with words typed, listing only the skills that match.
- `search-no-match.png`: a search that finds no skill, saying so, with Clear search.
- `skills-list.png`: the Skills tab listing three skills, with the system skills folded under a line.
- `skills-out-of-sync.png`: the Skills tab with projects, each row saying how its copies are: 2 out of sync, Synced, and Can't be copied.
- `sync-label-not-copied.png`: SyncLabel for a skill that Floqix can't copy: Can't be copied.
- `sync-label-off.png`: SyncLabel for one that's turned off in all of your projects.
- `sync-label-out-of-sync.png`: SyncLabel for one that's out of sync in two projects.
- `sync-label-synced.png`: SyncLabel for one that's synced everywhere: in grey, without an icon.
- `system-skills-open.png`: the system skills unfolded under your skills, saying they come with Floqix.
- `uninstall-plugin-asks.png`: a plugin's Uninstall asking first, saying what it does and that the copies stay.
