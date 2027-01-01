# Guide to Floqix

How to set Floqix up, what each part of it does, and where it stops. The [README](../README.md) says what it is in a few words.

The guide follows the code on `main`, which can be ahead of the [latest release](https://github.com/floqix/floqix/releases/latest). The [release notes](https://floqix.com/releases/) say what each version brought. Floqix is in early development. If something doesn't work as it should, please [open an issue](https://github.com/floqix/floqix/issues/new?template=problem.yml).

- **Set up:** [Claude Code on your local machine](#claude-code-on-your-local-machine) · [Projects](#projects) · [Containers](#containers) · [SSH hosts](#ssh-hosts) · [The Hosts page](#the-hosts-page)
- **Work:** [Sessions](#sessions) · [Working with Claude](#working-with-claude) · [Tasks](#tasks) · [Skills, MCP servers, and plugins](#skills-mcp-servers-and-plugins) · [Claude and your other sessions](#claude-and-your-other-sessions)
- **Look up:** [Updates and settings](#updates-and-settings) · [What Floqix stores and sends](#what-floqix-stores-and-sends) · [What differs on a host](#what-differs-on-a-host) · [Keyboard shortcuts](#keyboard-shortcuts) · [Not built yet](#not-built-yet)

The README says [which file to download](../README.md#get-started).

## Claude Code on your local machine

Floqix runs the Claude Code you've installed, and neither installs it nor signs it in.

- **Install it** with [Claude Code's own installer](https://code.claude.com/docs/en/setup), then run `claude` in a terminal and sign in. On Windows, Floqix can't find one that was installed with npm.
- **Where Floqix looks:** `~/.local/bin`, where the installer puts it, or else your `PATH`. It looks once, as it starts, so restart Floqix after you install Claude Code.
- **Your settings**, `CLAUDE.md` files, hooks, skills, and MCP servers work as they do in a terminal.
- **What Floqix adds** to each session is an MCP server, which lets Claude report what it made and work with your tasks, and two skills, `harness` and `task`.
- **The account** is the one that Claude Code is set up with, such as a Claude plan or an API key. Floqix has no setting of its own for it.

Git is optional. Floqix uses it to give a fork its own worktree, and to read the commits that Claude reports.

## Projects

A project is a folder that Claude works in, on your local machine, in a container, or on an SSH host. Press **+** beside **Projects** to create one:

1. Choose where its sessions run. You can't change that later.
2. Give it a name and a folder. On your local machine, you can browse for the folder. Anywhere else, you type its absolute path, and the folder has to be there.
3. Under **Advanced**, you can limit how many of its sessions run at the same time.

Its page opens next, with a switch for each of your skills, MCP servers, and plugins, and a **Settings** tab for its name, folder, and limit. **Project settings**, in the project's ⋮ menu, brings you back to it.

- A new folder is for new sessions. Those with a conversation stay in the one they had.
- Deleting a project deletes its sessions and the worktrees of its forks. Its folder stays as it is, and its tasks stay, in no project.

**Your code isn't copied to a host.** Clone it there yourself, or create a project in a folder that's there already, such as `/home/claude` in a container, and ask Claude to clone it. A container has Git and the GitHub CLI, with no sign-in to GitHub. Claude can start one with `gh auth login --web`, and give you the code to enter.

## Containers

Floqix has a container of its own, in which a small server runs Claude Code. Each machine has one at most, named `floqix`. All your projects there share it, with its files and its sign-in to Claude.

### On your laptop

You need Docker, running, and your user has to be able to use it. In New project, choose **Add a container or host**, then **Container**, and enter `localhost`. Floqix downloads the image, about 130 MB, starts the container, and installs Claude Code in it. Then you sign in to Claude in your browser. No port opens, and there's nothing to run in a terminal.

### On another machine

You need a machine on x86-64 or ARM64 that allows inbound connections from your laptop on TCP port 2222, or on another port that you enter. On Linux, the command installs Docker if it isn't there. On macOS or Windows, start Docker Desktop first. So far, Floqix is tested only with Linux machines here.

Choose **Container**, enter the machine's address, then copy the command and run it there. It's one `docker run`, with root and Docker's socket, that starts the container and authorizes the key that Floqix connects with. The container that Claude works in gets neither.

Floqix connects by itself once the container is up, and says what to check if it can't, such as the machine's firewall. Then it installs Claude Code, and you sign in.

### What Claude has in it

- **Files:** those in the container. None of the machine's folders are in it, so Claude can't see your laptop's files.
- **Rights:** `sudo` with no password, so Claude can install what a project needs.
- **Network:** all of it, with no restrictions.
- **Ports:** your browser can't open a port in the container, so it can't show a dev server that runs there.

### What it keeps

Docker volumes keep `/home/claude`, `/workspace`, and Claude's sign-in and history. Everything else is lost when the container is recreated, such as what Claude installed with `sudo`. On your laptop, updating the container recreates it. On another machine, so does running the command again, if there's a newer image or you've changed the port.

Claude Code updates itself to its latest stable version each time the container starts.

## SSH hosts

On an SSH host, Claude works on the machine itself, as your user there, with its files and tools.

### What it needs

- Linux with systemd, on x86-64 or ARM64. It's tested on Ubuntu and Fedora.
- OpenSSH's server, installed but not necessarily running. Without it, the command says how to install it.
- A user of the machine's own, who can use `sudo`.
- Inbound connections allowed from your laptop on TCP port 2222, or on another port from 1024 up that you enter.

Choose **SSH host**, enter the machine's address, then copy the command and run it there. Floqix connects, installs Claude Code unless it's there, and has you sign in to Claude unless you have.

### What the command changes

[The script](../site/host.sh) that it runs is there to read first.

- **As root,** it adds a second name for your user, `floqix`, which has no password and is what Floqix logs in as, and it lets your services run while you're logged out. It installs nothing as root.
- **As you,** it installs Floqix's server and a Node.js for it in `~/.floqix`, about 60 MB, and a systemd service that starts the server with the machine.
- **On the port you chose,** that server runs an SSH server of its own. Only Floqix's key can log in to it, and only to reach Floqix's server, with no shell, file transfer, or port forwarding. The machine's own SSH server stays as it is.

To undo it, remove the host in Floqix, then run this on the machine:

```sh
systemctl --user disable --now floqix
rm -rf ~/.floqix ~/.config/systemd/user/floqix.service
sudo userdel --force floqix
```

### How Floqix connects

This is the same for a container on another machine. Floqix generates an SSH key of its own, and never reads `~/.ssh`, so your keys, aliases, and agent have no part in it. The command carries a pairing code that works once, within 15 minutes. Floqix uses it to check that it reached the machine where you ran the command, before it trusts that machine. Your laptop needs the `ssh` that comes with Windows, macOS, and most Linux distributions.

### Signing in to Claude there

Each container and SSH host has a sign-in of its own, as Floqix never copies the one on your laptop. You sign in on Claude's own page, in your browser. **Sign in later** skips that until a chat there needs it.

For an API key, set `ANTHROPIC_API_KEY` in your shell's profile on an SSH host. A container takes it with `-e` in `docker run`, which means starting the container yourself, as [its notes](../app/host/CLAUDE.md#building-and-starting-it) say.

## The Hosts page

**Hosts**, in the sidebar, lists your local machine and every container and SSH host, with the status, version, and sessions of each. Click one for everything that was checked, and what to do about what failed.

| Status | What it means |
| --- | --- |
| Healthy | Every check passed. |
| Unhealthy | Something there keeps Claude from working. |
| Offline | Floqix can't reach it. It keeps trying. |

| Check | What makes it fail |
| --- | --- |
| Connection, Host server | Floqix can't reach the host, or its server doesn't answer. |
| Claude Code, Sign-in | Claude Code isn't installed or doesn't start, or Claude is signed out. |
| Claude API | The host can't connect to Anthropic, or to the proxy that Claude Code uses. |
| Disk | There's less than 1 GB free, or nothing can be written. |
| Memory | There's less than 256 MB available. |
| Processes | A new program doesn't start and finish within 20 seconds. |

The checks run every five minutes, and every minute while one fails, as long as Floqix is connected. **Check again** runs them now.

- **Reconnect** goes through the setup again, and stops at the step that needs you. It fixes a lost connection, a missing Claude Code, and the sign-in, and it takes a new address. Your projects and sessions stay.
- **Update** installs a newer version of the server, only when you click it. It ends what Claude is doing there, so it warns you first, and your next message goes on from there.
- **Remove** takes the host out of Floqix, with its projects and sessions. Nothing changes on the machine.

## Sessions

A session is a conversation with Claude in a project's folder. Its name is your latest message until you rename it. You drag sessions and projects into the order you want. Those under **Sessions** belong to no project, and always run on your local machine.

| In the sidebar | What it means |
| --- | --- |
| Question mark | Claude needs your permission or an answer. |
| Hourglass | It waits its turn, as its project runs as many sessions as it may. |
| Spinner | Claude is working, or a command or subagent is still running in the background. |
| Red circle | It stopped on an error. |
| Green check | Claude has answered since you last looked. |
| Small dot | There's nothing new. |

**Notifications** come while Floqix's window isn't in front: when Claude is done, needs your permission, asks you something, or runs into an error. Claude isn't done while a command or subagent is still running in the background, so a dev server that it left running holds that one back.

**Deleting a session** deletes its chat. Claude Code's own record of it, in `~/.claude`, stays.

### What goes on without Floqix

A session is at work while Claude is in a turn, or while something it started still runs in the background.

| A session at work | Your laptop sleeps | Your laptop is offline | You close Floqix |
| --- | --- | --- | --- |
| On your local machine | It pauses. | It can't reach Claude. | It ends, and its chat says so. |
| In a container on your laptop | It pauses. | It can't reach Claude. | It goes on. |
| In a container on another machine, or on an SSH host | It goes on. | It goes on. | It goes on. |

- Claude goes on until it's done or needs you. A question or a permission prompt waits for your answer.
- Queued messages, and sessions waiting their turn, start only while Floqix is open and connected.
- Restarting or updating the host ends the turn, and so does running out of memory there. The chat says so, and your next message goes on from there.
- While a host is offline, its chats show the copy on your laptop. They catch up once it's back.

### Limiting concurrent sessions

A project has no limit until you set one, under **Advanced**. Past it, a session waits its turn and starts once another finishes or needs you. Its chat says where it is in line, and **Start now** starts it anyway. A session that waits for your answer doesn't count toward the limit.

The sessions of a project work in the same folder, except for forks. Keep those that change the same files apart.

## Working with Claude

**Steps** show as they happen, and fold into one line, such as "Worked for 12m", once Claude answers. Each file it changed stays in view with its diff. A reply shows once it's complete, not word by word.

### Queue, steer, and stop

- **Queue:** a message you send while Claude works waits for the next turn. You can edit, reorder, or delete it until then. After an error, the queue waits until you send something.
- **Steer:** press Ctrl+Enter, or Cmd+Enter on a Mac, and Claude reads the message at its next step, in the turn it's on.
- **Stop:** press Escape. Claude stops, then gets everything in the queue at once, as one message.

### Permissions

The picker beside the send button has Claude Code's permission modes: Manual, Accept Edits, Auto, Don't Ask, and Bypass Permissions. Plan mode isn't one of them. Your first session starts in Manual mode, and later ones start in the mode you last picked.

In Manual mode, Claude asks before it edits a file or runs a command. The prompt shows the command, or the first lines of the diff.

- **Open diff** shows the edit beside the chat, up to 5,000 lines of it, with the words that change marked. A command that changes files shows as a command, with no diff.
- **Allow once** has a menu with the wider choices there are for that request, such as all edits in this session, or always in this project.
- **Deny** stops Claude, so that you can say what you'd rather have.

**Questions** that Claude asks, such as which of two layouts you want, show in the chat with their options. Pick one, or answer in your own words.

### Fork

**Fork**, under a reply, starts a new session that carries on from there, and leaves the old one as it is. It works while Claude works, too.

- In a Git repository, the fork gets its own worktree, in `.claude/worktrees/`, and a branch. Your uncommitted changes come along. What Git ignores doesn't, such as `node_modules`. Anywhere else, the fork works in the same folder.
- Its files are as they are now, not as they were at that reply.
- Floqix doesn't merge a fork. Merge its branch yourself, or ask Claude to.
- Deleting a fork deletes its worktree, with any changes that aren't committed. Floqix asks first, and keeps a branch that has commits of its own.

### Roll back

**Roll back**, under a reply, goes back to before that turn. Claude forgets it and everything after it, and the files that Claude edited go back to how they were. Floqix lists them first.

You can't undo a rollback, and it doesn't undo what commands changed, commits and pushes included. In a container or on an SSH host, only the conversation goes back.

### Subagents and background commands

Each has a button under the text box, once there are any.

- **The agent map** shows which subagents Claude started, and which ones those started in turn, with the state, time, and tokens of each. Click one for its prompt, tool calls, and report. You can stop it while the turn that started it is under way.
- **Background commands** are in a list, with the output of each as it prints and a button to stop it.

### The side panel

The button at the top of the chat, or Ctrl+Shift+B (Cmd+Shift+B on a Mac), opens and closes it. It also opens by itself when Claude reports something new.

- **Artifacts** lists the commits, pull requests, and pages that Claude reports. A page is an HTML file that Claude made for you to look at, such as a mockup, and you can use it in the panel or open it in your browser. Claude keeps these in the project's `.artifacts` folder, out of Git.
- **Changes** shows the edit that Claude last asked about.
- **Performance** shows how much CPU and memory the session and its commands use, next to the rest of your local machine.

### The text box

- **Type /** for slash commands: Claude Code's, your skills, those of your plugins, and the prompts of your MCP servers.
- **Paste or drop files.** Claude sees images in the message, and reads other files from where they are.
- **Press the microphone** to dictate. A speech recognition model on your machine transcribes what you say, and you can change it before you send it. It supports only English. Floqix downloads the model, 78 MB, when you first ask for it.
- **Under the text,** you pick the model and the effort level, and see how full the context window is. A warning shows there when one of your plan's usage limits is near.

## Tasks

A task is a piece of work you've written down for Claude. **Tasks**, in the sidebar, lists them in a table that you can sort, search, group, and put in order.

- **Write one** with a name, a description, images, and the project it's for. Type / in the description to name a skill that Claude should use. The last row of the table adds a task by its name alone.
- **Start it** with **Start**, or by setting it to To do. Claude works on it in a new session, in the task's project, or on your local machine if it has none. Select several to start them together.
- **Follow it** by its status. **Open**, in its row, takes you to its session.

| Status | What it means |
| --- | --- |
| No status | You haven't started it. |
| To do | You've started it, and Claude picks it up as soon as it can. |
| In progress | Claude is working on it. |
| User input | Claude needs you, or ended its turn without saying that it was done. |
| Blocked | Claude can't go on, or stopped on an error. |
| Review | Claude is done, and you check the work. |
| Done | It's finished. |

Claude sets Review and Done itself, or you do. Floqix sets In progress, User input, and Blocked as the session goes.

**From any session,** ask Claude about your tasks, or type `/task` and what you want done. It can create a task, change one, and set its status, but it can't start one. It deletes a task only once you allow it.

Tasks are kept on your laptop. Floqix doesn't import them from an issue tracker, or send them to one.

## Skills, MCP servers, and plugins

**Skills**, in the sidebar, shows what Claude Code on your local machine has.

| Tab | What it shows | What you can do |
| --- | --- | --- |
| Skills | The skills you've added from folders on your laptop, with their instructions and files | Add a skill, or take it off the list |
| MCP servers | Each server's tools, and whether it's connected, failed, or needs a sign-in | Remove a server, or put it back |
| Plugins | What each plugin gives Claude, and why one failed to load | Turn a plugin on or off, or uninstall it |

Removing a server or changing a plugin changes your Claude Code, so it holds in a terminal too. To add or sign in to an MCP server, use `claude mcp` or `/mcp`. To install a plugin, use `claude plugin` or `/plugin`.

**For one project,** the switches on its page say which of them Claude has in its sessions. They don't change your Claude Code. **For one session,** the + menu under the text box adds a skill.

### Copies in each project

Floqix copies what's on in a project into the project's `.floqix` folder. In a container or on an SSH host, those copies are what Claude works from. Git ignores the folder.

- **A copy doesn't change by itself.** When you change a skill, its page says which projects have the old one, and **Resync** copies it again. On your local machine, Claude has your own skills anyway.
- **An MCP server is copied with its tokens,** to containers and SSH hosts too. A server that runs a program needs that program on the host.
- **Some things aren't copied:** skills over 20 MB, the connectors of your claude.ai account, and skills in `~/.claude/skills` that you haven't added to the list.

Claude on a host uses the copies once the Hosts page shows a version later than 1.11.0 for it.

## Claude and your other sessions

Ask Claude in any session what the others are up to, such as which ones need you. It can list them all, wherever they run, and read what was said in those of its own project. To read another project's, it asks you first. What you allow holds until you revoke it, under **Project access** in Settings.

Claude can't start, message, or stop another session. It can write a task for one, which you start.

## Updates and settings

- **Updates:** a banner says when there's a new version. Floqix downloads it once you click **Update**, and installs it when you restart Floqix or quit. The Updates tab in Settings also lists recent versions, and **Go back** installs one of those. Your sessions stay.
- **Usage:** how much of each limit of your Claude plan is used, as of Claude's latest answer, and when it resets.
- **Project access:** which projects' sessions can read which others'.
- **In development:** features that aren't finished, which stay off until you turn them on.

**Performance**, in the sidebar, is for finding out what makes Floqix slow. It shows how fast the app responds, what its processes use, and the events that it has recorded.

## What Floqix stores and sends

**It stores your projects, tasks, and chats on your machine,** in plain text, in one folder that also has its SSH key and the speech recognition model. Uninstalling Floqix leaves that folder, the `.floqix` folder in each project, and your containers and SSH hosts as they are.

| System | Folder |
| --- | --- |
| Windows | `%APPDATA%\floqix` |
| macOS | `~/Library/Application Support/floqix` |
| Linux | `~/.config/floqix` |

**It has no account, and no telemetry of its own.** Claude Code sends your chats to Anthropic, or to the provider you've set up, with its own telemetry, as it does in a terminal. Floqix connects to:

| Where | When |
| --- | --- |
| GitHub | To look for a new version, 10 seconds after it starts and every four hours, and to download one |
| floqix.com | To look for a newer version of the server on your hosts, if you have any |
| GitHub's container registry | To download the container's image, through Docker |
| Hugging Face | To download the speech recognition model, once you ask for it |
| Anthropic, or your proxy | To check that the Claude API can be reached. It opens a connection and sends nothing |
| Your hosts | While it's open, over SSH |

A page that Claude made for you can load scripts and images from the web.

## What differs on a host

The app is the same in a container and on an SSH host as on your local machine, except for these:

| | In a container or on an SSH host |
| --- | --- |
| Rolling back | Only the conversation goes back. The files stay as they are. |
| Files in a message | Images only |
| A project's folder | You type its path, as you can't browse for it. |
| A session's CPU and memory | Not measured |
| Commits that Claude reports | You see the title, but not the whole message or a link to GitHub. |
| A skill for one session | Not there. Turn the skill on for the project instead. |
| Files that Claude names | They aren't links, as they aren't on your laptop. |
| Bypass Permissions | Not there if Claude runs as root |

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
