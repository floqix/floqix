# Features

How much each of Floqix's features counts with someone choosing an app for Claude Code, from the top down, in the places that [SKILL.md](SKILL.md) gives them. "6 of 42" is how many of the 42 apps studied on 29 December 2026 have all of it, going by their own pages, and "partly" how many more have some of it. [sources.md](sources.md) has each app's answer.

What a feature does in full is in the README. Where the two disagree, the README is right, and the code before it.

## Lead

### Claude Code in a container or on an SSH host

- **What it does:** a project's sessions run on your local machine, in the app's container (Docker, on your local machine or a remote host), or directly on a Linux host over SSH. New project asks where. For a container on your local machine, the app downloads the image and starts it. For one on a remote host, or an SSH host, you run one command there. The app installs Claude Code there, and you sign Claude in on Claude's own page, in your browser. After that, the Hosts page says how each one is. While the app is connected, each checks its host server, Claude Code, the sign-in, the Claude API, the disk and the memory every five minutes, and what fails says why and what to do. Reconnect goes through the setup again where that puts it right, and Update installs a newer version from the app, or shows the command for a host that the app can't reach.
- **What it's worth:** three problems that Claude Code in a terminal leaves you with, each one a reason to switch by itself.
  1. **Work stops with the laptop.** On a remote host, a session goes on while the laptop sleeps or is offline, or while Floqix is closed, and the chat catches up. In a terminal that takes tmux. Claude's own desktop app can leave a task running on an SSH host too, but on a sign-in that expires: past about six hours, the laptop has to be on, though some plans get up to 30 days. A host in Floqix has a sign-in of its own.
  2. **Claude can reach everything you can.** In a container, it sees only the container. People ask other apps for this: it's among the ten most wanted of Orca's open requests.
  3. **Setting either up is work.** Elsewhere you write a Dockerfile, a dev container or an entry in your SSH config, and find out by yourself why it stopped answering.
