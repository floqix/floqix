# Data and privacy

Floqix has no account and no telemetry of its own. See what it keeps on your machines, what it connects to, and what Claude Code sends.

## What Floqix stores

Your projects, tasks, and chats are on your local machine, in plain text, in one folder. That folder also has Floqix's SSH key and the speech recognition model, if you've downloaded that.

| System | Folder |
| --- | --- |
| **Windows** | `%APPDATA%\floqix` |
| **macOS** | `~/Library/Application Support/floqix` |
| **Linux** | `~/.config/floqix` |

There's more outside that folder:

- **In each project's folder,** `.floqix` has [copies of your skills, MCP servers, and plugins](skills.md#what-floqix-copies), with your MCP servers' tokens.
- **In your system's temporary files,** `floqix` has [copies of what you've attached](sessions/messages.md#attach-files-and-images) to your messages.
- **On the machine that a session runs on,** Claude Code keeps its own record of the session, in `~/.claude`.

Uninstalling Floqix deletes none of this. Your containers and SSH hosts stay too.

### The history of events

Floqix keeps [a history of events](performance.md#see-what-floqix-has-recorded), in the same folder and on each container and SSH host. It has up to 1,000 characters of each message you send. Nothing deletes it yet, so it stays when you delete a session.

## What Floqix connects to

| Where | When |
| --- | --- |
| **GitHub** | To look for a new version, 10 seconds after Floqix starts and every four hours, and to download one. |
| **floqix.com** | To look for a newer version of the server on your containers and SSH hosts, at the same times, if you have any. |
| **Hugging Face** | To download the speech recognition model, once you ask for it. |
| **Google** | To download a dictionary for the spell checker, on Linux, and on Windows for a language that Windows can't check. |
| **Anthropic, or your proxy** | To check that the Claude API can be reached. It opens a connection and sends nothing. |
| **Your containers and SSH hosts** | While Floqix is open, over SSH, or through Docker for a container on your local machine. |

## What Claude Code sends

Claude Code sends your chats to Anthropic, or to the provider you've set up, with its own telemetry, as it does in a terminal. Its docs say [what it sends, and how to turn the telemetry off](https://code.claude.com/docs/en/data-usage).

## What Claude's replies and pages load

What Claude writes can connect to the web too, and Floqix doesn't ask you first:

- **An image in a reply** loads from its address as soon as the reply shows.
- **A page that Claude made for you** can [load scripts, fonts, and images](sessions/side-panel.md#look-at-a-page-that-claude-made) once you open it.

## What a container or SSH host downloads

Each gets what it needs as you set it up:

| What | Where it comes from |
| --- | --- |
| **The container's image** | GitHub's container registry, through Docker. |
| **Floqix's server, on an SSH host** | floqix.com, with Node.js from nodejs.org. |
| **Claude Code** | claude.ai, through Claude Code's own installer. |
| **Docker** | get.docker.com, when you add a container on a Linux machine that has no Docker. |

[Updating a host](hosts.md#reconnect-update-or-remove-a-host) downloads a newer server from floqix.com, or for the container on your local machine, a newer image.
