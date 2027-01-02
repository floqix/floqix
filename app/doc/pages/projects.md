# Projects

A project is a folder that Claude works in, on your local machine, in a container, or on an SSH host. Each has its own sessions, skills, and settings.

![The sidebar's projects: one on the local machine, one in a container, and one on an SSH host. Each of the last two has its host's name in its row, and every row ends in a plus and a menu of three dots.](../images/projects.webp)

## Create a project

1. ### Choose where Claude works

   Click **+** beside **Projects** in the sidebar. Then click **Local machine**, or a container or SSH host that you've added. **Add a container or host** [sets up a new one](hosts.md#choose-where-claude-works).

   ![The New project dialog lists the local machine, a container, and an SSH host, each with what Claude can work with there, then Add a container or host.](../images/new-project-where.webp)

2. ### Enter a name and a folder

   On your local machine, click **Browse…** to choose the folder. In a container or on an SSH host, enter its absolute path. The folder has to be there already, such as a repository that you've cloned.

   ![The New project dialog, with a name and a folder filled in, and the button Create project.](../images/new-project-folder.webp)

3. ### Click Create project

   The project's own page opens, with a switch for each of your skills, MCP servers, and plugins. Turn off [what Claude doesn't need](skills.md#choose-what-claude-has-in-a-project), then click **New session**.

   ![The top of the project's own page, with its name, its folder, and the button New session.](../images/new-session.webp)

A project stays where you created it. To work somewhere else, create another one there.

## A project in the sidebar

| Part | What it does |
| --- | --- |
| **Project's name** | Shows or hides the project's sessions. Point at it to see the folder. |
| **Number** | Says how many of its sessions need you or have an answer that you haven't read. |
| **Host's name** | Says which container or SSH host the project is on. A project without one is on your local machine. |
| **+** | Starts a session in the project. |
| **![Actions](../icons/dots-vertical.svg) menu** | Renames the project, opens its page with **Project settings**, or deletes it. |

While Floqix can't reach a container or an SSH host, a row over its projects says so. It keeps trying, and **Retry** tries at once.

## What you can set

In the sidebar, open the project's ![actions](../icons/dots-vertical.svg) menu and click **Project settings**. The page has two tabs, **Skills** and **Settings**.

![A project's Settings tab, with its name, its folder, and under Advanced, how many of its sessions may run at once.](../images/project-settings.webp)

| Setting | Choices | Default |
| --- | --- | --- |
| **Name**<br>What the project is called.<br>*Settings tab* | Up to 100 characters | The name you created it with |
| **Folder**<br>Where new sessions work. A session with a conversation stays in the folder it had, unless that's gone.<br>*Settings tab* | Any folder that's already on the project's machine | The folder you created it with |
| **Concurrent sessions**<br>[How many of its sessions run at once](projects/concurrent-sessions.md). The rest wait their turn.<br>*Settings tab, under Advanced* | Unlimited, or at most 1 to 99 | Unlimited |
| **Each skill, MCP server, and plugin**<br>Whether Claude has it in the project's sessions. Turning it off deletes [its copy](skills.md#what-floqix-copies) from the project.<br>*Skills tab* | On or off | On |

Claude also follows what's in the project's own files, such as its `CLAUDE.md` and its `.claude` folder, as it does in a terminal.

## See every project in one list

A page that lists all your projects, each with its host, its folder, and when you last sent a message in it, is still in development. To try it, open **Settings**, then **In development**, and turn on **Projects page**. **All projects** then shows in the sidebar.

## Delete a project

Open its ![actions](../icons/dots-vertical.svg) menu and click **Delete project**. Its folder stays as it is, and so do its tasks, which are then in no project.

> [!WARNING]
> Deleting a project deletes its sessions and their chats, and the worktrees of its forks, with any changes there that aren't committed. You can't undo it.