- **Who else has it:** containers that the app starts, 6 of 42 (21 partly: mostly the app's own server, in a container you start yourself). They're Agent of Empires, Happy, with an image you supply, OpenChamber, OpenHands, xum, and Zed, with your project's dev container. Hosts set up and updated by the app, 7 (26 partly): Antigravity, cmux, Emdash, Happy, Kiro, Paradev and T3 Code. Sessions over SSH that go on without the laptop, 15 (24 partly), Claude's desktop app, Orca, T3 Code and Paseo among them, so SSH alone doesn't set Floqix apart.
- **What's Floqix's own:** all three places in one app and one sidebar, with the same chat, for Claude Code itself, and both kinds of host set up, checked, repaired and updated the same way.
- **Limits to keep to:**
  - Only a remote host goes on while your laptop sleeps, never a container on the laptop itself.
  - It goes on until it needs you: a question or a permission prompt waits until you're back.
  - The app sets up one container on a machine, which all its projects there share. So never "each session in its own container", which is what Agent of Empires, OpenHands and xum do.
  - The project has to be there: the app shares no local folder with the container or the host, and you type the folder's path, as it can't list the folders there.
  - There, rolling back leaves the files as they are, a message takes images but no other files, and there's no CPU and memory for each session.
  - An SSH host is Linux with systemd, and a container needs Docker.
  - Never call the container a sandbox, or safe: it has the network, and whatever you sign in to there. And Claude Code has a sandbox of its own, as Docker has a product for running it in one, so don't say that keeping Claude in a container takes Floqix.
- **Showing it:** the Hosts page, with the local machine, a container and an SSH host, all Healthy; the tiles of Add a container or host, which say what each is for ("Keeps going while you're offline", "Claude sees only the container"); or, in motion, the setup steps ticking off. A project's row in the sidebar has the container's or host's name in a badge, so the main window can show it too. The crops in the `screenshots/` of `hosts-page`, `host-setup-steps` and `new-project-dialog`, in `app/ui/src/components/`, show each state. None is in `docs/images/` yet.

## Show

### 1. Tasks that Claude picks up, a few at a time

Two features that make one story: write down ten tasks, start them all, and three run at a time, in your order.

**Tasks**

- **What it does:** the Tasks page lists the work you've written down, each a ticket with a description and images. Press Start, and Claude picks the task up in its own session, in the task's project, and keeps its status up to date: In progress, Blocked, User input, Review or Done. From any session, you can ask Claude about your tasks, or have it create one, as with `/task`.
- **What it's worth:** the list says what's waiting for you, so you don't have to remember which session was doing what, and an idea becomes work with one click.
- **Who else has it:** 8 of 42 (25 partly): bb, as a plugin you install; codeg; Cursor and Warp, in their clouds; Factory; Nimbalyst; OpenChamber, as todos; and Paradev. Readers may know the idea from Vibe Kanban, and think of a board.
- **What's Floqix's own:** it's built in and takes no account, Claude keeps the status by itself, and a task runs wherever its project does, in a container or on an SSH host too.
- **Limits to keep to:** it's a table, not a board (13 have one). Nothing comes in from GitHub, Linear or Jira (19 do that), and tasks aren't shared with a team.
- **Showing it:** the Tasks page with tasks at several statuses, one of them at User input. `centre-panel-tasks.png`, in `app/ui/src/components/screenshots/`, shows the page.

**A limit on how many sessions run at once**

- **What it does:** a project can have a limit on its concurrent sessions. Past it, the next session waits its turn, with an hourglass in the sidebar and its place in line in its chat, and starts by itself once another finishes or needs you. Start now runs it without waiting.
- **What it's worth:** all your sessions share one plan and one machine. Claude Code's docs say that ten agents in parallel use up the plan about ten times as fast as one. With a limit, you can hand out ten pieces of work and leave. It's also the one thing to say about many sessions that most apps can't.
- **Who else has it:** 3 of 42: bb, codeg, for its to-dos, and xum (18 partly, mostly a cap on subagents or delegated work). None was found in Claude Code's terminal or its desktop app. Only bb and codeg have both this and tasks.
- **Limits to keep to:** it's for each project, not for the whole app, and there's none until you set one.
- **Showing it:** a session at work and the next with its hourglass, as in `sessions-waiting-their-turn.png` in the sidebar's `screenshots/`, beside the chat that says "2nd in line · max 3 concurrent sessions".

### 2. Claude asks first, with the change in front of you

- **What it does:** in Manual mode, Claude asks before it edits a file or runs a command. The question takes the text box's place, with the command or the diff, and Open diff shows all of the change beside the chat. You deny it, or allow it once, for the session or, where Claude Code offers that, from now on.
- **What it's worth:** control is what people fear to lose with several agents at work. Claude asks in the terminal too, so the asking is no reason to switch. Seeing all of the change, and which of your sessions is asking, is.
- **Who else has it:** 27 of 42 answer permission prompts in their own interface (12 partly). But six well-known ones start with permissions off or at full access: Conductor, opcode, Orca, Paradev, Sculptor and T3 Code. Floqix's first session starts in Manual mode, as Claude Code does.
- **Limits to keep to:** say "in Manual mode", as a new session starts in the mode you last picked. The picker has no plan mode, which 26 have, so never "every permission mode".
- **Showing it:** `docs/images/permission-prompt.png`. It's the website's hero too, as the user asked.

### 3. Fork any reply, and roll back any turn

- **What it does:** Fork turns any reply into a new session that carries on from there. In a Git repository, the fork gets its own worktree, on your local machine, in a container and on an SSH host. Roll back takes the conversation, and the files Claude edited, back to before a turn.
- **What it's worth:** you try a second way without losing the first, and undo a turn that went wrong.
- **Who else has it:** a fork from a message, 18 of 42 (17 partly). About ten apps can give the fork a worktree, as an option in most. Antigravity, Codex and GitHub's Copilot app do so on the local machine alone, and Orca's and T3 Code's forks share the folder. Rolling back both the conversation and the files, 14 (15 partly), Claude Code's terminal and desktop app, Orca, T3 Code and Paseo among them.
- **What's Floqix's own:** the fork gets its own worktree by itself, wherever the session runs. So start with the fork, and let rolling back follow.
- **Limits to keep to:** changes made by commands aren't undone, and in a container or on an SSH host, rolling back leaves the files as they are. Only a fork gets a worktree: a new session works in the project's folder, where 28 of 42 can give each new one a worktree. So never "each session in its own worktree".
- **Showing it:** a session and its fork in the sidebar, each with its own change, says more than `docs/images/roll-back.png`, which is a dialog.

### 4. Agent map

- **What it does:** it shows every subagent that Claude started, and those that they started in turn, with each one's state, time and tokens. Click one for its prompt, tool calls and transcript, or to stop it.
- **What it's worth:** with several subagents at work, it's where you see what's going on, and stop one without stopping the rest.
- **Who else has it:** one view of all the subagents, 12 of 42 (29 partly), mostly as a list. Claude Code's VS Code extension has an agent map by that very name, which the app's is drawn after, as the user asked (see `app/ui/src/components/claude-input/components/agent-map/CLAUDE.md`).
- **So:** it's worth its picture, as few screens in this field look like it, but say what it shows, never that it's new.
- **Showing it:** `docs/images/agent-map.png`.

## Mention

A line each, after what's above.

| Feature | Of 42 | What to say, and its limit |
| --- | --- | --- |
| Each session's CPU and memory | 6 (8 partly): Orca, cmux, Kiro, MonoCode, Orchestrator, Paradev | Counts the commands that Claude runs too. Local machine only. It goes well beside the limit on concurrent sessions |
| Background commands | 14 (18 partly) | A list of what Claude left running, with each one's output as it prints and a button to stop it |
| What a session made | 19 (22 partly) | The pages, commits and pull requests, each kept with the session that made it. A page opens in the side panel, with its scripts running. Not a preview of a dev server, which 25 have as a browser or a preview |
| Claude knowing your other sessions | 29 (11 partly) | Ask it which ones wait for you. It reads another project's only once you allow it, which few of the others ask |
| Dictation | 32 (1 partly), about 15 of them on the device | It's transcribed on your machine, where Claude Code's own sends the audio to Anthropic. English only |
| Going back to an earlier version | 2 (8 partly): cmux's next version and Maestro | Rare, but small: a comfort in an app that's in early development, and no reason to pick one |
| One Claude Code process for each session | Not counted | What you've allowed, and the commands left running, are still there for your next message. It's how the app is built, so it goes in a feature, never in the hero |

## Trust

Facts that make a developer willing to try it. None sets Floqix apart from all the others, but against Claude's own desktop app, the first two do.

| Fact | How it compares | How to say it |
| --- | --- | --- |
| Open source, Apache-2.0 | 30 of 42 are open source. Claude Code and its desktop app, Conductor, Cursor and the Codex app aren't | "Open source" in the subheadline, the license's name by the download |
| Runs the Claude Code you've installed | 22 of 42 (12 partly). Claude's desktop app runs a copy of its own, and Conductor and Nimbalyst a bundled one unless you change that | "with your own sign-in and settings". It's so on your local machine. In a container, the app installs Claude Code |
| For Claude Code alone | 3 of 42: Claude Code's terminal, its desktop app and opcode, whose last release was in August 2025 | "for Claude Code". It's a limit too: someone who also uses Codex will pass |
| No account, no telemetry | Paseo and codeg say both. Telemetry is on by default in Orca, T3 Code, Happy, herdr, Emdash, Nimbalyst and bb | "No account and no telemetry", of Floqix alone. Claude Code has telemetry of its own, and sends your conversation to Anthropic, so never "nothing leaves your machine" |
| Windows, macOS and Linux | Conductor, cmux and HumanLayer are for macOS alone, and Paradev has no Windows version | Name all three. The README says which one it's built and tested on day to day |
| In early development | | In the same words everywhere (see "Early development" in the repository's `CLAUDE.md`) |

## Expected

What the reader takes for granted. Each belongs in the text once, and a picture of any of these alone shows them what they have already. Where one has a picture, as the Skills page has in the README, it goes small and far down.

| Feature | Of 42 | What can still be said of it |
| --- | --- | --- |
| Sessions side by side, with each one's state | 41 (1 partly) | In the subheadline, in passing: "as many Claude Code sessions as you like" |
| Notifications | 39 (1 partly) | When one needs you, not only when it's done |
| Claude's questions, answered in the chat | 34 (5 partly) | |
| Queue a message, or steer the turn | 31 (10 partly) | |
| Steps as they happen, folded after, with the diffs | 29 (12 partly) | Each changed file's diff stays in view once the steps fold |
| Context meter, usage limits, model and effort | 24 (17 partly) | |
| Skills, MCP servers and plugins on a page | 23 (19 partly) | Each one's page says which projects have an older copy of it, in containers and on SSH hosts too, and resyncs them. Claude doesn't load those copies yet, so it's no reason to pick Floqix |
| Slash menu, files and images in a message, Markdown replies, in-place updates | Not counted: nearly any chat app for agents has them | |
