# Features

How much each of Floqix's features counts with someone choosing an app for Claude Code, from the top down, in the places that [SKILL.md](SKILL.md) gives them.

What a feature does in full, with each of its limits, is in the documentation, in `app/doc/pages/`, and for what that has no page for yet, in `docs/guide.md`. Where they disagree, the code is right.

## Lead

### Claude Code in a container or on an SSH host

- **What it does:** a project's sessions run on your local machine, in the app's container (Docker, on your local machine or a remote host), or directly on a Linux host over SSH. New project asks where. For a container on your local machine, the app downloads the image and starts it. For one on a remote host, or an SSH host, you run one command there. The app installs Claude Code there, and you sign Claude in on Claude's own page, in your browser. After that, the Hosts page says how each one is. While the app is connected, each checks its host server, Claude Code, the sign-in, the Claude API, the disk and the memory every five minutes, and what fails says why and what to do. Reconnect goes through the setup again where that puts it right, and Update installs a newer version from the app, or shows the command for a host that the app can't reach.
- **What it's worth:** three problems that Claude Code in a terminal leaves you with, each one a reason to switch by itself.
  1. **Work stops with the laptop.** On a remote host, a session goes on while the laptop sleeps or is offline, or while Floqix is closed, and the chat catches up. In a terminal that takes tmux. The host has a sign-in of its own, so it doesn't rely on the laptop's.
  2. **Claude can reach everything you can.** In a container, it sees only the container, and the one folder you mount in it, if you do.
  3. **Setting either up is work.** By hand, you write a Dockerfile, a dev container or an entry in your SSH config, and find out by yourself why it stopped answering.
- **What to say of it:** all three places in one app and one sidebar, with the same chat, for Claude Code itself, and both kinds of host set up, checked, repaired and updated the same way.
- **Limits to keep to:**
  - Only a remote host goes on while your laptop sleeps, never a container on the laptop itself.
  - It goes on until it needs you: a question or a permission prompt waits until you're back.
  - The app sets up one container on a machine, which all its projects there share. So never "each session in its own container".
  - The project has to be there: the app copies no local folder to the container or the host, and you type the folder's path, as it can't list the folders there.
  - A container can have one folder of the machine it runs on mounted, which all its projects can use, and Claude can change what's in it. So a container on the laptop can work on the code there, but one on a remote host can't have one of the laptop's folders.
  - There, rolling back leaves the files as they are, a message takes images but no other files, and there's no CPU and memory for each session.
  - An SSH host is Linux with systemd, and a container needs Docker. A remote machine needs a user with `sudo` and a port that the laptop can reach, too.
  - In a container, Claude has none of the laptop's folders unless you mount one, but never say that it can't see anything of the laptop's. Floqix copies your plugins, your MCP servers with their tokens, and the skills you've added into each project there, as it does on an SSH host.
  - Never call the container a sandbox, or safe: it has the network, and whatever you sign in to there. And Claude Code has a sandbox of its own, so don't say that keeping Claude in a container takes Floqix.
- **Showing it:** the Hosts page, with the local machine, a container and an SSH host, all Healthy; the tiles of Add a container or host, which say what each is for ("Keeps going while you're offline", "Claude sees only the container"); or, in motion, the setup steps ticking off. A project's row in the sidebar has the container's or host's name in a badge, so the main window can show it too. The crops in the `screenshots/` of `hosts-page`, `host-setup-steps` and `new-project-dialog`, in `app/ui/src/components/`, show each state. `docs/images/` has New project's places (`new-project.png`) and the Hosts page (`hosts.png`).

## Show

### 1. Tasks that Claude picks up, a few at a time

Two features that make one story: write down ten tasks, start them all, and three run at a time, in your order.

**Tasks**

- **What it does:** the Tasks page lists the work you've written down, each a ticket with a description and images. Press Start, and Claude picks the task up in its own session, in the task's project, and keeps its status up to date: In progress, Blocked, User input, Review or Done. From any session, you can ask Claude about your tasks, or have it create one, as with `/task`.
- **What it's worth:** the list says what's waiting for you, so you don't have to remember which session was doing what, and an idea becomes work with one click.
- **What to say of it:** it's built in and takes no account, Claude keeps the status by itself, and a task runs wherever its project does, in a container or on an SSH host too.
- **Limits to keep to:** it's a table, not a board, which a reader may think of. Nothing comes in from an issue tracker, and tasks aren't shared with a team.
- **Showing it:** the Tasks page with tasks at several statuses, one of them at User input, as in `docs/images/tasks.png`.

**A limit on how many sessions run at once**

- **What it does:** a project can have a limit on its concurrent sessions. Past it, the next session waits its turn, with an hourglass in the sidebar and its place in line in its chat, and starts by itself once another finishes or needs you. Start now runs it without waiting.
- **What it's worth:** all your sessions share one plan and one machine, and ten at once use the plan up about ten times as fast as one. With a limit, you can hand out ten pieces of work and leave. It's also the thing to say about many sessions, as running them is what's expected.
- **Limits to keep to:** it's for each project, not for the whole app, and there's none until you set one.
- **Showing it:** a session at work and the next with its hourglass, as in `sessions-waiting-their-turn.png` in the sidebar's `screenshots/`, beside the chat that says "2nd in line · max 3 concurrent sessions". `docs/images/session-waiting.png` has the two in its sidebar.

