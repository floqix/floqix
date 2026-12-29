# The other apps

Who else does what Floqix does: what they lead with, what they have, and where Floqix stands beside each, going by their own pages on 29 December 2026. This changes every month, so check an app's own page on the day before you rely on a line here. [sources.md](sources.md) has the links, and every app's answer on every feature.

"6 of 42" counts the apps that have all of a feature, and "partly" those that have some of it. "Not found" means that their pages don't mention it, which isn't no.

## What they lead with

Their headlines fall into five groups, so a line from any of these doesn't tell Floqix apart:

| The line | Who says it |
| --- | --- |
| **Many agents at once,** by far the most used | Paradev, "Run an Army of Coding Agents". Orca, "Ship 100x with the agent IDE". Conductor, "Run a team of coding agents in the cloud". Agent of Empires, "Run your AI coding agents in parallel, and manage them from one place". Paseo, "Run many coding agents at once, on any machine". Orchestrator, "Run a fleet of coding agents on any machine or in the cloud". Emdash Classic, "the open-source desktop app for running coding agents in parallel". Sculptor, "the missing UI for parallel coding agents". Maestro, "Run AI coding agents autonomously for weeks" |
| **One place for any agent** | T3 Code, "The best way to manage your agents". Nimbalyst, "Manage your coding agents". Devin Desktop, "Manage any agent, locally or in the cloud, from one command center". codeg, "Run every AI coding agent in one place". Zeron, "Every agent you run, in one window". MonoCode, "A GUI for your coding agents". OpenChamber, "The home for coding agents" |
| **From your phone, or anywhere** | cc-haha, "Claude Code on your desktop. And in your pocket." CloudCLI, "Work with your AI agents from anywhere". Happy, herdr, cmux |
| **Goes on without your laptop, in the vendor's cloud** | Codex, Conductor, Amp, Kiro, Warp, Factory, and Emdash 2.0, "let agents keep working after you close your laptop" |
| **Shape it by asking** | bb, "The IDE that builds itself". herdr, "No two Herdrs look alike". Zeron, "The agent workspace that can become anything" |

- **Nobody leads with** a container the app sets up (Agent of Empires shows Docker third), a limit on what runs, the health of the machine, or being for Claude Code alone.
- **Paseo and Orchestrator say "on any machine",** so "Claude Code on any machine" would sound like them. Name the places instead.
- **The first picture** is nearly always the same scene: sessions in a sidebar, a chat with folded steps, a diff on the right.
- **T3 Code doesn't lead with parallel sessions,** though it runs them, and Conductor moved on from them to teams and the cloud. The largest apps treat it as a given.

## The apps a Claude Code user picks from

"Asks first" says whether it asks before the agent acts as you start using it, with no setting changed.

