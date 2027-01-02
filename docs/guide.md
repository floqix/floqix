# Guide to Floqix

What each part of Floqix does, and where it stops. The [README](../README.md) says what Floqix is in a few words.

**In the docs,** with pictures and every step:

- **Set up:** [Install Floqix](../app/doc/pages/install.md) · [Containers and SSH hosts](../app/doc/pages/containers-and-ssh-hosts.md) · [Run Claude Code in a Docker container](../app/doc/pages/guides/claude-code-in-docker.md) · [Run Claude Code on a remote server over SSH](../app/doc/pages/guides/claude-code-over-ssh.md)
- **Work:** [Tasks](../app/doc/pages/tasks.md) · [Give Claude Code a list of tasks to work through](../app/doc/pages/guides/task-list.md) · [Limit how many Claude Code sessions run at once](../app/doc/pages/guides/limit-concurrent-sessions.md) · [Queue a message while Claude Code is working](../app/doc/pages/guides/queue-messages.md)
- **Look up:** [All settings](../app/doc/pages/settings.md)

**Here,** until it has a page in the docs too:

- **Work:** [Projects](#projects) · [Sessions](#sessions) · [Working with Claude](#working-with-claude) · [Skills, MCP servers, and plugins](#skills-mcp-servers-and-plugins) · [Claude and your other sessions](#claude-and-your-other-sessions)
- **Look up:** [The Performance page](#the-performance-page) · [What Floqix stores and sends](#what-floqix-stores-and-sends) · [Keyboard shortcuts](#keyboard-shortcuts) · [Not built yet](#not-built-yet)

Both follow the code on `main`, which can be ahead of the [latest release](https://github.com/floqix/floqix/releases/latest). The [release notes](https://floqix.com/releases/) say what each version brought. Floqix is in early development. If something doesn't work as it should, please [open an issue](https://github.com/floqix/floqix/issues/new?template=problem.yml).

## Projects

A project is a folder that Claude works in, on your local machine, in a container, or on an SSH host. [Install Floqix](../app/doc/pages/install.md#start-your-first-session) says how to create one, and [All settings](../app/doc/pages/settings.md#in-a-project) what you can set in it.

Deleting a project deletes its sessions and the worktrees of its forks, with any changes there that aren't committed. Its folder stays as it is, and its tasks stay, in no project.

## Sessions

A session is a conversation with Claude in a project's folder. Its name is your latest message until you rename it, or the name of the task it works on. You can drag sessions into the order you want, but not from one project to another. Those under **Sessions** belong to no project, and always run on your local machine.

| In the sidebar | What it means |
| --- | --- |
| Question mark | Claude needs your permission or an answer. |
| Hourglass | It waits its turn, as its project runs as many sessions as it may. |
| Spinner | Claude is working, or a command or subagent is still running in the background. |
| Red circle | It stopped on an error. |
| Green check | Claude has answered since you last looked. |
| Small dot | There's nothing new. |

**Notifications** come while Floqix's window isn't in front: when Claude is done, needs your permission, asks you something, or runs into an error. Claude isn't done while a command or subagent is still running in the background, so a dev server that it left running holds that one back.

**Deleting a session** ends what Claude is doing in it, and deletes its chat. Two records of it stay: Claude Code's own, in `~/.claude`, and the start of each message you sent, in [Floqix's history of events](#what-floqix-stores-and-sends).

**What goes on without Floqix** depends on where the session runs. [Containers and SSH hosts](../app/doc/pages/containers-and-ssh-hosts.md#what-keeps-going-without-floqix) has it for each place.

The sessions of a project work in the same folder, except for forks. Keep those that change the same files apart, or [limit the project to one at a time](../app/doc/pages/guides/limit-concurrent-sessions.md).

## Working with Claude

**Steps** show as they happen, and fold into one line, such as "Worked for 12m", once Claude answers. Each file it changed stays in view with its diff. A reply shows once it's complete, not word by word.

To send Claude a message while it works, or stop it, see [Queue a message while Claude Code is working](../app/doc/pages/guides/queue-messages.md).

### Permissions

The picker beside the send button has Claude Code's [permission modes](../app/doc/pages/settings.md#permission-modes), all but plan mode. In Manual mode, which your first session starts in, Claude asks before it edits a file, or runs a command that does more than read, unless you've allowed it already. The prompt shows the command, or the first lines of the diff.

- **Open diff** shows the edit beside the chat, up to 5,000 lines of it, with the words that change marked. A command that changes files shows as a command, with no diff.
- **Allow once** has a menu with the wider choices there are for that request, such as all edits in this session, or always in this project.
- **Deny** stops Claude, so that you can say what you'd rather have.

**Questions** that Claude asks, such as which of two layouts you want, show in the chat with their options. Pick one, or answer in your own words.

### Fork

The fork button, under a reply, starts a new session that carries on from there, and leaves the old one as it is. It works while Claude works, too.

- In a Git repository, the fork gets its own worktree, in `.claude/worktrees/`, and a branch. Your uncommitted changes come along. What Git ignores doesn't, such as `node_modules`. Anywhere else, the fork works in the same folder.
- Its files are as they are now, not as they were at that reply.
- Floqix doesn't merge a fork. Merge its branch yourself, or ask Claude to.
- Deleting a fork deletes its worktree, with any changes that aren't committed. Floqix asks first, and keeps a branch that has commits of its own.

### Roll back

The roll back button, under a reply, goes back to before that turn. Claude forgets it and everything after it, and the files that Claude edited go back to how they were. You can't undo that, so Floqix lists the files first.

- **Each file goes back whole.** Changes of your own that you've made to it since are lost too, and a file that Claude created is deleted.
- **What commands changed stays as it is,** commits and pushes included.
- **Background commands and subagents** that are still running are stopped.
- **In a container or on an SSH host,** a rollback takes back only the conversation.

### Subagents and background commands

Each has a button under the text box, once there are any.

- **The agent map** shows which subagents Claude started, and which ones those started in turn, with the state, time, and tokens of each. Click one for its prompt, tool calls, and report. You can stop it while the turn that started it is under way.
- **Background commands** are in a list, with the output of each as it prints and a button to stop it.

### The side panel

The button at the top of the chat, or Ctrl+Shift+B (Cmd+Shift+B on a Mac), opens and closes it. It also opens by itself when Claude reports something new.

- **Artifacts** lists the commits, pull requests, and pages that Claude reports. A page is an HTML file that Claude made for you to look at, such as a mockup, and you can use it in the panel or open it in your browser. Floqix asks Claude to keep these in the project's `.artifacts` folder, out of Git.
- **Changes** shows the edit that Claude last asked about.
- **Performance** shows how much CPU and memory the session and its commands use, next to the rest of your local machine.

### The text box

- **Type /** for slash commands: Claude Code's, your skills, those of your plugins, and the prompts of your MCP servers.
- **Paste or drop files.** Claude sees images in the message, and reads a copy of any other file. To have it change a file, write the file's path instead. Copies of all you attach, images too, stay in the `floqix` folder of your system's temporary files, and Claude can read them from every session on your local machine.
- **Press the microphone** to dictate. A speech recognition model on your machine transcribes what you say, and you can change it before you send it. Dictation supports only English. Floqix downloads the model, 78 MB, when you first ask for it.
- **Under the text,** you pick the [model and the effort level](../app/doc/pages/settings.md#in-a-session), and see how full the context window is. A warning shows there when one of your plan's usage limits is near.

## Skills, MCP servers, and plugins

**Skills**, in the sidebar, shows what Claude Code on your local machine has.

| Tab | What it shows | What you can do |
| --- | --- | --- |
| Skills | The skills you've added from folders on your laptop, with their instructions and files | Add a skill, or take it off the list |
| MCP servers | Each server's tools, and whether it's connected, failed, or needs a sign-in | Remove a server |
| Plugins | What each plugin gives Claude, and why one failed to load | Turn a plugin on or off, or uninstall it |

- **Removing a server or changing a plugin changes your Claude Code,** so it holds in a terminal too. A server that you added yourself is deleted with its configuration. One that comes from elsewhere, such as your claude.ai account, is only blocked, and you can put it back.
- **A server or plugin that's set up for one folder alone isn't listed,** and Floqix doesn't copy it either. `claude mcp add` sets a server up that way unless you pass `--scope user`.
- **To add or sign in to an MCP server,** use `claude mcp` or `/mcp`. To install a plugin, use `claude plugin` or `/plugin`.

**For one project,** the switches on its page say which of them Claude has in its sessions. They don't change your Claude Code. **For one session,** the + menu under the text box adds a skill.

### Copies in each project

Floqix copies what's on in a project into the project's `.floqix` folder, as soon as the project exists. Everything is on until you turn it off there, which deletes its copy. In a container or on an SSH host, those copies are what Claude works from. Git ignores the folder.

- **An MCP server is copied with the tokens in its configuration,** to containers and SSH hosts too. On Windows, anyone who can read the project's folder can read them. A sign-in that you made with `/mcp` isn't copied.
- **A server that runs a program** needs that program on the host.
- **A copy doesn't change by itself.** When you change a skill, its page says which projects have the old one, and **Resync** copies it again. On your local machine, Claude reads the skills in `~/.claude/skills` and in the project where they are, so only others need that.
- **A copy outlives what it was made from.** If you remove a server, a plugin, or a skill, its copies stay in your projects, tokens included. Turn it off in each project first.
- **Some things aren't copied:** skills and plugins over 20 MB, the connectors of your claude.ai account, and skills in `~/.claude/skills` that you haven't added to the list.

Claude on a host uses the copies once the Hosts page shows a version later than 1.11.0 for it.

## Claude and your other sessions

Ask Claude in any session what the others are up to, such as which ones need you. It can list them all, wherever they run, and read what was said in those of its own project. To read another project's, it asks you first. What you allow holds until you revoke it, under **Project access** in Settings.

The list has each session's name, which is your latest message there unless you've renamed it. So Claude sees that much of every session, from a container or an SSH host too.

Claude can't start, message, or stop another session. It can write a task for one, which you start.

## The Performance page

**Performance**, in the sidebar, is for finding out what makes Floqix slow. It shows how fast the app responds, what its processes use, and the events that it has recorded.

## What Floqix stores and sends

**It stores your projects, tasks, and chats on your machine,** in plain text, in one folder that also has its SSH key and the speech recognition model.

| System | Folder |
| --- | --- |
| Windows | `%APPDATA%\floqix` |
| macOS | `~/Library/Application Support/floqix` |
| Linux | `~/.config/floqix` |

**It keeps a history of events too,** in that folder and on each host, with up to 1,000 characters of each message you send. Nothing deletes it yet, so it stays when you delete a session.

Uninstalling Floqix leaves all of this, the `.floqix` folder in each project, the [copies of files you've attached](#the-text-box), and your containers and SSH hosts as they are.

**It has no account, and no telemetry of its own.** Claude Code sends your chats to Anthropic, or to the provider you've set up, with its own telemetry, as it does in a terminal. Floqix connects to:

| Where | When |
| --- | --- |
| GitHub | To look for a new version, 10 seconds after it starts and every four hours, and to download one |
| floqix.com | To look for a newer version of the server on your hosts, if you have any |
| GitHub's container registry | To download the container's image, through Docker |
| Hugging Face | To download the speech recognition model, once you ask for it |
| Google | On Linux, to download a dictionary for the spell checker |
| Anthropic, or your proxy | To check that the Claude API can be reached. It opens a connection and sends nothing |
| Your hosts | While it's open, over SSH |

**What Claude writes can connect to the web too,** and Floqix doesn't ask you first. An image in a reply loads from its address as soon as the reply shows, and a page that Claude made for you can load scripts and images.

**A host downloads what it needs as you set it up.** An SSH host gets Floqix's server from floqix.com and Node.js from nodejs.org. A Linux machine gets Docker from get.docker.com, if you add a container and it has none. Each runs Claude Code's own installer, from claude.ai.

## Keyboard shortcuts

On a Mac, press Cmd where it says Ctrl, except in Ctrl+C.

| Keys | What they do |
| --- | --- |
| Enter | Send the message, or queue it while Claude works |
| Shift+Enter | Start a new line |
| Ctrl+Enter | Steer: give Claude the message in the turn it's on |
| Escape, or Ctrl+C with nothing selected | Stop Claude, or deny what it asks |
| Ctrl+Shift+B | Open or close the side panel |
| / | List the slash commands |

## Not built yet

These are missing for now:

- **On a host:** rolling back files, sending files other than images, browsing for a project's folder, and a session's CPU and memory.
- **Previews of a dev server.** Claude can show you a page that it wrote to a file, but not one that a server serves.
- **Terminals and files** in tabs beside the chat, and a board of sessions by status.
- **MCP servers and plugins:** adding and signing in to a server, installing a plugin, and listing what Claude has on a host.
- **Copies that update by themselves** when you change a skill, an MCP server, or a plugin.
- **Dictation in other languages** than English.
- **CPU and memory** of each subagent and command, rather than of the whole session.

There's also no plan mode, dark theme, phone app, schedule, or build for Windows or Linux on ARM.
