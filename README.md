<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/banner-narrow.webp">
    <img src="docs/images/readme/banner.webp" width="100%" alt="Floqix: Claude Code, in Docker or over SSH. For Windows, macOS, and Linux. In the Floqix window, a session in a container asks whether to make an edit, and the sidebar lists others on the local machine and on an SSH host.">
  </picture>
</p>

**Floqix is an open-source desktop app that runs Claude Code on your local machine, in a container, or on an SSH host that keeps going while your laptop sleeps.** Set up a container or a host with one command, and follow all your sessions from one sidebar.

**[Download for Windows, macOS, or Linux](https://github.com/floqix/floqix/releases/latest)** · [floqix.com](https://floqix.com/) · [Docs](https://floqix.com/docs/) · [Release notes](https://floqix.com/releases/)

> [!NOTE]
> Floqix is in early development. If something doesn't work as it should, please [open an issue](https://github.com/floqix/floqix/issues/new?template=problem.yml).

## Choose where Claude works

Each project runs in one of three places, and you choose which when you create it.

| | Claude works with | While your laptop sleeps |
| --- | --- | --- |
| **Local machine** | Your own files and tools | It pauses |
| **Container** | The files in the container, and none of your laptop's folders unless you mount one | It keeps working, if the container is on another machine |
| **SSH host** | The files and tools of that machine, as your user there | It keeps working |

When you close Floqix, a session on your local machine stops, and the others keep working. If Claude needs your permission while you're away, it waits for you, and the chat catches up once you're back. Queued messages and waiting tasks start only while Floqix is open and connected.

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/place-narrow.webp">
    <img src="docs/images/readme/place.webp" width="100%" alt="New project asks where its sessions run: on the local machine, in a container, or on an SSH host, each with what Claude can use there, or in a container or on a host that you add now.">
  </picture>
</p>

## Set up a host with one command

1. In **New project**, choose **Add a container or host**, then which of the two, and enter the machine's address.
2. On that machine, run the command that Floqix gives you. For a container on your own laptop, enter `localhost`, and there's nothing to run.
3. Sign in to Claude from your browser, once Floqix has connected and installed Claude Code there.

A container needs Docker. An SSH host needs Linux with systemd and OpenSSH's server. A remote machine also needs a user with `sudo`, and TCP port 2222, or another that you choose, open to your laptop. The docs go through every step, for [a container](https://floqix.com/docs/guides/claude-code-in-docker/) and for [an SSH host](https://floqix.com/docs/guides/claude-code-over-ssh/).

After that, the Hosts page says how each one is. Every few minutes, Floqix checks the connection, Claude Code and its sign-in, the disk, and the memory, and says how to fix what fails. You update a host or connect it again from the same page.

On a host, a small server from this repository runs Claude Code. The app reaches it over SSH with a key of its own, never one of yours, or through Docker when the container is on your laptop. The docs say [what the command changes](https://floqix.com/docs/guides/claude-code-over-ssh/#what-the-command-changes) on an SSH host, and [how to undo it](https://floqix.com/docs/guides/claude-code-over-ssh/#remove-floqix-from-the-server).

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/hosts-narrow.webp">
    <img src="docs/images/readme/hosts.webp" width="100%" alt="The Hosts page lists the local machine, a container, and an SSH host, all three healthy.">
  </picture>
</p>

## Hand over a list of tasks

Write down what you want done, pick a project for each task, and press **Start**. Claude works on each one in its own session and keeps its status up to date. Start several at once, and limit how many of a project's sessions run at the same time: the rest wait their turn.

The sessions of a project share its folder, so keep tasks that change the same files apart.

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/tasks-narrow.webp">
    <img src="docs/images/readme/tasks.webp" width="100%" alt="The Tasks page: a table of tasks, with each one's project and status. Some are in progress, one is ready for review, one needs an answer, and two have a button to start them.">
  </picture>
</p>

## Read the diff, then allow it

In Manual mode, Claude asks before it edits a file or runs a command that does more than read. **Open diff** shows the edit beside the chat, with the words that change marked. Deny it, or allow it once, for the rest of the session, or, where Claude Code offers that, from now on.

Claude Code's other permission modes are there as well, except for plan mode.

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/diff-narrow.webp">
    <img src="docs/images/readme/diff.webp" width="100%" alt="An edit that waits for your answer, as a diff: what it deletes is red, and what it adds is green.">
  </picture>
</p>

## Fork a reply into its own worktree

A fork is a new session that carries on from a reply, so you can try something else without losing what you have. In a Git repository, it gets a worktree and a branch, with your uncommitted changes, and the two sessions edit separate copies. Floqix doesn't merge them: that's for you or Claude.

When a turn goes wrong, roll back to before it. On your local machine, each file that Claude edited goes back too, and loses any changes you've made to it since. Changes made by commands aren't undone.

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/fork-narrow.webp">
    <img src="docs/images/readme/fork.webp" width="100%" alt="A session in the sidebar with its fork under it, already at work.">
  </picture>
</p>

## Follow Claude's subagents

The agent map shows which subagents Claude started, and which ones they started in turn, with each one's state, time, and tokens. Open one for its prompt, tool calls, and report.

<p>
  <picture>
    <source media="(max-width: 640px)" srcset="docs/images/readme/agents-narrow.webp">
    <img src="docs/images/readme/agents.webp" width="100%" alt="The agent map: four subagents, two still at work and two done, each with its time and tokens.">
  </picture>
</p>

## Also in Floqix

- **States at a glance:** the sidebar shows which session is working, which waits its turn, which stopped on an error, and which needs you. While you're in another app, a notification tells you when one is done or needs you.
- **Queue or steer:** a message you send while Claude works waits for the next turn, or you steer it into the one Claude is on.
- **Background commands:** see what Claude left running and what each command last printed, and stop the ones you no longer need.
- **What Claude made:** the side panel lists the commits, pull requests, and pages that Claude reports, and shows a page beside the chat.
- **CPU and memory:** see how much a session and its commands use, on your local machine.
- **Your other sessions:** ask Claude which of them need you. It reads one from another project only once you allow it.
- **Skills, MCP servers, and plugins:** choose which ones Claude has in each project, in a container or on an SSH host too.
- **Dictation:** speak a message, and a model on your own machine transcribes it. It knows only English.
- **Updates you choose:** Floqix updates only when you click, and Settings can take you back to an earlier version.

It also has what you'd expect of a chat with Claude Code: each step as it happens, slash commands, images, the model and effort level, how full the context window is, and how much of your plan you've used.

## Get started

1. **Download Floqix** from the [latest release](https://github.com/floqix/floqix/releases/latest):

   | System | File |
   | --- | --- |
   | Windows 10 or later, on x64 | `.exe` |
   | macOS 13 or later | `-arm64.dmg` for Apple silicon, `-x64.dmg` for Intel. Drag Floqix to Applications before you open it, or it can't update itself. |
   | Debian and Ubuntu, on x86-64 | `.deb` |
   | Other Linux distributions, on x86-64 | `.AppImage`, which needs `libfuse2` and has to be made executable |

2. **For your local machine,** install [Claude Code](https://code.claude.com/docs/en/setup) and sign in to it first. In a container or on an SSH host, Floqix installs it for you.
3. **Press + beside Projects,** choose where its sessions run, and give its folder. Then type a message in its new session.

Good to know before you do:

- **It runs your own Claude Code.** On your local machine, that's the one you've installed, with your settings, hooks, and MCP servers, and your sign-in, whether that's a Claude plan or an API key. Each container and SSH host has a sign-in of its own.
- **Floqix has no account** and no telemetry of its own. Claude Code sends your chats to Anthropic, or to the provider you've set up, as it does in a terminal.
- **Some of your setup goes to each project,** in a container or on an SSH host too: your plugins, your MCP servers with their tokens, and the skills you've added to Floqix. The docs say [what Floqix copies](https://floqix.com/docs/skills-mcp-servers-and-plugins/#what-floqix-copies).
- **It's tested most on Windows,** where it's built and tried by hand. On macOS and Linux, only its automated tests use it so far.

## What Floqix doesn't do

- It has no terminal, file editor, phone app, or schedules.
- It doesn't commit, push, or merge. Claude does that when you ask, and the app lists what Claude made.
- Only a fork gets a worktree. A project's other sessions all work in its folder.
- In a container or on an SSH host, rolling back a turn leaves the files as they are, and a message takes images but no other files.

The docs have [what isn't built yet](app/doc/pages/not-built-yet.md).

## Run it from source

You need [Node.js](https://nodejs.org/) 22.18 or later. If you've installed Floqix as well, close it first, as the two use the same projects and chats.

```sh
git clone https://github.com/floqix/floqix.git
cd floqix/app/ui
npm install
npm start
```

[Working on Floqix](docs/development.md) has the other commands, the tests, and what's in each folder.

## License

Floqix is under the [Apache License 2.0](LICENSE). [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) has the notices of the open-source work that parts of it come from.

Floqix is an independent project. Anthropic, which makes Claude Code, neither makes nor endorses it. Docker is a trademark or registered trademark of Docker, Inc. in the United States and/or other countries.