| App | Your installed Claude Code | Asks first | Containers it starts | SSH, without the laptop | License | Telemetry | Runs on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Floqix** | Yes | Yes | Yes, one on each machine | Yes | Apache-2.0 | None | Windows, macOS, Linux |
| Claude Code, in a terminal | It's that itself | Yes | No, you build your own | In tmux, or as a background session there | Closed | On by default | Windows, macOS, Linux |
| Claude Code's desktop app | A copy of its own | Yes | No, you reach your own through your SSH config | Yes, until its sign-in there expires | Closed | On by default | Windows, macOS, Linux in beta |
| Orca | Yes | No | Recipes you write, experimental | Yes | MIT | On by default | All three, a phone companion |
| T3 Code | Yes | No | Not found | Yes | MIT | On by default | All three, phones |
| Paseo | Yes | Not found | No, its server runs in one you start | Yes, with its server there | Apache-2.0 | None | All three, phones |
| Conductor | Its own copy, unless you set yours | No | Not found | No, but it has a cloud | Closed | Not checked | macOS, iPhone |
| Paradev | Yes | No | Not found | Yes, on the paid plan | MIT | Not stated | macOS, Linux experimental, phones |
| Happy | No, by default its own agent | No, an automatic reviewer decides, in a sandbox | With an image you supply | Yes | MIT | On by default | All three, phones |
| Agent of Empires | Yes, or its own copy | Yes | Yes, for each session | With its server there | MIT | Off by default | macOS, Linux: a terminal and the web |
| cmux | Yes | In its terminals, as Claude Code does. No, in its next version's chats | Not found | Yes | GPL | Not checked | macOS |
| Nimbalyst | Its own copy, unless you set yours | No, an automatic reviewer decides what to ask | Not found | In alpha | MIT | On by default | All three, phones |
| Emdash Classic | Yes | Yes, in its chats | Not found | Its terminals, in tmux | Apache-2.0 | On by default | All three |
| bb | Yes | Not found | Not found | With its server there | MIT | On by default | macOS, the others in alpha |
| codeg | A copy of its own, with your sign-in | Not found | No, its server runs in one you start | With its server there | Apache-2.0 | None | All three, phones |
| CloudCLI | Yes | Yes | Experimental | With its server there | AGPL-3.0 | None found | A web app you host |
| opcode | Yes | No, never | Not found | Not found | AGPL-3.0 | Its pages disagree | All three |

## Floqix beside each

What to say when someone asks. Each has something Floqix hasn't, and saying so is what makes the rest believed.

- **Claude Code in a terminal,** which is what the reader has. It runs many sessions too: `claude agents` is "one screen for all your background sessions: what's running, what needs your input, and what's done". It rolls back and forks, and its VS Code extension has an agent map. Floqix adds a chat where every changed file's diff stays in view, a fork from any reply, a limit on concurrent sessions, tasks, and containers and SSH hosts set up for you. It has plan mode, cloud sessions, schedules and the phone app, which Floqix hasn't.
- **Claude Code's own desktop app,** the one most readers will compare with: free, from Anthropic, on all three systems, with sessions side by side, diffs, rolling back, SSH hosts, and Claude Code itself.
  - For Floqix: it's open source, runs the Claude Code you've installed, sets up containers, gives a host its own sign-in and checks its health, so long work doesn't hang on the laptop, limits how many sessions run, keeps tasks that Claude picks up, draws the subagents with their time and tokens, shows each session's CPU and memory, transcribes dictation on your machine, and sends no telemetry of its own.
  - For Claude's: a terminal, an editor, a browser and dev server previews, pull requests with their CI, cloud sessions, a phone app, schedules, plan mode, and connectors set up in a dialog.
- **Orca,** 221,000 stars, the largest of those that run Claude Code. Nearly everything in Floqix is there in some form, for 27 agents, with a terminal, a browser, issues, pull requests and a phone app. For Floqix: it asks first, sets up containers, gives forks their own worktree, and has no telemetry. It's for Claude Code alone, so there's less to learn.
- **T3 Code,** 116,000 stars. A chat for many agents, with a phone app that it leads with, and health warnings for its hosts. For Floqix: it asks first, sets up containers, gives forks their own worktree, limits concurrent sessions, and has no telemetry.
- **Paseo,** 29,000 stars, is the nearest in values: open source, no account, no telemetry, the Claude Code you've installed, and work that goes on on another machine. It has phone apps and many agents. For Floqix: it sets the host up rather than expecting a server there, starts containers, and has tasks, the limit on concurrent sessions, and each session's CPU and memory.
- **Conductor,** from Meta. The most complete for a team: issues, review, pull requests, a cloud. For Floqix: open source, Windows and Linux, asks first, your own hosts and containers, and rolling back, which Conductor took out in December 2026.
- **Paradev,** formerly Superset, 18,000 stars. Its chat runs the Claude Code you've installed, with tasks, a browser and pull requests. For Floqix: Windows, asks first, containers, and SSH hosts at no cost.
- **Happy,** 25,000 stars, best known as Claude Code on a phone. Servers that go on without the laptop, set up and updated by the app. For Floqix: Claude Code itself rather than an agent of Happy's own, a permission prompt with the diff, forks from any reply, and rolling back.
- **Agent of Empires,** the nearest for containers: a switch on each session starts one, with its own image. For Floqix: a desktop app rather than a terminal and a web page, Windows, rolling back, tasks and the limit on concurrent sessions. It can give each session its own container, and Floqix can't.
- **bb and codeg,** the nearest for tasks with a limit on what runs. bb has both as plugins, and codeg's limit is for its to-dos alone. Both have schedules and a phone app. For Floqix: SSH hosts and containers that the app sets up, and rolling back files.
- **Terminals: cmux, herdr, Warp.** They run Claude Code as it is, in a terminal, for people who like it there. Floqix is for those who'd rather have a chat.
- **Apps around an agent of their own: Codex, Cursor (now Grok Build), GitHub's Copilot app, Antigravity, Amp, Factory, Kiro, Kilo Code, OpenCode, xum.** Claude is only a model there, or one agent of many, so someone settled on Claude Code isn't choosing between those and Floqix.

