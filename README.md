<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo/floqix-lockup.svg">
    <img src="docs/logo/floqix-lockup-light.svg" alt="Floqix" height="64">
  </picture>
</h1>

A desktop app for working with Claude Code.

[floqix.com](https://floqix.com)

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![e2e coverage on Windows](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage-windows.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)
[![e2e coverage on macOS](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage-macos.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)
[![e2e coverage on Linux](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Ffloqix%2Ffloqix%2Fbadges%2Fe2e-coverage-linux.json)](https://github.com/floqix/floqix/actions/workflows/e2e.yml?query=branch%3Amain)

</div>

![The Floqix window. The sidebar shows a session on its own and three in a project called pantry: one where Claude fixed a bug, its fork, and one still working. The chat shows Claude's edit to src/parse.ts as a diff, then its explanation of the fix.](docs/images/main-window.png)

Floqix runs as many Claude Code sessions as you like, side by side. It shows every step Claude takes as it works, asks you before Claude edits a file or runs a command, and lets you fork a conversation into its own Git worktree or roll it back to an earlier message.

> [!IMPORTANT]
> Floqix is in early development. If something doesn't work as it should, please [open an issue](https://github.com/floqix/floqix/issues/new?template=problem.yml).
>
> It's built and tested on Windows. On macOS and Linux, the end-to-end tests, run on GitHub Actions, start it and use it as on Windows, checking each screen they reach, but no one works with it there day to day yet.

## Features

### Sessions side by side

The sidebar lists your sessions, on their own or under a project, and shows at a glance which are working, which have answered since you last looked, which stopped on an error, which are waiting for you, and which wait their turn to run. When one finishes, needs your permission or asks you a question while the window is in the background, a system notification tells you. A session cut off before it finished, as when the app closes while Claude works on your local machine or Claude Code exits while a command still runs in the background, is marked as stopped on an error, and its chat says what happened, so you can pick it up again. After such an error, the messages you'd queued wait until you've sent your next one, rather than going on by themselves.

A project can have a limit on how many of its sessions run at the same time, under Advanced on the Settings tab of its page, which Project settings in its ⋮ menu opens. There's none until you set one. Once that many are running, the next session you send a message in waits its turn, with an hourglass in the sidebar, and starts by itself as soon as one of them finishes or needs you. Its chat says where it is in line, and Start now runs it without waiting.

Each session keeps one Claude Code process running from one message to the next, so what you've allowed, the tools it has loaded and the commands it left running in the background are still there for your next message.

In any session, you can ask Claude about the others, such as which ones are waiting for you, as it can list them all, whether they run on your local machine, in a container or on an SSH host. It can also read what was said in its own project's sessions. To read another project's, it asks you first, and what you allow holds until you revoke it in the Settings page's Project access tab.

### Every step in view

Claude's tool calls show as they happen, and fold under one line, such as "Worked for 12m", once it answers. Each file it changed stays in view with its diff, and each subagent gets a timeline of its own. A command Claude leaves running in the background, such as a dev server or a test run, stays in view too, with the last line it printed and then how it ended, and a pill under the text box opens a list of them, each with its output as it prints and a button to stop it. Messages you send while Claude works are queued, or you can steer one into the turn it's on. Escape or Ctrl+C stops Claude, then sends it the messages still waiting, all together as one.

Your last message stays in view as well. Once it has scrolled away, a line over the conversation shows it: click it to go back to it, and the line shows the message before, so you can walk back through what you asked. The arrows beside it go to the message before and the next one.

### You decide what runs

In Manual mode, Claude asks before it edits a file or runs a command. The permission prompt takes the text box's place, with the command, or a diff of what the edit would change in the file, and you can deny it, allow it once, allow it for the rest of the session, or, where Claude Code offers it, allow it from now on. Open diff shows all of a change beside the chat, with the words that change marked, and leaves it there once you've answered, until Claude asks about the next one. The picker beside the send button switches between Claude Code's permission modes: Manual, Accept Edits, Auto, Bypass Permissions and Don't Ask.

When Claude needs you to choose, such as between two layouts, it asks in the conversation, one question at a time, each with its options and, where Claude gives them, a preview of each. Pick an option, type an answer of your own, or reply in the text box instead.

![Claude explains the bug it found, then asks: Do you want to make this edit to src\parse.ts? The prompt shows how many lines it adds and deletes, and the first six lines of the diff, over Open diff, Deny and Allow once.](docs/images/permission-prompt.png)

### Fork and roll back

Fork turns any reply into a new session that carries on from there. In a Git repository, the fork gets a worktree of its own, so the two never change each other's files; anywhere else, it works in the same folder. It's the same for a session in a container or on an SSH host. Roll back takes the conversation back to before a turn: Claude forgets that turn and everything after it, and the files it changed go back to how they were, from Claude Code's own file checkpoints. Changes made by commands it ran stay as they are.

![The "Roll back to this point?" dialog, listing the three files that will go back to how they were before the turn.](docs/images/roll-back.png)

### Agent map

When Claude starts subagents, the agent map shows them all, with any subagents they start in turn: what state each one is in, how long it has worked and how many tokens it has used. Click one for its prompt, its tool calls and its transcript, or to stop it while it works.

![The agent map: the conversation on the left, with how full its context is, and the two subagents it started, each with how long it worked and how many tokens it used.](docs/images/agent-map.png)

### Skills

The Skills page lists the skills you've added from your local machine, each a folder with a SKILL.md in it, with what each is for. Click one to open its page, with its instructions drawn from their Markdown, an outline of their sections, and the skill's folder and files. Add skills searches a folder, and the folders in it, for skills to add, and lists each skill once, even when a repository keeps a copy of it for each AI tool, adding the copy made for Claude Code.

Each project has a page with a switch for each of those skills, and for each of your MCP servers and plugins. It opens once you've created the project, and later from Project settings in the project's ⋮ menu. Claude has what's on in every session of the project, whether it runs on your local machine, in a container, or on an SSH host, and doesn't have what's off. Everything is on until you turn it off, and a change takes effect with your next message in each session. The skills in the project's own `.claude/skills` have no switch, as Claude Code loads those itself.

Under the text box, the + menu's Skills installs a skill in that session alone, even one that's off in its project. Claude gets it at once, even in a session it's already working in, so its slash command works straight away. In a container or on an SSH host, where Claude can't reach the skills on your local machine, Skills opens the project's page instead.

The Skills page's MCP servers tab lists the MCP servers in your Claude Code settings and your claude.ai account, as Claude Code connects to each: how many tools each gives Claude, or that it needs you to sign in or failed to connect, which also marks the tab. Under them, folded away as the skills that come with Floqix are, are the servers that come with it, such as the one Claude reports its commits, pull requests and previews through.

A server's page removes it from Claude Code, for every session, after asking: one in your Claude Code settings is removed from them, and a claude.ai connector, which stays on your account, is blocked in your settings until you put it back. The servers that come with Floqix can't be removed.

The Plugins tab lists the plugins installed in Claude Code, saying which are enabled, disabled or failed to load, with the ones built into Claude Code folded away. A plugin's page says what it's for, why it failed to load if it did, and what it gives Claude: its skills, commands, subagents, hooks and MCP servers. From there you can disable or enable it, or uninstall it after Floqix asks, for every session Claude Code starts from then on. A plugin your organization manages can't be changed, and one built into Claude Code can't be uninstalled.

Floqix keeps copies of what's on in a project in the project's `.floqix` folder: the skills you've added on the Skills page, the plugins you've installed, and the MCP servers in your Claude Code settings. Each is copied once, when you add it or turn it on. After you change one, its row on the Skills page says how many projects are out of sync. Click it, and the Projects tab of its page lists every project, with how its copy is and when it was last synced, so you can resync one project or all that need it. A project's page says how each of its copies is, too. Claude works from the copies, so it has a change in a project once you resync it there. On your local machine, it has your personal skills, MCP servers, and plugins anyway, so a change to one of those needs no resync. An MCP server is copied with any token in its settings, so Git ignores the folder. Don't edit what's in it, as a resync overwrites it.

![A skill's page, on its Projects tab: a bar of how many projects are out of sync and how many are synced, over a table that gives each project's host, its status, and when it was last synced, with Resync on the two that are out of sync.](docs/images/skills.png)

### Tasks

Write down what you want done as tasks, tickets for Claude to work on. Tasks in the sidebar, under Projects, opens a page with every task in a table, a row to each, which you drag into the order you want, and columns you can resize, showing the statuses you pick, all but Done at first. You write tasks down there, change a task's project, status or priority in its row, or several tasks' at once, selected with a click and a Shift-click, and open a task's own page for its description and images, which you paste, drop or pick as in the chat. Under the project you pick for it, the page names the skills, MCP servers and plugins that project gives Claude: click one to see what it is, or to add a skill to the description. Type / in a description to name one of the skills Claude has in the task's project, or one that comes with Claude Code, such as `/code-review`, which then shows as a chip, with what it does, and a list under the description shows each skill the task names, warning of one the project doesn't have, with a fix for a typo. Claude reads a skill named there as your permission to use it.

Press Start on a task, or set it to To do, and Claude picks it up in a session of its own, in the task's project, and keeps its status up to date as it works: In progress, Blocked, User input when it needs you, Review or Done. Open, in the task's row, takes you to that session. Delete the session and the task keeps its status, and its row says the session was deleted.

In any session, you can ask Claude about your tasks, such as which to do next, or have it mark those that are finished as done, as it can list them all, read each one and set its status. It can also create one for you, such as for work it came across on the way, which waits at No status until you start it, and change a task's name, description, priority or project. A task that Claude created, or whose words it has changed, says in which session. It can delete tasks too, but Floqix asks you first, each time, with a list of those that would go. Typing `/task` does all of this as well: say what to do after it, such as `/task delete T-12`, or only describe the work, such as `/task fix the flaky login test`, and Claude creates a task for it.

### And more

- Type `/` in the text box to list the slash commands the session has: Claude Code's own, Floqix's `/task`, your skills and the project's, plugins' skills and MCP servers' prompts, each with what it takes after its name and what it does. Typing narrows the list, Tab puts the command picked in the box, Enter runs it, and Escape closes the list. It's the same in a session on your local machine, in a container or on an SSH host.
- Paste or drop files into a message. Claude sees images inside the message, and gets other files to read.
- Dictate a prompt instead of typing it. The microphone beside the send button turns the row under the text into a bar with the waveform of your voice, and its ✓ inserts what you said into the text box, for you to change before you send it. What you say is transcribed on your local machine, so your voice never leaves it, by a speech model of 78 MB that the app downloads once, when you first ask for it. It supports only English for now.
- A side panel beside the chat has a tab for each thing it shows, as icons beside its button. Changes, which comes once Claude first asks to change a file in the chat, shows all of the change it last asked about. Artifacts lists what Claude made in the session, as Claude reports it: the pages it made for you to look at, such as a mockup of a design, the commits it made and the pull requests it opened. Unless you ask for it another way, Claude shows you a page there rather than opening a window or a browser of its own, so with several sessions at once, each page stays with the session that made it. It keeps the pages in an `.artifacts` folder at the root of the project, out of Git, so you can still open them once the code or the branch has changed. They're listed by when Claude made each, the newest first, under a heading for each day. Each page is on a card with a live thumbnail of it, and opens in the panel, which widens for it, with Reload and Open in browser; the page runs sandboxed, its scripts working but unable to reach the app or your files, and a link you click in it opens in your browser. Each pull request is on a card, with Open on GitHub, and each commit on a line, whose menu, from its ⋮ or a right-click, opens it on GitHub once it's pushed, copies its link or copies its hash. A click on a commit opens it in the panel with its whole message, which the app reads with Git, and under its title, Open on GitHub and buttons that copy its link, its hash and its message; arrows step to the next. Performance shows how much of your local machine's CPU and memory the session uses, the commands Claude runs included, how much the rest of the system uses, and what's free. The panel opens by itself, on Artifacts, each time Claude reports a new one, or a page again once it has changed it, even after you've closed it, unless it shows a change that waits for your answer. Its button or Ctrl+Shift+B (Cmd+Shift+B on a Mac) opens and closes it. In a window too narrow for both, it opens in the chat's place, and only when you open it.
- Under the text box: how full the context window is, a warning while Claude Code warns that one of your plan's usage limits is near, which says which limit and when it resets, and the model and effort level, which you can pick for each session from the models Claude Code offers. A new session starts on the model you last picked, at your default effort level: the one Claude Code gives, or one you set at the bottom of the effort menu.
- The Settings page's Usage tab shows how much of your Claude plan is used, as Claude last reported it: each limit, such as the 5-hour and the weekly, with a bar and when it resets. Once a limit is reached, a banner over the chat says when it resets.
- Claude's replies are rendered as Markdown, with syntax highlighting, and the files and folders they name open in your system's apps.
- A Performance page measures what makes the app slow, under three tabs: Responsiveness, how long your keys take to show, long animation frames and React renders; Processes, the CPU, each of the app's processes and each claude it runs, with its child processes, and the main process; and Setup, how the app runs. A tab is marked while something on it is worth a look. A fourth tab, Events, lists every event that the app and its host servers have published on their event buses, such as that you've sent a message, or that Claude has started to work in a session or needs your permission there: its type, whether it's still on the bus, when it was received and when it was removed. It reads them as you open the tab, and again when you press Refresh, which says how many are new. A click on one shows its metadata, as JSON.
- When a new version is out, a banner over the chat says so, with what's new. Its Update button downloads the version, then Restart to update installs it in place of the one you have and opens Floqix again, or it installs when you quit. Restart asks first while Claude is working in a session on your local machine. On a Mac, Floqix 1.9.0 and earlier, which aren't signed, open the release on GitHub instead, to download it there. The Settings page's Updates tab shows it too, even after you close the banner, with Check now to look again.
- If a new version has a problem, go back to an earlier one: the Updates tab lists the versions from the last two weeks, or at least the two before the latest, each with what's new, and Go back installs the earlier version as Update does. For a version released before in-place updates came in, it opens the version's release on GitHub, to install it over the one you have. A Mac can't install 1.9.0 or earlier in place either, so there the Updates tab links to the version's release. Your sessions stay, and the banner doesn't offer the version you left again until a newer one is out.
- The Updates tab also says that Floqix is in early development, and its Report a problem opens a new issue on GitHub with the app's version and operating system filled in. An installed copy also says so in a banner over the chat, with the same link, from the first time it starts until you close it.
- The Settings page's In development tab lists the features still being built. They may not fully work yet, so each stays off until you turn it on. One of them is the Projects page, which All projects in the sidebar opens: every project in a table that you can search and sort, with its host, its folder and when it was last active.

### Sessions in a container or on an SSH host

A project can live in the app's container, a Docker container on your local machine or a remote host, so its sessions keep going while your laptop sleeps or goes offline, or while Floqix is closed. Claude has the skills, MCP servers, and plugins that are on in the project there too, from the copies that Floqix keeps in its folder. The container is in [`app/host/`](app/host/): a Docker image with a host server that installs Claude Code there, keeps each Claude Code process running, records what it does, and sends you what you missed when you reconnect. In the app, New project asks first where a project's sessions run, each place saying what Claude can reach there, and its Add a container or host asks which to add, a container or an SSH host, sets it up, then goes on to the project there. Hosts, in the sidebar, opens a page with your local machine and every container and SSH host in a table: how each is, how many sessions it has, and which version of the host server it runs. Each checks its own health, every five minutes and as soon as something goes wrong in a chat there, and says Healthy, or Unhealthy when something there keeps Claude from working, such as a full disk. It says Offline when the app can't reach it. A click on one opens a page of its own, with everything that was checked and what came of it: the connection and the host server; Claude Code, its sign-in and the Claude API; and the disk, the memory and whether new processes start and exit. What fails says why, and what to do about it. Where the app can put it right, such as when it can't reach the host or Claude is signed out there, that's Reconnect, which goes through the steps that added it again: what still works ticks itself off, and it stops at the step that needs you, such as signing Claude in again. It keeps its projects and sessions, even when you give it a new address. When a container or an SSH host is older than the latest version, the Hosts row counts it, and the page's Update brings it up to date from the app, with nothing to run on the host. That stops what Claude is doing there, so it warns you first. For one set up before hosts could update themselves, it shows the command you ran to add it, which updates it when run again there.

Setting a container up is one page of steps that tick themselves off, and starts with the host's address. Each step shows what it's doing now, and opens to every command it ran, each with a green check and how long it took, down to each stage of installing Claude Code. For `localhost`, your local machine, the app downloads the container's image and starts the container with Docker. On a remote host, you run one short command, the same on Linux, macOS and Windows and needing nothing but Docker, which starts the container with an SSH server of its own and authorizes a key that the app generated for itself, and that can do nothing there but connect. The app connects by itself once the container is running, and checks with a one-time pairing code in the command that it reached the container you set up before it trusts it. It then installs Claude Code in the container, with Anthropic's own installer, as the image comes without it, and you sign Claude in there on Claude's own page, in your browser, with no terminal. The container has a sign-in of its own, as Anthropic's terms don't let an app copy yours, and you can leave it for later: a chat there asks for it once it needs it, and sends your message again when you've signed in.

The app keeps a connection to each container, and reconnects by itself whenever it drops. A project in a container takes its folder's absolute path there, which starts as the container's home folder, `/home/claude`, and when the app reconnects, the chat catches up on what Claude did meanwhile, even after you've closed Floqix and opened it again. The pages Claude makes there for you to look at open in the side panel, or in your browser, with no copy saved on your local machine. Claude has `sudo` there, so it can install what a project needs, such as a package with apt. The container keeps its home folder, with Claude Code, `/workspace`, and Claude's sign-in and history, in Docker volumes, so none of them is lost when it's recreated from a newer image. What Claude installed with `sudo` is, and has to be installed again. Claude Code updates to its latest stable version each time the container starts.

An SSH host is a Linux host where Claude runs directly rather than in a container, as you, with the host's own tools and files, and can use all of it. It's set up as a container on a remote host is, with the same steps: you give the app its address and run one command there, which installs the same host server, with a Node.js of its own, in `~/.floqix`, and starts it with an SSH server of its own, on port 2222 unless you pick another. The app's key can do nothing there but connect, and the host's own SSH server stays as it is. The command asks for `sudo` to give you a second username there, `floqix`, which the app logs in as, so it needs neither your username nor your password, and to keep the server running while you're logged out. The app then connects by itself, checks the one-time pairing code, installs Claude Code unless you have it there, and if Claude isn't signed in, you sign it in on Claude's own page. The host needs systemd and OpenSSH's server, and Git to fork a session in a Git repository. A project there takes its folder's absolute path on the host, which New project checks is there before it adds the project. Its sessions go on while your laptop sleeps or goes offline, as a container's do.

## Getting started

You need:

- [Claude Code](https://github.com/anthropics/claude-code), installed and signed in. The app runs the `claude` that Claude Code's installer puts in `~/.local/bin`, or else the one on your `PATH`, with your own sign-in and settings.
- [Git](https://git-scm.com/), to fork a session in a Git repository, to tell when a commit is on GitHub, and to read a commit's whole message.

Then download Floqix for your system from the [latest release](https://github.com/floqix/floqix/releases/latest):

- **Windows:** the installer, `.exe`.
- **macOS:** the disk image, `.dmg`, for Apple silicon or for Intel. Drag Floqix from it to Applications before you open it, or it can't install updates.
- **Linux:** the `.deb`, for Debian and Ubuntu, or the AppImage, for any distribution, both for x86-64.

Click **+** beside **Projects** to add a project's folder. The project's page opens, where you can turn off any skills, MCP servers, and plugins that Claude shouldn't have there. Press **New session** there, then type a message. The page's Settings tab changes the project's folder: new sessions, and those you haven't used yet, start in the new one, while the others keep working in the one they had, unless it isn't there any more. A session outside any project works in the folder the app was started from.

### Run from source

You need [Node.js](https://nodejs.org/) 22.18 or later. Then:

```sh
git clone https://github.com/floqix/floqix.git
cd floqix/app/ui
npm install
npm start
```

`npm start` builds the app and opens it.

## Development

The app's commands run in `app/ui/`:

| Command | What it does |
| --- | --- |
| `npm run install-packages` | Installs the packages in `package.json`, as `npm install` does. Run it when `npm start` fails after a pull, which may have added a package. |
| `npm run dev` | Runs the app with its page served by Vite, so changes to the page show as you save them. |
| `npm run canary` | Runs a separate copy of the app, with sessions and settings of its own, to try changes in while your usual copy runs undisturbed. |
| `npm test` | Runs the tests, on Node's own test runner. |
| `npm run typecheck` | Checks the types. |
| `npm run build` | Checks the text styles, the colours and the types, then builds the app into `dist/`. |
| `npm run installers` | Builds the app and packs it into installers for the system it runs on, in `release/`. |

Started with `--mock-claude`, as in `npm start -- --mock-claude`, every session runs a mock claude that calls no model, to try the app at no cost.

The end-to-end tests in `e2e/` start the app built in `app/ui/dist/` and use it as a user would, with a mock claude that calls no model, and compare each screen they reach with a reference screenshot for each system: run `npm install` and `npm run build` in `app/ui/`, then `npm test` in `e2e/`. GitHub runs them on Windows and Linux for each pull request, and on macOS too once a day. `npm run coverage` in `e2e/`, after `npm install` there, runs them and also reports how much of the app's code they ran, which the three e2e coverage badges above show from the daily run on each system.

Those in `e2e/remote-hosts/` have the app set up containers and SSH hosts for real, on hosts made for each test, with a mock Claude server to sign in to, and make what can go wrong at each step go wrong, such as another program on the port or a firewall in the way. They change the machine they run on, so they run only on GitHub, for each pull request.

The host server has tests of its own in `app/host/` (`npm install`, then `npm test`), and `npm run check` there builds its Docker image and checks it end to end, as `npm run check:ssh-host` does setting an SSH host up. The toolbox runs these in a Linux container, the same way on any machine with Docker:

```sh
docker compose -f app/host/toolbox/compose.yaml run --rm toolbox test
```

How each part of the app works, and why, is in the `CLAUDE.md` file in its folder, which Claude Code reads as it works there. Start with [`CLAUDE.md`](CLAUDE.md) and [`app/ui/CLAUDE.md`](app/ui/CLAUDE.md).

## Repository layout

- [`app/ui/`](app/ui/): the desktop app, in Electron, React and TypeScript.
- [`app/host/`](app/host/): what runs on a host: the app's container, which is a Docker image with the host server, and what installs the same host server on an SSH host, with the toolbox, a container for testing, building and checking them the same way on any machine. Where a container and an SSH host differ, as in [`packaging/`](app/host/packaging/), each has a folder of its own, `container/` or `ssh-host/`.
- [`app/doc/`](app/doc/): where the documentation will go. It isn't written yet.
- [`e2e/`](e2e/): the end-to-end tests, which start the whole app and check it from outside.
- [`site/`](site/): the website, [floqix.com](https://floqix.com), and its [release notes](https://floqix.com/releases/), in plain HTML, CSS and JavaScript.
- [`docs/images/`](docs/images/): the screenshots in this README.
- [`docs/logo/`](docs/logo/): the logo, and the files the app, the site and GitHub show it in.

## Not built yet

- In a container or on an SSH host: restoring the files in a rollback, and attaching files other than images, as Claude there can't reach your local machine's files; picking a project's folder in a container or on an SSH host rather than typing its path, as the app can't list the folders there; and a session's CPU and memory usage there, in the side panel's Performance tab.
- Previews of a page that a server serves, such as a dev server's: for now, a page Claude shows you is one it wrote in a file.
- Dictation in a language other than English.
- Tabs beside each chat for terminals and files, and a board of sessions by status.
- The CPU and memory usage of each subagent and each command, in the side panel's Performance tab, which shows only the whole session's for now.
- Adding and signing in to MCP servers from the Skills page: for now, Claude Code's `claude mcp` and `/mcp` do those.
- Installing plugins and adding marketplaces from the Skills page, and listing the plugins of Claude in a container or on an SSH host there: for now, Claude Code's `claude plugin` and `/plugin` do those.
- Updating the copies in each project's `.floqix` folder by themselves as a skill, plugin, or MCP server changes: for now, you resync them from the Skills page or the project's page.

## Acknowledgements

The app's look, and some of its components, come from other open-source projects. Their notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License

[Apache-2.0](LICENSE)
