<div align="center">

# Floqix

A desktop app for working with Claude Code.

[floqix.com](https://floqix.com)

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![e2e coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)

</div>

![The Floqix window. The sidebar shows a session on its own and three in a project called pantry: one where Claude fixed a bug, its fork, and one still working. The chat shows Claude's edit to src/parse.ts as a diff, then its explanation of the fix.](docs/images/main-window.png)

Floqix runs Claude Code in chats, as many as you like, side by side. It shows every step Claude takes as it works, asks you before Claude edits a file or runs a command, and lets you fork a conversation into its own git worktree or roll it back to an earlier message.

> [!NOTE]
> Floqix is in early development, and you run it from source. It's built and tested on Windows. It's meant to run on macOS and Linux too, but isn't checked there yet.

## Features

### Sessions side by side

The sidebar lists your sessions, on their own or under a project, and shows at a glance which are working, which have answered since you last looked, and which are waiting for you. When one finishes or needs your permission while the window is in the background, a system notification tells you.

Each chat keeps one Claude Code process running from one message to the next, so what you've allowed, the tools it has loaded and the commands it left running in the background are still there for your next message.

### Every step in view

Claude's tool calls show as they happen, and fold under one line, such as "Worked for 12m", once it answers. Each file it changed stays in view with its diff, and each subagent gets a timeline of its own. Messages you send while Claude works wait their turn, or you can steer one into the turn it's on. Escape or Ctrl+C stops Claude.

### You decide what runs

In Manual mode, Claude asks before it edits a file or runs a command. The question takes the text box's place, with the diff or the command, and you can deny it, allow it once, allow it for the rest of the session, or, where Claude Code offers it, allow it from now on. The picker beside the send button switches between Claude Code's permission modes: Manual, Accept Edits, Auto, Bypass Permissions and Don't Ask.

![Claude explains the bug it found, then asks: Do you want to make this edit to src\parse.ts? The card shows the diff, with Deny and Allow once.](docs/images/permission-prompt.png)

### Fork and roll back

Fork turns any reply into a new session that carries on from there in a git worktree of its own, so the two never change each other's files. Roll back takes the conversation back to before a message: Claude forgets that exchange and everything after it, and the files it changed go back to how they were, from Claude Code's own file checkpoints. Changes made by commands it ran stay as they are.

![The "Roll back to this point?" popup, listing the three files that will go back to how they were before the message.](docs/images/roll-back.png)

### Agent map

When Claude starts subagents, the agent map shows them all, with any subagents they start in turn: what state each one is in, how long it has worked and how many tokens it has used. Click one for its prompt, its tool calls and its transcript, or to stop it while it works.

![The agent map: the conversation on the left, with how full its context is, and the two subagents it started, each with how long it worked and how many tokens it used.](docs/images/agent-map.png)

### Skills

The Skills page gathers the skills you've found on your computer, each a folder with a SKILL.md in it, and shows what each one is for, where Claude uses it and its instructions. Add skills searches a folder, and the folders in it, for more.

![The Skills page: five skills in a list, and the details of one, write-tests, with what it's for, where Claude uses it, and its SKILL.md.](docs/images/skills.png)

### And more

- Paste or drop files into a message. Claude sees images inside the message, and gets other files to read.
- Under the text box: how full the context window is, the model and effort level, and a warning as your account nears its usage limit.
- Claude's replies are rendered as Markdown, with code highlighted, and the files and folders they name open in your system's apps.
- A Performance page measures what makes the app slow: how long your keys take to show, slow frames, React renders, the main process and CPU.

### Sessions on another computer (in progress)

A project can live on a host, another computer that runs its sessions in a Docker container, so they keep going while your laptop sleeps or goes offline. The host side is in [`host/`](host/): a Docker image with Claude Code, and a host server that keeps each Claude Code process running, records what it does, and sends you what you missed when you reconnect. In the app you can already add a host and its projects, but it doesn't connect to hosts yet, so they show as offline.

## Getting started

You need:

- [Node.js](https://nodejs.org/) 22.18 or later.
- [Claude Code](https://github.com/anthropics/claude-code), installed and signed in. The app runs the `claude` that Claude Code's installer puts in `~/.local/bin`, or else the one on your `PATH`, with your own sign-in and settings.
- [Git](https://git-scm.com/), to fork sessions.

Then:

```sh
git clone https://github.com/floqix/floqix.git
cd floqix/ui
npm install
npm start
```

`npm start` builds the app and opens it. Click **+** beside **Projects** to add a project's folder, then type a message. A session outside any project works in the folder you started the app from.

## Development

The app's commands run in `ui/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the app with its page served by Vite, so changes to the page show as you save them. |
| `npm run canary` | Runs a separate copy of the app, with sessions and settings of its own, to try changes in while your usual copy runs undisturbed. |
| `npm test` | Runs the tests, on Node's own test runner. |
| `npm run typecheck` | Checks the types. |
| `npm run build` | Checks the text styles, the colours and the types, then builds the app into `dist/`. |

The end-to-end tests in `e2e/` start the app you've built and check its first screen (`npm test` there), and GitHub runs them on Windows, macOS and Linux. `npm run coverage` there (after `npm install`) also reports how much of the app's code they run, which the e2e coverage badge above shows, from the latest merge's run on Windows.

The host server has tests of its own in `host/` (`npm install`, then `npm test`), and `npm run check` there builds its Docker image and checks it end to end. The toolbox runs these in a Linux container, the same way from any computer with Docker:

```sh
docker compose -f toolbox/compose.yaml run --rm toolbox test
```

How each part of the app works, and why, is in the `CLAUDE.md` file in its folder, which Claude Code reads as it works there. Start with [`CLAUDE.md`](CLAUDE.md) and [`ui/CLAUDE.md`](ui/CLAUDE.md).

## Repository layout

- [`ui/`](ui/): the desktop app, in Electron, React and TypeScript.
- [`host/`](host/): what runs on a host: the Docker image with Claude Code, and the host server.
- [`toolbox/`](toolbox/): a container with Node and Docker's command line, for testing, building and checking the repository the same way from any computer.
- [`docs/images/`](docs/images/): the screenshots in this README.

## Not built yet

- Connecting to hosts: the host side is ready, and the app's side comes next.
- Tabs beside each chat for terminals and files, and a board of sessions by status.
- Skills for a session: the + menu keeps the ones you pick with the session, but doesn't hand them to Claude yet.
- Installers. For now you run the app from source.

## Acknowledgements

The app's look, and some of its components, come from other open-source projects. Their notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[Apache-2.0](LICENSE)