## What they have that Floqix hasn't

By how many of the 42 have it. How much it matters is a judgment, for someone who already runs Claude Code.

| Missing | Of 42 | How much it matters |
| --- | --- | --- |
| A terminal in the app | 40 | A lot: it's the first thing someone from a terminal looks for. Planned |
| A session that starts and steers others | 37 (3 partly) | Some. Claude can create a task from any session, but only you start it |
| A phone app, or web access from a phone | 34 (7 partly) | A lot, to answer a prompt away from the desk |
| Schedules or triggers | 32 (5 partly) | Some |
| Several accounts, or other providers | 29 (12 partly) | A lot, to those who have two: switching accounts in Claude's desktop app is the most wanted open request for Claude Code |
| Agents other than Claude Code | 28 (3 partly) | It decides for whoever uses two, and not at all for the rest |
| A worktree for each new session | 28 (12 partly) | It divides people: two of the most wanted worktree requests for Claude Code ask for a way to turn that off |
| A file tree, with an editor | 26 (15 partly) | Some, as their own editor does it. Planned, as tabs for files |
| Plan mode | 26 (13 partly) | A lot: Claude Code has it in the terminal |
| A browser, or a preview of a dev server | 25 (12 partly) | Some, more for web work. Previews of a dev server are planned |
| Comments on a diff's lines | 24 (4 partly) | Some |
| Commits, pull requests and CI from the app | 24 (15 partly) | Little: Claude does it when asked, and the side panel lists them |
| Issues from GitHub, Linear or Jira | 19 (12 partly) | Some, more in a team |
| Machines in the vendor's cloud | 19 (4 partly) | Little: your own host is Floqix's answer |
| Working as a team | 18 (14 partly) | Little to one developer |
| Sessions from the terminal, resumed or searched | 18 (21 partly) | A lot on the first day, as their history stays behind |
| What a session cost | 16 (20 partly) | Little on a plan, more with an API key |
| A board | 13 (12 partly) | Little. Planned |
| One prompt to several models | 7 (12 partly) | Little |

## Gone or changed in 2026

Names that a reader may still know, or that an old list still has.

- **Sold or merged:** Conductor to Meta (November). Cursor to SpaceX, and now called Grok Build (August). The Codex app into ChatGPT's desktop app (July). HumanLayer's team joined Factory, and its hosted service closed on 4 December.
- **Renamed:** Superset is Paradev, Windsurf is Devin Desktop (June), Mux is xum (August), and Crystal gave way to Nimbalyst (February). Emdash's desktop app is Emdash Classic since November, as a cloud product takes the name.
- **Wound down:** the company behind Vibe Kanban closed in April, and volunteers keep it going. AionUi has published no installers on GitHub since August, and its own build asks you to sign in. opcode's last release was in August 2025.
