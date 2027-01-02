# Containers and SSH hosts

Floqix can run Claude Code on your local machine, in a Docker container, or on a Linux server over SSH. You choose one for each project.

![The Hosts page lists the local machine, a container, and an SSH host, each with its status, version, and number of sessions. All three are healthy.](../images/hosts.webp)

## Choose where Claude works

| What differs | On your local machine | In a container | On an SSH host |
| --- | --- | --- | --- |
| **What Claude works with** | Your own files and tools | The files in the container, and none of your laptop's folders unless you [mount one](guides/claude-code-in-docker.md#mount-a-folder-in-the-container) | The files and tools of that machine, as your user there |
| **While your laptop sleeps** | It pauses | It keeps working, if the container is on another machine | It keeps working |
| **When you close Floqix** | It stops | It keeps working | It keeps working |
| **What you need** | Claude Code | Docker | Linux with systemd, and a user who can run `sudo` |
| **How to set it up** | [Install Floqix](install.md) | [Run Claude Code in a Docker container](guides/claude-code-in-docker.md) | [Run Claude Code on a remote server over SSH](guides/claude-code-over-ssh.md) |

A project stays where you created it. To work somewhere else, create another one there.

> [!NOTE]
> Floqix doesn't copy your code to a container or an SSH host. Clone it there yourself, or ask Claude to. If the machine that a container runs on has your code already, [mount its folder](guides/claude-code-in-docker.md#mount-a-folder-in-the-container) instead. A container has Git and the GitHub CLI, with no sign-in to GitHub: Claude can start one with `gh auth login --web` and give you the code to enter.

## The Hosts page

**Hosts**, in the sidebar, lists your local machine and every container and SSH host you've added. Click one to see what Floqix checked there and what to do about a check that failed.

![An SSH host's own page. It's healthy, and each check has passed: its connection and host server, Claude Code with its sign-in and the Claude API, and the machine's disk, memory, and processes.](../images/host.webp)

### What each status means

| Status | What it means |
| --- | --- |
| **Healthy** | Every check passed. |
| **Unhealthy** | Something there keeps Claude from working. |
| **Offline** | Floqix can't reach it. It keeps trying. |
| **Connecting, Checking** | Floqix is connecting, or the first checks are running. |
| **Connected** | Its host server, Floqix's program that runs Claude there, is too old to run the checks. Update it. |

### What Floqix checks

| Check | What makes it fail |
| --- | --- |
| **Connection, Host server** | Floqix can't reach the host, or its host server doesn't answer. |
| **Claude Code, Sign-in** | Claude Code isn't installed or doesn't start, or Claude is signed out. |
| **Claude API** | The host can't connect to Anthropic, or to the proxy that Claude Code uses. |
| **Disk** | There's less than 1 GB free, no room for more files, or nothing can be written. |
| **Memory** | There's less than 256 MB available. |
| **Processes** | A new program doesn't start and finish within 20 seconds. |

The checks run every five minutes, and every minute while one fails, as long as Floqix is connected. **Check again** runs them now. Your local machine has none for the connection or the memory.

### Reconnect, update, or remove a host

| Action | What it does |
| --- | --- |
| **Reconnect** | Goes through the setup again and stops at the step that needs you. It fixes a lost connection, a missing Claude Code, and the sign-in, and it takes a new address or, for a container, another folder to mount. Your projects and sessions stay. |
| **Update** | Installs a newer version of the host server, only when you click it. It ends what Claude is doing there, so it warns you first. Your next message goes on from there. |
| **Remove host** | Takes the host out of Floqix, with its projects and sessions, and ends what Claude is doing there. What's installed on the machine stays. |

To take Floqix off the machine too, see how to remove it [from a server](guides/claude-code-over-ssh.md#remove-floqix-from-the-server) or [with its container](guides/claude-code-in-docker.md#remove-the-container).

## What keeps going without Floqix

A session is at work while Claude is in a turn, or while something it started still runs in the background.

| A session at work | Your laptop sleeps | Your laptop is offline | You close Floqix |
| --- | --- | --- | --- |
| **On your local machine** | It pauses | It can't reach Claude | It ends, and its chat says so |
| **In a container on your local machine** | It pauses | It can't reach Claude | It goes on |
| **In a container on another machine, or on an SSH host** | It goes on | It goes on | It goes on |

- Claude goes on until it's done or needs you. A question or a permission prompt waits for your answer.
- Queued messages, and sessions waiting their turn, start only while Floqix is open and connected.
- Restarting or updating the host ends the turn, and so does running out of memory there. The chat says so, and your next message goes on from there.
- While a host is offline, its chats show the copy on your local machine. They catch up once it's back.

## Claude's sign-in on a host

Each container and SSH host has its own sign-in, as Floqix never copies the one on your local machine. You sign in on Claude's page, in your browser. **Sign in later** skips that until a chat there needs it.

To use an API key instead:

- **On an SSH host,** set `ANTHROPIC_API_KEY` in your shell's profile before you run the command that sets it up. The host server reads it only as it starts. If you change it later, run `systemctl --user restart floqix`, which ends what Claude is doing there.
- **In a container,** give it to `docker run` with `-e`, which means starting the container yourself, as [its notes](../../host/CLAUDE.md#building-and-starting-it) say. On your local machine, **Update** recreates the container without it.

## How Floqix connects to another machine

Floqix generates its own SSH key and never reads `~/.ssh`, so your keys, aliases, and SSH agent have no part in it. Your local machine needs the `ssh` that comes with Windows, macOS, and most Linux distributions.

The command that you run on the machine carries a pairing code, which works once, within 15 minutes. With it, Floqix checks that it reached the machine where you ran the command, before it trusts that machine.

## What works differently on a host

Floqix is the same in a container and on an SSH host as on your local machine, except for these:

| Part | In a container or on an SSH host |
| --- | --- |
| **Rolling back** | Only the conversation goes back. The files stay as they are. |
| **Files in a message** | Images only. |
| **A project's folder** | You type its path, as you can't browse for it. |
| **A session's CPU and memory** | Not measured. |
| **Commits that Claude reports** | You see the title, but not the whole message or a link to GitHub. |
| **A skill for one session** | Not there. [Turn the skill on for the project](skills-mcp-servers-and-plugins.md#choose-what-claude-has-in-a-project) instead. |
| **Files that Claude names** | They aren't links, as they aren't on your local machine. |
| **Bypass Permissions** | On an SSH host that you set up as root, a message you send in this mode is refused. |
