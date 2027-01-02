# All settings

Every setting in Floqix: what it does, what you can choose, what it starts as, and where to find it.

Most settings are beside what they change: in a session, in a project, or on the Tasks page. The rest are on the Settings page, at the foot of the sidebar.

## In a session

These hold for the session you're in, from your next message. New sessions start with the permission mode and the model that you picked last.

| Setting | Choices | Default |
| --- | --- | --- |
| **Permission mode**<br>What Claude may do without asking you.<br><small>Beside the send button</small> | [Manual, Accept Edits, Auto, Don't Ask, Bypass Permissions](#permission-modes) | Manual |
| **Model**<br>Which of Claude's models answers you.<br><small>Under the text box</small> | Default, which leaves it to Claude Code's settings, or any model that Claude Code offers | Default |
| **Effort level**<br>How much Claude reasons. Some models have only some of the levels.<br><small>Under the text box</small> | [Low, Medium, High, Extra high, Max](#effort-levels) | Your default for new sessions |
| **Default for new sessions**<br>The effort level that every new session starts with, wherever it runs.<br><small>At the foot of the effort menu</small> | Claude Code's default, or one of the levels | Claude Code's default |

### Permission modes

These are Claude Code's own [permission modes](https://code.claude.com/docs/en/permission-modes), all but plan mode.

![The menu of permission modes: Auto, Manual, Accept Edits, Don't Ask, and Bypass Permissions, each with what it does.](../images/permission-modes.webp)

| Mode | What Claude does |
| --- | --- |
| **Manual** | Asks before it edits a file or runs a command that does more than read. |
| **Accept Edits** | Doesn't ask before it edits files in the folder it works in or runs simple file commands there, such as `mkdir`, `mv`, and `rm`. It asks before other commands. |
| **Auto** | Rarely asks. Before Claude acts, another model reviews what it's about to do and blocks what looks risky. That means fewer prompts, but it doesn't guarantee safety. |
| **Don't Ask** | Never asks. What it would have asked about is denied, unless a rule of yours in Claude Code allows it. |
| **Bypass Permissions** | Does nearly everything without asking. Anthropic advises it only where Claude can't do damage, such as in a virtual machine without internet access. On an SSH host that you set up as root, a message in this mode is refused. |

If you allow every edit for the session on a permission prompt, that session switches to Accept Edits. Others stay as they are.

### Effort levels

![The effort menu: Low, Medium, High, Extra high, and Max, each with what it's for, and Default for new sessions at its foot.](../images/effort-levels.webp)

| Level | What it's for |
| --- | --- |
| **Low** | Simple tasks that you want done quickly. |
| **Medium** | Most work. The current models start at it by themselves. |
| **High** | Tricky work. Claude thinks longer. |
| **Extra high** | Long and demanding coding work. |
| **Max** | The hardest tasks. It takes far more tokens and time. |

If your organization sets the level for you, the menu says so, and you can't change it.

## In a project

In the sidebar, open the project's **⋮** menu and click **Project settings**. The page has two tabs, **Skills** and **Settings**.

![A project's Settings tab, with its name, its folder, and under Advanced, how many of its sessions may run at once.](../images/project-settings.webp)

| Setting | Choices | Default |
| --- | --- | --- |
| **Name**<br>What the project is called.<br><small>Settings tab</small> | Up to 100 characters | The name you created it with |
| **Folder**<br>Where new sessions work. A session with a conversation stays in the folder it had, unless that's gone.<br><small>Settings tab</small> | Any folder that's already on the project's machine | The folder you created it with |
| **Concurrent sessions**<br>[How many of its sessions run at once](guides/limit-concurrent-sessions.md). The rest wait their turn.<br><small>Settings tab, under Advanced</small> | Unlimited, or at most 1 to 99 | Unlimited |
| **Each skill, MCP server, and plugin**<br>Whether Claude has it in the project's sessions. Turning it off deletes [its copy](../../../docs/guide.md#copies-in-each-project) from the project.<br><small>Skills tab</small> | On or off | On |

## On the Settings page

### Updates

Floqix looks on GitHub for a newer version a little after it starts and every four hours after that. It downloads one only when you click **Update**.

![The Updates tab. A newer version is available, with the button Update and what's new in it. Below are Report a problem, Check now, and the recent versions, with Go back beside an earlier one.](../images/settings-updates.webp)

| Button | What it does |
| --- | --- |
| **Update** | Downloads the new version. **Restart to update** then installs it, or else it's installed when you quit. Your sessions and projects stay as they are. |
| **Check now** | Looks for a newer version right away. |
| **Report a problem** | Opens a new issue on GitHub, with your version and operating system filled in. |
| **Go back** | Installs an earlier version, if the new one has a problem. Your sessions and projects stay. |

**Recent versions** lists those of the last two weeks, or at least the two before the latest. Older ones are on [GitHub](https://github.com/floqix/floqix/releases).

### Usage

How much of each limit of your Claude plan is used, and when it resets. The figures come with Claude's answers, so they're as of the latest one. The limits are shared with claude.ai and Claude's apps. With an API key, there are none to show.

![The Usage tab. It shows how much of the 5-hour limit and the weekly limit is used, and when each resets, under a line that says the use is on track.](../images/settings-usage.webp)

### Project access

Claude can read what was said in the other sessions of its project. To read another project's, it asks you first. What you allow shows here and holds until you click **Revoke**.

![The Project access tab. It says that sessions in one project can read those in another, with the button Revoke.](../images/settings-project-access.webp)

### In development

Features that are still being built. They may not fully work yet, so each stays off until you turn it on.

![The In development tab, with a switch for the Projects page, which is off.](../images/settings-in-development.webp)

| Setting | Choices | Default |
| --- | --- | --- |
| **Projects page**<br>Shows All projects in the sidebar, which opens a page that lists every project with its host, its folder, and when it was last active.<br><small>Settings > In development</small> | On or off | Off |

## On the Tasks page

A task's status, priority, and project, and how the list is grouped and filtered, are under [What you can set](tasks.md#what-you-can-set) on the page about tasks.

## On the Skills page

**Skills**, in the sidebar, lists the skills you've added, your MCP servers, and your plugins. Removing a server there, or disabling a plugin, changes your Claude Code, so it holds in a terminal too. The guide has [what you can do on each tab](../../../docs/guide.md#skills-mcp-servers-and-plugins).

## What you set in Claude Code instead

Floqix has no setting of its own for these. What you set in Claude Code holds in Floqix too:

- **Which account Claude uses.** On your local machine, sign in with `claude` in a terminal. A container or an SSH host has [its own sign-in](containers-and-ssh-hosts.md#claudes-sign-in-on-a-host).
- **Commands and edits that are always allowed or denied.** They're rules in Claude Code's [settings files](https://code.claude.com/docs/en/settings). **Always allow**, in a permission prompt's menu, adds one there.
- **Hooks, `CLAUDE.md` files, and environment variables.**

Floqix has only a light theme, and its notifications have no setting. To turn those off, use your operating system's settings.