### 2. Claude asks first, with the change in front of you

- **What it does:** in Manual mode, Claude asks before it edits a file or runs a command that does more than read. The question takes the text box's place, with the command or the diff, and Open diff shows all of the change beside the chat. You deny it, or allow it once, for the session or, where Claude Code offers that, from now on. The first session starts in Manual mode, as Claude Code does.
- **What it's worth:** control is what people fear to lose with several agents at work. Claude asks in the terminal too, so the asking is no reason to switch. Seeing all of the change, and which of your sessions is asking, is.
- **Limits to keep to:** say "in Manual mode", as a new session starts in the mode you last picked. The picker has no plan mode, so never "every permission mode".
- **Showing it:** `docs/images/diff.png`, the question beside the whole diff. The question alone, in `session-waiting.png`, is the website's hero, as the user asked.

### 3. Fork any reply, and roll back any turn

- **What it does:** Fork turns any reply into a new session that carries on from there. In a Git repository, the fork gets its own worktree, on your local machine, in a container and on an SSH host. Roll back takes the conversation, and the files Claude edited, back to before a turn.
- **What it's worth:** you try a second way without losing the first, and undo a turn that went wrong.
- **What to say of it:** the fork gets its own worktree by itself, wherever the session runs. So start with the fork, and let rolling back follow.
- **Limits to keep to:** changes made by commands aren't undone, a file goes back whole, so the user's own changes to it since are lost, and in a container or on an SSH host, rolling back leaves the files as they are. Only a fork gets a worktree: a new session works in the project's folder. So never "each session in its own worktree".
- **Showing it:** `docs/images/fork.png`, a session with its fork under it in the sidebar. It says more than Roll back's dialog would.

### 4. Agent map

- **What it does:** it shows every subagent that Claude started, and those that they started in turn, with each one's state, time and tokens. Click one for its prompt, tool calls and report, or to stop it while the turn that started it is under way.
- **What it's worth:** with several subagents at work, it's where you see what's going on, and stop one without stopping the rest.
- **Limits to keep to:** say what it shows, never that it's new.
- **Showing it:** `docs/images/agent-map.png`.

## Mention

A line each, after what's above.

| Feature | What to say, and its limit |
| --- | --- |
| Each session's CPU and memory | Counts the commands that Claude runs too. Local machine only. It goes well beside the limit on concurrent sessions |
| Background commands | A list of what Claude left running, with each one's output as it prints and a button to stop it |
| What a session made | The pages, commits and pull requests, each kept with the session that made it. A page opens in the side panel, with its scripts running. Not a preview of a dev server |
| Your skills, MCP servers and plugins in a container or on an SSH host | Claude has them there too, as Floqix copies them, where you'd otherwise copy each to the host yourself. They're all on, and copied as soon as the project exists, until you turn one off on the project's page. A change gets there only once you resync it, and an MCP server that runs a program needs that program there |
| Claude knowing your other sessions | Ask it which ones wait for you. It reads another project's only once you allow it |
| Dictation | It's transcribed on your machine. English only |
| Going back to an earlier version | A comfort in an app that's in early development, and no reason to pick one |
| One Claude Code process for each session | What you've allowed, and the commands left running, are still there for your next message. It's how the app is built, so it goes in a feature, never in the hero |

## Trust

Facts that make a developer willing to try it. None is a reason to want it.

| Fact | How to say it |
| --- | --- |
| Open source, Apache-2.0 | "Open source" in the subheadline, the license's name by the download |
| Runs the Claude Code you've installed | "with your own sign-in and settings". It's so on your local machine. In a container, the app installs Claude Code |
| For Claude Code alone | "for Claude Code". It's a limit too: someone who also uses another agent will pass |
| No account, no telemetry | "No account and no telemetry", of Floqix alone. Claude Code has telemetry of its own, and sends your conversation to Anthropic, so never "nothing leaves your machine" |
| Windows, macOS and Linux | Name all three. The README says which one it's built and tested on day to day |
| In early development | In the same words everywhere (see "Early development" in the repository's `CLAUDE.md`) |

## Expected

What the reader takes for granted. Each belongs in the text once, and none gets a picture of its own, as that would show them what they have already.

| Feature | What can still be said of it |
| --- | --- |
| Sessions side by side, with each one's state | In passing, beside where they run: "follow all your sessions from one sidebar" |
| Notifications | When one needs you, not only when it's done |
| Claude's questions, answered in the chat | |
| Queue a message, or steer the turn | |
| Steps as they happen, folded after, with the diffs | Each changed file's diff stays in view once the steps fold |
| Context meter, usage limits, model and effort | |
| Skills, MCP servers and plugins on a page | A project's page has a switch for each, for all of the project's sessions. Each one's page says which projects have an older copy of it, and resyncs them |
| Slash menu, files and images in a message, Markdown replies, in-place updates | |
