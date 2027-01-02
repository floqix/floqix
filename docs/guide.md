# Guide to Floqix

What the [docs](../app/doc/pages/index.md) have no page for yet. They say what each part of Floqix does, and where it stops, with pictures and every step. The [README](../README.md) says what Floqix is in a few words.

- **Work:** [Working with Claude](#working-with-claude)
- **Look up:** [The Performance page](#the-performance-page) · [What Floqix stores and sends](#what-floqix-stores-and-sends) · [Not built yet](#not-built-yet)

Both follow the code on `main`, which can be ahead of the [latest release](https://github.com/floqix/floqix/releases/latest). The [release notes](https://floqix.com/releases/) say what each version brought. Floqix is in early development. If something doesn't work as it should, please [open an issue](https://github.com/floqix/floqix/issues/new?template=problem.yml).

## Working with Claude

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
