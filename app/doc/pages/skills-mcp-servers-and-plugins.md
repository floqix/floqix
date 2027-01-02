# Skills, MCP servers, and plugins

Turn your Claude Code skills, MCP servers, and plugins on or off for each project, on your local machine, in a container, or on an SSH host.

![The page of a project in a container, on its Skills tab, with a switch for each skill and MCP server. One of each is off, and the rest are on.](../images/project-skills.webp)

## Choose what Claude has in a project

Claude has all your skills, MCP servers, and plugins in every project until you turn some off.

1. ### Open the project's page

   In the sidebar, open the project's ![actions](../icons/dots-vertical.svg) menu and click **Project settings**. When you create a project, its page opens by itself.

   ![A project in the sidebar with its menu open: Rename, Project settings, and Delete project.](../images/project-menu.webp)

2. ### Click a switch

   On the **Skills** tab, turn off what Claude doesn't need in this project. There's nothing to save.

   ![The MCP servers on a project's page, each with a switch. One of them is off.](../images/project-skills-switch.webp)

Each of the project's sessions has the change from your next message on. One with a command or subagent still running in the background gets it once that's done. Your other projects stay as they are, and so does Claude Code in a terminal.

> [!NOTE]
> In a container or on an SSH host, this needs version 1.12.0 or later there. The [Hosts page](containers-and-ssh-hosts.md#reconnect-update-or-remove-a-host) shows the version and has **Update**.

### What has no switch

- **What's in the project's own files,** such as `.claude/skills` and `.mcp.json`. Claude has it whatever the switches say, and uses it rather than one of yours with the same name. The one exception is a skill in your `~/.claude/skills`: turning it off hides the project's skill of that name too.
- **What you've set up in Claude Code on a host yourself.** It stays there, and comes before a copy of yours with the same name.
- **What comes with Floqix or Claude Code,** and what your organization manages.

## Add your skills

Floqix lists the skills that you add from a folder, such as `~/.claude/skills` or a repository that your team shares. Each skill stays in its folder, so you go on editing it there.

1. ### Choose a folder

   Click **Skills** in the sidebar, then **Add skills**, and choose the folder. Floqix looks for skills in it and in the folders inside it.

   ![The top of the Skills page, with its three tabs and the button Add skills.](../images/skills-add.webp)

2. ### Add the ones you want

   Uncheck those you don't want, then click **Add 3 skills**, or however many are checked. They're on in all your projects from then on.

   ![Three skills found in a folder, each with a checkbox and what it's for, and the button Add 3 skills.](../images/skills-found.webp)

## Add MCP servers and plugins

You add these in Claude Code. Floqix finds a new one when you open the Skills page, and it's on in all your projects from then on.

| To add | What to do |
| --- | --- |
| **An MCP server** | In a terminal, run [`claude mcp add`](https://code.claude.com/docs/en/mcp) with `--scope user`. Without that, Claude Code sets the server up for one folder alone, and Floqix doesn't list it or copy it. |
| **A plugin** | In a terminal, run [`claude plugin install`](https://code.claude.com/docs/en/plugins/install), or type `/plugin` in Claude Code. |
| **A connector** | Add it to your claude.ai account. |

## Resync your projects after a change

Floqix copies each skill, MCP server, and plugin to your projects once. When you change a skill, update a plugin, or change a server's configuration, the copies stay as they were until you resync them.

1. ### Open what's out of sync

   On the Skills page, a row says how many projects have an older copy, such as **2 out of sync**. Click it, then click the **Projects** tab.

   ![Three skills on the Skills page. Two say Synced, and one says 2 out of sync.](../images/skills-out-of-sync.webp)

2. ### Click Resync

   **Resync 2 projects** copies yours to each project that needs it. To do one project alone, click **Resync** in its row.

   ![The Projects tab of a skill. Two projects are out of sync, each with Resync in its row, and over them is the button Resync 2 projects.](../images/skill-projects.webp)

> [!WARNING]
> A resync overwrites what was changed in the project's copy, without asking first.

On your local machine, Claude uses your MCP servers, your plugins, and the skills in `~/.claude/skills` where they are, so only your other skills need a resync there.

### What each status means

| Status | What it means |
| --- | --- |
| **Synced** | The copy is the same as yours. |
| **Out of sync** | Yours has changed since, or the copy was changed or deleted in the project. |
| **Couldn't sync** | It says why. Once you've fixed that, click **Try again**. |
| **Can't be copied** | It says why, such as that the skill is over 20 MB. |
| **Offline** | Floqix can't reach the container or SSH host. What's missing there is copied once it's back. |
| **Can't check** | The container or SSH host needs an update, on the Hosts page. |
| **Folder not found** | The project's folder isn't there. |
| **Off** | You've turned it off in that project. |

## Use a skill in one session

On your local machine, a session can have a skill that's off in its project. Click **+** under the text box, then **Skills**, and click the skill. Claude has it at once, in that session alone. Click it again to uninstall it.

![The menu that + opens, on its list of skills. One that's off in the project has Install beside it.](../images/session-skills.webp)

In a container or on an SSH host, **Skills** opens the project's page instead, as Claude there can't read the folders on your local machine.

## See or remove what you have

**Skills**, in the sidebar, lists the skills you've added, and the MCP servers and plugins that Claude Code on your local machine has in every project. Click one to see more of it.

![The MCP servers tab of the Skills page. Two servers say how many tools they have, one failed, and one needs a sign-in.](../images/mcp-servers.webp)

| Tab | What it shows | What you can do |
| --- | --- | --- |
| **Skills** | The skills you've added, with their instructions and files | Add skills, or take one off the list. Its folder stays. |
| **MCP servers** | Whether each server is connected, its tools, and how it runs | Check one again, or remove it. |
| **Plugins** | What each plugin gives Claude, and why one failed to load | Disable, enable, or uninstall one. |

> [!WARNING]
> Removing a server, or disabling or uninstalling a plugin, changes your Claude Code, so it holds in a terminal too. To take one from a single project, use its switch on the project's page.

- **Removing a server that you added yourself** deletes its configuration. One that comes from somewhere else, such as your claude.ai account, is only blocked, and **Put back** on its page undoes that.
- **A server that says Needs sign-in** works once you've signed in. Run `/mcp` in Claude Code, in a terminal, or for a connector, sign in on claude.ai.

## What Floqix copies

The copies of what's on are in a `.floqix` folder in the project's folder. In a container or on an SSH host, they're what Claude works from. Git ignores the folder, and turning something off deletes its copy.

> [!WARNING]
> An MCP server is copied with the tokens in its configuration, to containers and SSH hosts too. On Windows, anyone who can read the project's folder can read them.

- **A sign-in that you made with `/mcp`** isn't copied.
- **A server that runs a program** needs that program on the host.
- **A copy outlives what it was made from.** When you remove a skill, a server, or a plugin, its copies stay in your projects, tokens included. Turn it off in each project first.
- **Some things aren't copied:** skills and plugins over 20 MB, or with a link that leads out of their folder, the connectors of your claude.ai account, and skills in `~/.claude/skills` that you haven't added to Floqix.
