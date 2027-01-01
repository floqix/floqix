# ProjectSkillsTab

The Skills tab of a project's page (see `../../CLAUDE.md`), which the page opens on: a switch for each of your skills, MCP servers and plugins, those that the Skills page lists as yours, with a heading for each kind that counts the ones that are on, and one search over all of them. A switch acts at once, with nothing to save. On copies it to the project's `.floqix` folder and has Claude use it in the project's sessions, and off deletes that copy and keeps it from Claude there. While one is on, its row says how its copy is, with Resync where that would put it right, as its own page says for every project (see `src/components/skills-page/components/customization-page/components/projects-tab/CLAUDE.md`). How Claude gets what's on, and is kept from what's off, is in "What Claude has in a project" in `src/lib/customizations/floqix-folders/CLAUDE.md`.

- The user picked the switches with the page. They also said that by skills they mean all that the Skills page lists, MCP servers and plugins too, so this tab has the three, under that page's name for them.
- Everything is on until you turn it off, in a new project as in one from before there were switches. And off means off: on your local machine too, where Claude Code would otherwise have your personal skills, your MCP servers and your plugins in every project. The user was asked about both and picked the design without saying, so these are what was recommended to them.
- A change takes effect with your next message in each of the project's sessions, which the line over the switches says. A message that Claude is at work on goes on as it was.
- What you haven't added yourself has no switch: the skills and MCP servers that come with Floqix, the plugins built into Claude Code, and what your organization manages. Nor has what Claude has from the project's own files. The skills in its own `.claude/skills` are named under the switches, so that a list that lacks them doesn't seem to say that Claude does too.
- Don't call the ones that are on the project's skills, or project skills, which is Claude Code's term for those in its own `.claude/skills`.
- A claude.ai connector has a switch, but it isn't copied, and its row says so. A skill whose folder is gone, or a plugin that's disabled in Claude Code, has its switch off and disabled, and says why, as Claude has it in no project.
- Two skills whose folders have the same name share a switch, as they share a copy (see "Copies in each project" in `src/lib/customizations/floqix-folders/CLAUDE.md`).
- While the project's host is offline, the switches still work, and the tab says that what you turn on is copied once it's back.
- On a host whose host server is from before Claude there loaded the copies, as version 1.11.0's is, Claude has none of what's on until it's updated. So the line over the switches says that, and to update it on the Hosts page, rather than what turning one on does. The switches still work there too, and the copies come with the update.
- The page asks claude for the MCP servers and the plugins as it opens, which takes a few seconds, so until it answers, it lists those that it had last.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `empty.png`: the tab with no skills yet, and no Claude Code to ask for your MCP servers and plugins.
- `no-skills.png`: NoSkills: where to add skills, and Open Skills.
- `not-available.png`: the tab with a skill whose folder is gone, one that's too large to copy, and a plugin that's disabled in Claude Code.
- `outdated-host.png`: the tab on a host whose host server has to be updated first, saying so over the switches and on each row.
- `project-notes-host-offline.png`: ProjectNotes while the project's host is offline.
- `project-notes-own-skills.png`: ProjectNotes naming the skills in the project's own `.claude/skills`.
- `search.png`: the tab with a word typed in the search, which a skill and a plugin have in what they're for.
- `search-field.png`: SearchField empty, saying how many of each kind it searches.
- `search-field-typed.png`: SearchField with a word typed in it, and the focus.
- `search-no-match.png`: the tab with a search that finds nothing, saying so, with Clear search.
- `some-off.png`: the tab with some on and some off, and copies that are synced, out of sync, and changed in the project.
- `switch-row-connector.png`: SwitchRow of a claude.ai connector, saying that it isn't copied.
- `switch-row-narrowest.png`: SwitchRow in the narrowest window: a long name truncated, what it's for in two lines, Resync and the switch.
- `switch-row-not-available.png`: SwitchRow of a plugin that's disabled in Claude Code: its switch off and disabled, and why.
- `switch-row-off.png`: SwitchRow turned off: its name, what it's for, and nothing of a copy.
- `switch-row-on.png`: SwitchRow turned on, with its copy synced.
- `switch-row-out-of-sync.png`: SwitchRow turned on, with its copy out of sync, and Resync.
- `switch-section.png`: SwitchSection: MCP servers, with how many are on, over a row for each.
- `switch-section-said.png`: SwitchSection with a line in place of its rows: Claude Code isn't installed.
