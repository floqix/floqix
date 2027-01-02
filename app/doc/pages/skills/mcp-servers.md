# MCP servers

An MCP server gives Claude tools to work with something else, such as GitHub or a database. Floqix uses the ones you have in Claude Code.

![The MCP servers tab of the Skills page. Two servers say how many tools they have, one failed, and one needs a sign-in.](../../images/mcp-servers.webp)

Click **Skills** in the sidebar, then the **MCP servers** tab. It lists the servers that Claude Code on your local machine has in every project, and the connectors of your claude.ai account. A server that a project has in its own `.mcp.json` isn't listed, though Claude has it there.

## Add a server

You add a server in Claude Code. Floqix finds it when you open the Skills page, and it's on in all your projects from then on, until you [turn it off in one](../skills.md#choose-what-claude-has-in-a-project).

| To add | What to do |
| --- | --- |
| **A server** | In a terminal, run [`claude mcp add`](https://code.claude.com/docs/en/mcp) with `--scope user`. Without that, Claude Code sets the server up for one folder alone, and Floqix doesn't list it or copy it. |
| **A connector** | Add it to your claude.ai account. |

## When a server isn't connected

At the end of its row, a server that's connected says how many tools it has. One that isn't says why:

| In its row | What it means |
| --- | --- |
| **Needs sign-in** | Run `/mcp` in Claude Code, in a terminal, to sign in. For a connector, sign in on claude.ai. |
| **Failed** | Claude Code couldn't connect to it. The server's page has the error. |
| **Connecting…** | It took longer to connect than Floqix waited. |
| **Disabled** | It's disabled in Claude Code's settings. |

Click the server to open its page. Once you've done what it takes, click **Check again**.

![The page of a server that needs a sign-in, with the buttons Check again and Remove. Under Status, it says to run /mcp in Claude Code, in a terminal.](../../images/mcp-server.webp)

## Remove a server

Click the server, then **Remove**. What that does depends on where the server comes from:

- **One that you added yourself** is deleted from Claude Code's settings. Its copies stay in your projects, so turn it off in each project first.
- **A connector, or one from a plugin or your organization,** is only blocked. It's then under **1 removed MCP server**, below the others, and **Put back** on its page undoes that.

> [!WARNING]
> Removing a server changes your Claude Code, so Claude doesn't have it in a terminal either. To take it from a single project, use its switch on the project's page.

## What's copied to your projects

Floqix [copies each server](../skills.md#what-floqix-copies) to the projects that it's on in. In a container or on an SSH host, Claude works from that copy.

> [!WARNING]
> A server is copied with the tokens in its configuration, to containers and SSH hosts too. On Windows, anyone who can read the project's folder can read them.

- **A sign-in that you made with `/mcp`** isn't copied.
- **A server that runs a program** needs that program in the container or on the SSH host.
- **Your claude.ai connectors** aren't copied.
