# Plugins

A plugin for Claude Code can have skills, commands, subagents, hooks, and MCP servers in it. See what yours give Claude, and disable or uninstall one.

![The Plugins tab of the Skills page. Two plugins are enabled, one is disabled, and one failed.](../../images/plugins.webp)

Click **Skills** in the sidebar, then the **Plugins** tab. It lists the plugins that Claude Code on your local machine has in every project. One that a project's own settings install isn't listed, though Claude has it there.

## Install a plugin

In a terminal, run [`claude plugin install`](https://code.claude.com/docs/en/plugins/install), or type `/plugin` in Claude Code. Floqix finds the plugin when you open the Skills page, and it's on in all your projects from then on, until you [turn it off in one](../skills.md#choose-what-claude-has-in-a-project).

Once you've updated a plugin, [resync your projects](../skills.md#resync-your-projects-after-a-change), as those in a container or on an SSH host still have the version from before.

## See what a plugin gives Claude

Click a plugin to open its page. It lists the plugin's skills, commands, subagents, and MCP servers, and says whether it has hooks.

![The page of the plugin changelog, with the buttons Disable and Uninstall. Under Status is why Claude Code couldn't load part of it. Under that are its skill, its hooks, and its version.](../../images/plugin.webp)

A plugin that says **Failed** is one that Claude Code couldn't load, or only in part. Its page says why.

## Disable or uninstall a plugin

On the plugin's page, click **Disable**, and **Enable** to have it again, or click **Uninstall**. You can disable the plugins that are built into Claude Code, but not uninstall them. Those that your organization manages stay as they are.

> [!WARNING]
> Each changes your Claude Code, so it holds in every project and in a terminal too, for the sessions that Claude Code starts from then on. To take a plugin from a single project, use its switch on the project's page.

Uninstalling a plugin leaves [its copies](../skills.md#what-floqix-copies) in your projects, so turn it off in each project first.
