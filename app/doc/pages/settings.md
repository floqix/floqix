# Settings

Update Floqix, see how much of your Claude plan is used, and take back access to a project. Every other setting is beside what it changes.

Click **Settings** at the foot of the sidebar. The page has four tabs: [Updates](#updates), [Usage](#usage), [Project access](#project-access), and [In development](#in-development). To find a setting that isn't there, see [settings on other pages](#settings-on-other-pages).

## Updates

Floqix looks on GitHub for a newer version a little after it starts and every four hours after that. It downloads one only when you click **Update**.

![The Updates tab. A newer version is available, with the button Update and what's new in it. Below are Report a problem, Check now, and the recent versions, with Go back beside an earlier one.](../images/settings-updates.webp)

| Button | What it does |
| --- | --- |
| **Update** | Downloads the new version. **Restart to update** then installs it, or else it's installed when you quit. Your sessions and projects stay as they are. |
| **Check now** | Looks for a newer version right away. |
| **Report a problem** | Opens a new issue on GitHub, with your version and operating system filled in. |
| **Go back** | Installs an earlier version, if the new one has a problem. Your sessions and projects stay. |

**Recent versions** lists those of the last two weeks, or at least the two before the latest. Older ones are on [GitHub](https://github.com/floqix/floqix/releases).

## Usage

How much of each limit of your Claude plan is used, and when it resets. The figures come with Claude's answers, so they're as of the latest one. The limits are shared with claude.ai and Claude's apps. With an API key, there are none to show.

![The Usage tab. It shows how much of the 5-hour limit and the weekly limit is used, and when each resets, under a line that says the use is on track.](../images/settings-usage.webp)

## Project access

Claude can read what was said in the other sessions of its project. To read another project's, it asks you first. What you allow shows here and holds until you click **Revoke**.

What a session reads goes to where it runs, such as an SSH host, so each row says where that is.

![The Project access tab. It says that sessions in one project can read those in another, with the button Revoke.](../images/settings-project-access.webp)

## In development

Features that are still being built. They may not fully work yet, so each stays off until you turn it on.

![The In development tab, with a switch for the Projects page, which is off.](../images/settings-in-development.webp)

| Setting | Choices | Default |
| --- | --- | --- |
| **Projects page**<br>Shows All projects in the sidebar, which opens a page that lists every project with its host, its folder, and when it was last active.<br>*Settings > In development* | On or off | Off |

## Settings on other pages

| Where | What you can set there |
| --- | --- |
| **Under the text box** | The session's [permission mode](sessions/permissions.md#permission-modes), and its [model and effort level](sessions/messages.md#choose-the-model-and-the-effort-level), from your next message on. The effort level that new sessions start with is there too. |
| **On a project's page** | Its name, its folder, how many of its sessions run at once, and which skills, MCP servers, and plugins Claude has in it. See [what you can set](projects.md#what-you-can-set) in a project. |
| **On the Tasks page** | A task's status, priority, and project, and how the list is grouped and filtered. See [what you can set](tasks.md#what-you-can-set) there. |
| **On the Hosts page** | A host's address, and for a container, the folder mounted in it. [Reconnect](hosts.md#reconnect-update-or-remove-a-host) changes both. |
| **On the Skills page** | [Which MCP servers](skills/mcp-servers.md#remove-a-server) and [plugins](skills/plugins.md#disable-or-uninstall-a-plugin) Claude Code has at all, in a terminal too. |

## What you set in Claude Code instead

Floqix has no setting of its own for these. What you set in Claude Code holds in Floqix too:

- **Which account Claude uses.** On your local machine, sign in with `claude` in a terminal. A container or an SSH host has [its own sign-in](hosts.md#claudes-sign-in-on-a-host).
- **Commands and edits that are always allowed or denied.** They're [rules in Claude Code's settings files](sessions/permissions.md#rules-for-whats-always-allowed-or-denied).
- **Hooks, `CLAUDE.md` files, and environment variables.**

Floqix has only a light theme, and its notifications have no setting. To turn those off, use your operating system's settings.
