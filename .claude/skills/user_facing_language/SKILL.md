---
name: user_facing_language
description: How to write anything that people who use Floqix read, and the technical term for each thing. Use it whenever you write or change such text, even one label: in the app (a button, tooltip, aria-label, dialog, error, notification or empty state), on the website, in the documentation, on GitHub (the README, a pull request's title and description, a release) or in the release notes. writing.md gives the voice and the rules for each place. The glossary gives the word to use, and the wrong words to avoid, for tasks, hosts, SSH, containers, Claude Code's sessions, files, Git, interface parts, dictation, performance and tests. The terms hold for CLAUDE.md, comments, commits and names in the code too. Use it as you plan a feature, when you review a change, and whenever the user says a word is wrong. Never call a task's ID a key, or a host a computer.
---

# User-facing language

What someone who uses Floqix reads: what the app shows and tells a screen reader, the website, the documentation, the README and the rest of what's on GitHub, and the release notes. This skill has two parts:

- **How to write it**, in [writing.md](writing.md): who reads it, the voice, and the rules for the app, the website, the documentation, GitHub and the release notes. Read it before you write or change any of these.
- **What to call each thing**, below: the established term for each thing, and how to find one for something new. The terms hold for the notes and the code too.

## Terminology

As the user asked, everything in this project goes by its established technical term: the word that documentation and the people who work with that kind of thing already use. That holds for what the app shows and tells a screen reader, its errors and notifications, the README, the website, the notes in each `CLAUDE.md`, comments, commit messages, pull requests, and the names in the code.

The user asked for this after finding a task's ID labelled "Key" and a host called a "computer". Most of the wrong words came from reaching for a plainer one. The people who use this app know ssh, Docker and an issue tracker, so a plainer word for one of those things doesn't help them: it reads as some other thing, and searching for it finds nothing.

### The rule

- **Plain sentences, exact terms.** Write in plain sentences, as the notes here are, but call each thing in them by its name: "adds the app's public key to the container's `authorized_keys`", not "lets the app's key in".
- **One term for each thing**, the same in the label, its tooltip, the message, the README, the notes and the class. A second word for it reads as a second thing.
- **One thing for each term.** Some words mean several things here, so say which (see "Words with more than one meaning").
- **Explain a term beside it, rather than in place of it**, where it may be new to the reader, and only once: "the host, the machine the container runs on".

To test a word, ask whether someone who uses ssh, Docker or an issue tracker every day would say it for this thing, and whether searching the documentation for it finds this thing. A phrase that says what a thing does, such as "the line to run there" or "the number of the task", is often a sign that the thing has a name and this isn't it.

### Finding the term

1. **Look in the glossary** below.
2. **Keep a word the user picked**, even where others say another (see "Words the user picked"). The notes record these as "As the user asked, …". If you think one is wrong, say so once and leave it.
3. **Otherwise look it up**, rather than go from memory, as a word that only sounds right is how the wrong ones got in:
   - What belongs to a technology the app is built on takes the word in its own documentation: [Docker's](https://docs.docker.com) for containers, [OpenSSH's manual](https://man.openbsd.org/ssh) for SSH, [Git's glossary](https://git-scm.com/docs/gitglossary), [WAI-ARIA's patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) for interface parts, [MDN](https://developer.mozilla.org) for the web, [Electron's](https://www.electronjs.org/docs/latest/) and [web.dev's](https://web.dev) for how the app runs, and [Semantic Versioning](https://semver.org) for versions.
   - What Claude Code does takes the word in [Claude Code's glossary](https://code.claude.com/docs/en/glossary), as the app runs Claude Code and people move between the two.
   - Anything else takes the word in general use for it, the one that people who work with such things know and that a search finds. Where two are as common, take the one that's clearest in this app.
4. **Add it to the glossary** in the same change, with the words it replaces, so the next session doesn't look it up again.

A thing that only this app has, such as the agent map or the host server, has no established term. Name it from the terms of what it's made of, as "Choosing names" in the `coding-style` skill says.

### Glossary

Say the first word, not the second. The third says what it is, where that isn't plain.

#### Tasks

| Say | Not | What it is |
| --- | --- | --- |
| ID | key, number | What tells a task from the others, such as T-12. In code, `displayId` for T-12 and `id` for its 12. |
| name | title | The task's one line in the list. |
| description | | What Claude is to do. |
| draft | | What you've written of a new task you haven't created yet. |
| status: No status, To do, In progress, Blocked, User input, Review, Done | state, stage | Where the task stands. |
| start | launch, run, kick off | What has Claude work on a task: Start, which sets it to To do, or Create and start, which creates it there. |
| priority: Urgent, High, Medium, Low, No priority | importance | How much the task matters. |
| group by, sort, filter, search | | What a view does with its tasks. |

The usual words for what a task doesn't have yet: assignee, label, due date, estimate, subtask, parent, backlog, and a board, with a column for each status, beside the list.

#### Hosts, SSH and containers

Docker's words for containers, and OpenSSH's for SSH.

| Say | Not | What it is |
| --- | --- | --- |
| host | computer, the other computer | A machine that sessions run on: the one a container runs on, which Docker calls the Docker host, or an SSH host. |
| SSH host | Linux computer | A host the app reaches over SSH, where Claude runs without a container. |
| local machine | this computer, your computer, the app's computer | The machine Floqix runs on: "Local machine" as a label, "your local machine" in a sentence. |
| remote host | another computer | A host, as the choice beside the local machine. |
| machine | computer | Any machine at all: "differs from one machine to the next". |
| device | computer | Whatever someone is signed in to their account on, a phone too. |
| container, image, layer, tag, volume, bind mount, build context, build cache | | Docker's own words, for Docker's own things. |
| build, rebuild an image | make it, make it again | What `docker build` does with a Dockerfile. |
| download an image, create a container | download, unpack or make a container | Docker downloads an image, which its command calls pulling it, extracts the image's layers, and creates a container from it. |
| recreate a container | make it again, make it anew | Replace it with a new one from the image. |
| environment variable | setting | What `docker run -e` gives a container, such as a token. |
| Docker CLI, Docker daemon | Docker's command line, Docker | The `docker` command, and the service it hands the work to. Say Docker alone for the two together: "Docker isn't running". |
| publish a port | | Make a container's port reachable on its host, as `docker run -p` does. |
| host server | | The app's own program on a host, which runs claude there. The app runs it on the local machine too: "the host server on the local machine". |
| client | connection | What the app asks a host server for things through, one for each host, with a method for each thing it can ask: `HostClient` in code. The connection is what it's asked over, which drops and is made again. |
| packaging | | What gets the host server onto a host and starts it there, in `app/host/packaging/`: the container's Dockerfile, and an SSH host's installer, `floqix` command and systemd service. |
| hostname | name | What a host is reached by, when not by its IP address. An address field takes "a hostname or IP address". |
| couldn't resolve the hostname | there's no computer called | What went wrong when a hostname has no address. |
| username, user | login, account | Who the app logs in as on a host: "Username" as a label, "the user `claude`" in a sentence. |
| command | snippet, line | What someone copies and runs in a terminal. |
| operating system | the computer's system | Windows, macOS or Linux. "System" will do once that's clear. |
| public key, private key, key pair | | What the app authenticates to a host with. `ssh-keygen` generates it, rather than makes it. |
| host key, fingerprint | the server's key, the container's key | What an SSH server proves itself with on every connection, checked against the one saved the first time, and the hash of it that a person compares. |
| authorize a key | let a key in | Add a public key to `authorized_keys`. |
| pairing code | one-time code | The code in the app's command, which the host proves once that it was given, so the app knows it reached the right one. |
| log in, authenticate | sign in | What a user does over SSH. People sign in to Claude and GitHub. |
| expire | lapse, run out | What a pairing code, a token or a sign-in does. |
| allow inbound connections, inbound rule | let the port in | What a firewall does: "allow inbound connections on port 2222". |
| listen on a port, accept or refuse a connection | take connections, turn down | What a server does. |
| connect, disconnect, reconnect; offline | | The state of the app's connection to a host. |
| health check; healthy, unhealthy | working, broken, ok, not well | What a host runs to tell whether a session would work on it, and what it's found to be. A check passes or fails. |

#### Claude Code

Claude Code's own words, as the app runs it.

| Say | Not | What it is |
| --- | --- | --- |
| session | tab, chat | A conversation with Claude, with a folder and a context of its own, that the sidebar lists. The button that makes one says "New session", and it's named Session 3 until your first message names it. |
| chat | | The panel that shows the session's conversation, never the session itself: Claude works in a session. |
| turn | exchange | From your message until Claude finishes responding. |
| Claude | the agent | Who works in a session. |
| subagent, main agent | | An agent that Claude starts, with a context window of its own, and the session's own, only where the two have to be told apart. |
| background command | | A shell command that Claude leaves running. |
| tool call | | One use of a tool. |
| todos | plan, task list | What Claude writes down for itself to do as it works. A task is one on the Tasks page. |
| permission mode, permission prompt, allow, deny | permission card | How Claude asks before it acts. What claude sends the app to ask with is a permission request. |
| project access; request access, revoke | share, take back | What lets the sessions in one project read those in another. Claude requests it, you allow it, and it holds until you revoke it. |
| context window, compaction | memory, room | What Claude can keep in mind, and what happens as it fills up: "The context window is almost full". |
| effort level | | How much Claude reasons. |
| fork | copy, duplicate | A new session from a point in another. A branch is Git's. |
| checkpoint | | The copy of the files that a rollback restores. |
| restore | put back | What a rollback does with the files: "Claude couldn't restore the files". On the Skills page, Put back is what undoes removing an MCP server. |
| queue, steer, stop | | What you do with a message while Claude works, and how you end the turn. |
| session state: running, requires action, idle, exited | status | What goes on in a session, as the host server publishes it on its event bus, and the app on its own, which has no exited. The first three are claude's own names. |
| concurrent sessions | parallel sessions, sessions at once | Sessions that run at the same time. |
| concurrency limit; Unlimited | cap, quota, session limit | How many of a project's sessions may run at the same time, "Max 3 concurrent sessions", and what it says while there's no limit. |
| wait its turn; next in line, 2nd in line | queued, pending, blocked | What a session does while as many of its project's run as may, and where it is then. The queue is a session's messages. |
| session reader; active; concurrency manager, in the code and the notes | consumer, listener; running, enabled; scheduler | What reads the messages and answers you send a session from the app's event bus, whether it may, and what sets which sessions are active: `SessionReader`, `isActive()` and `ConcurrencyManager`. The app shows only that a session waits its turn. |
| usage limit, usage credits | quota, extra usage | What a Claude plan allows, and what pays past it. |
| skill, plugin, MCP server, connector | | A connector is an MCP server added to a claude.ai account. |
| customizations, in code alone | capabilities, extensions, tools | The skills, MCP servers and plugins that a task's project gives Claude, or that you've added for all your projects, taken together. What the app shows names the three. |
| copy, yours | version, original | A skill, an MCP server or a plugin as a project's `.floqix` folder has it, and the one on your local machine that it was copied from. |
| synced, out of sync | up to date, outdated, stale | Whether a copy is the same as yours. One that was changed in its project is out of sync too. |
| resync; last synced | update, refresh, push | Copy yours again, over the copy that's there, and when a copy was last written. |
| on, off; turn on, turn off | enabled, disabled, installed, picked, added to the project | Whether Claude has a skill, an MCP server or a plugin of yours in a project's sessions, which a switch on the project's page sets. A plugin that's disabled in Claude Code is on in no project. |
| connected, connecting, needs sign-in, failed, disabled | on, waiting, broken, off | An MCP server's states. In a sentence, it failed to connect. |
| user, project, local and managed scope | | Where an MCP server or a setting comes from: your own settings, a project's, your own for one project, or your organization's. |
| in-process MCP server | | One that runs inside the app rather than in a process of its own. |
| project skill, personal skill, system skill | repo skill, workspace skill, global skill, built-in skill | Where a skill is: in a project's own `.claude/skills`, in your `~/.claude/skills`, or one the app comes with. Claude Code's own words for the first two. |
| enabled, disabled; enable, disable, uninstall; built-in plugin; marketplace | on, off, turn on, remove, delete, system plugin, store | A plugin's states, what you do with one, one that comes with Claude Code itself, and where plugins are installed from. |
| description, supporting files | what it's for, other files | What a skill's `SKILL.md` says it's for, and the files beside it in its folder. |

#### Files, the web and Git

| Say | Not | What it is |
| --- | --- | --- |
| folder | directory | What the app shows. A directory only in "working directory". |
| absolute path, relative path | whole path, full path | A path from the root, and one from another folder. |
| image, thumbnail | picture | What you paste or attach, and a small view of one, or of a page. |
| corrupted, intact | damaged, whole | A file whose contents no longer match its checksum, and one whose contents do. |
| URL, absolute URL | web address, full address | What a link opens, and one with its scheme and hostname. The link is what you click. |
| docs | wiki, manual, help | Floqix's documentation, at floqix.com/docs/, in what people read: "Floqix docs", "the docs say". In the notes, it's the documentation. |
| how-to guide | tutorial, walkthrough | A page of the docs that goes through one thing someone wants done, from what it needs to how to undo it. |
| OAuth callback, redirect URI, state, authorization code | return address, one-time code | Where a sign-in page redirects the browser once you've signed in, its URL, the value that shows the browser comes from that page, and the code it brings, or shows you to paste. |
| Git, `git` | | The tool, in what people read: "Forking needs a Git repository". The command is `git`, so the notes and comments, where the app asks it things, say git. |
| commit hash, abbreviated hash | commit number, a hash cut short | What names a commit, in full or as `git log --oneline` prints it. |
| remote-tracking branch | git's copy of a remote's branch | A branch such as `origin/main`. Once one contains a commit, the commit is pushed. |
| repository, branch, worktree, remote, pull request | | Git's and GitHub's own words. |
| version, release, release notes; released on | came out on | A release publishes a version, with notes that say what's new. |
| latest release | newest release | The one GitHub marks Latest, which leaves out drafts and pre-releases. |
| major, minor, patch; increment, reset | first, middle, last number; add one to | The three parts of a version, such as 1.4.2. Incrementing the minor version resets the patch to 0. |
| runner, job, run | GitHub's machine, a Mac | A runner is the machine that runs a job of GitHub Actions, such as a macOS runner. |
| run ID, run attempt, re-run, cancel | run number, try, start again, stop | What tells a run from the others, each time it's run, running it again, and ending it early. |

#### Interface parts

WAI-ARIA's words for the parts of an interface, and the names our components have.

| Say | Not | What it is |
| --- | --- | --- |
| dialog, confirmation dialog | popup | A window over the app's own, such as New project. To WAI-ARIA, a popup is anything that opens over the page, a menu or a tooltip too. |
| menu, tooltip | popup | A list of actions or choices that opens from a button, and the words that show on hover. |
| banner | strip, bar | A message across the top of a panel or over the text box. |
| indicator, badge | mark, sign | An icon or a dot that shows a state, or a diff's + and −, and a small label or count. An icon that shows a kind, such as a folder's, is an icon. |
| hit target | strip, target | The part of an element that takes the pointer, often larger than what it draws. A target alone could be what a link opens. |
| position | place | Where an item is in a list: "in position 2 of 5". |
| truncated | cut short | Text that doesn't fit and ends in an ellipsis, where other text wraps, and a diff or an output shown only up to a limit. |
| default width | starting width | How wide a panel is until you resize it. |
| sidebar, side panel, tab, title bar | | A tab is one of a row that switches what a panel shows. |
| resize handle | splitter, sash, grip | What you drag to resize a panel or a table's column. It lies on the edge, and it's the edge that moves. |
| drag handle | grip | What you drag an item by to another position in its list. |
| column header | column heading, title | The cell at the top of a table's column, with its name, which sorts by it. |
| switch, checkbox, radio button, text field | | |
| split button | | A button in two parts, one that acts at once and an arrow that opens a menu, such as Start in a task's row. |
| placeholder | hint | The text an empty field shows. |
| disabled | greyed out | Said of a control that can't be used for now. |
| accessible name | name for screen readers | What a screen reader calls a control. |
| thumb | knob | The part of a switch, a slider or a scrollbar that moves. |
| typeahead | type-to-find | Letters that move to the item they start, in a menu or a list. |
| decorative | only a picture | An icon or a bar that adds nothing to the text beside it, so screen readers skip it. |
| indeterminate | partly checked | A checkbox that stands for several, of which only some are checked. |
| infinite animation, iteration | one that goes round, lap | An animation that repeats until it's stopped, such as a spinner, and each time it runs. |
| syntax highlighting | coloured code | What a code block has. |
| unread, read | unseen, seen | Whether you've opened a session's latest answer, as in a mail app: "Mark as unread". The saved field is `unseen`. |
| system notification | popup | One that the operating system shows. |

#### Dictation

| Say | Not | What it is |
| --- | --- | --- |
| dictation, dictate | speaking a prompt | Speech that goes into the text box as text. You start it, then finish or cancel it. |
| no speech detected | nothing was heard | What the recording had, when there's nothing to transcribe. |
| transcribe, transcription | write down, turn into text | What the model does with the recording. |
| speech recognition model, speech model | | The model that transcribes. A language is one it supports. |
| segment, token ID, generation config, no-speech threshold, key-value cache | piece, number, settings | The model's own parts, as Whisper's code and Hugging Face name them. |
| quantized | whole numbers | Said of a model whose weights are kept at a lower precision, such as 8-bit integers. |

#### Performance

Electron's, Chromium's and web.dev's words, as the app runs on the first two and is measured as the third says.

| Say | Not | What it is |
| --- | --- | --- |
| main process, renderer process, GPU process, child process | | Electron's processes, and any that another starts, such as a chat's claude. The page runs in the renderer process. |
| IPC message | message between the processes | What the main and the renderer process send each other. |
| uptime | how long it has been open | How long the app has been running. |
| input delay, processing duration, presentation delay | waiting, handling, drawing | The three parts of how long the page takes to respond to a key or a click. |
| long animation frame | slow frame | A frame that took more than 50 ms, as Chromium reports it. |
| hang; the page hung, the main process hung | freeze, stall, slow click | The page or the main process was busy with one thing for 200 ms or more, so that a click or a key waited for it. |
| unresponsive, responsive | frozen, back | What Chromium says of the page once a click or a key has waited some 15 seconds for it, and once it responds again. |
| median, 95th percentile | typical, the slowest 1 in 20 | How long half of the keys took at most, and how long all but the slowest 5% did. |
| CPU, GPU | processor, graphics card | |
| hardware acceleration, software rendering | drawing on the GPU, drawing in software | Whether the GPU renders the page, or the CPU does. |
| DOM elements | elements | How big the page is. |
| heap used, heap allocated | set aside | A process's JavaScript memory. |
| resource usage: CPU usage, memory usage | hardware usage | How much of the system's CPU and memory a session, a process or the app uses. |
| system | computer | The whole machine, in a measurement: how busy the system is, beside how busy the app is. |

#### Code and tests

| Say | Not | What it is |
| --- | --- | --- |
| mock | stand-in, pretend, fake | What a test, or a hidden copy of the app, uses in place of the real thing, as `--mock-claude` does. |
| provider | factory, locator | What gives the rest of the code the real thing or its mock, as the same base class: `ClaudeCliProvider`. |
| feeder | | What has the answers that a test wants a mock to give: `MockClaudeCliFeeder`. |
| reference screenshot | kept screenshot | What an end-to-end test compares its screenshot with. |
| ID, `tabId`: "the project whose ID is `projectId`" | number, "the project numbered `projectId`" | What tells one of a kind from another, even when it's made of digits. |
| index | number, place | Where an item is in an array, from 0. |
| string, array, integer | text, list, whole number | The type of a value, in JSON or in code. |
| stdin, stdout, stderr | its errors | What a program reads from and prints to. |
| sequence number | | An event's place in the order it was sent. |
| event bus | message broker, event queue | What parts of a program publish events on, for others to subscribe to. The app has one, and so does each host server: say whose, "the app's event bus". A message broker, such as RabbitMQ, is a program of its own. |
| publish, subscribe, unsubscribe; publisher, subscriber | emit, fire, listen; producer, consumer | What the parts of the app or the host server do with the events on its event bus, and what they are to it. |
| dispatch; dispatcher | forward, route, deliver | Hand each message that has been on the event bus to the claude it's for: `MessageDispatcher`. |
| retention: none, until acknowledged | lifetime, persistence, durability | What removes an event from the event bus: all its subscribers having handled it, or someone having acknowledged it. |
| read; acknowledge | consume, process; confirm, delete, pop | Get an event that stays on the event bus, which leaves it there, and say that it has been taken, which removes it. Who does is whoever it was for. |
| event store | event log, history | Where the app and each host server keep every event that their event bus has received, those it has removed too. |
| event type, metadata | kind; payload, data | What an event is, by its class's name, such as `SessionStateChangedEvent`, and the details that only its type has, as JSON. |
| received; on the bus, removed | sent, arrived; pending, deleted, expired | When the event bus got an event, and whether it still has it. A removed one is still in the event store, so nothing deleted it. |
| exit, exit code; terminated by a signal | end with, stop with | How a process ends: "claude exited with code 1", "claude was terminated by SIGKILL". |
| reject, refuse | turn down | What a function does with input it can't take, and a server with a connection. |
| attempt, retry, exponential backoff | try, go | Doing what failed again, and waiting longer after each failure. |
| time out | give up | Stop waiting once a set time is over. |
| flag | switch | An option on a command line, such as `--mock-claude`. |
| hot reload | hot load | Showing a change in the running app as its file is saved. |
| antialiased | smoothed | Said of an edge drawn with pixels of colours in between. |
| steps to reproduce | what you did before it | What a problem's report asks for. |

### Words with more than one meaning

- **key**: a key on the keyboard, an SSH key, or the key of a map or a React list. Never what a task goes by.
- **host**: a machine that sessions run on. In a URL, it's the hostname and port.
- **guide**: one of the docs' how-to guides. The guide, on GitHub, is `docs/guide.md`, which says what Floqix stores and sends, and what isn't built yet.
- **container**: Docker's. What Add a container adds is a container, and the machine under it is that container's host.
- **tab**: one of a row that switches what a panel shows, or the Tab key. The code also calls an open session a `Tab`, from before the app called it a session: keep that in the code, and never show it.
- **agent**: who works in a session is Claude, one that Claude starts is a subagent, and ssh's is the SSH agent.
- **artifact**: what Claude made in a session, as the side panel lists it: a commit, a pull request or a preview. What a run of GitHub Actions uploads is the run's artifact.
- **command**: one for a terminal. One that starts with a slash in the text box, such as `/compact`, is a slash command.
- **copy**: one of your skills, MCP servers or plugins in a project's `.floqix` folder, or a copy of the app that runs beside another. On a button, Copy puts text on the clipboard.
- **event**: something that has happened in the app or a host server, which is published on its event bus, a bus event in full. What a process sends the app, each with a sequence number, is that process's event.
- **queue**: a session's, which holds its messages. Of the event bus, say a subscriber's queue, which holds the events it has still to handle.
- **page**: the app's own, which the renderer process shows, one that opens in it, such as the Tasks page, or one on the web. One that Claude made for you to look at is a preview.
- **run**: one of GitHub Actions'. Tool calls one after another, which the chat folds together, are a run of tool calls.
- **server**: say which: the host server, an SSH server, an MCP server.
- **switch**: a control that's on or off. On a command line, it's a flag, but for the few that Electron's documentation calls switches, such as `--js-flags`.
- **system**: the operating system, or, in a measurement, the whole machine. A system skill is one the app comes with.
- **number**: a count, a port, a version, a pull request, or a step in a list. What tells one thing from another is an ID.
- **task**: one on the Tasks page. Say background command or subagent for what Claude Code calls a background task.
- **remove, delete**: Delete destroys what's there, such as a session and its conversation. Remove takes something out of the app and leaves it where it is, such as a host.

### Words the user picked

These hold even where another word is more usual:

- What Add a container adds is a **container**, never a host, and New project says **container or host** rather than one word for both.
- **Roll back**, on a reply, where Claude Code says rewind.
- **In development**, for features that aren't finished, rather than experimental or beta.
- **Blocked**, **User input** and **Review**, for where a task stands.
- **System** skills, for those the app comes with.
- **Out of sync** and **resync**, for the copies of what you've added in your projects.
- **Early development**, for the whole app (see "Early development" in the repository's `CLAUDE.md`).
- **Dispatch**, for handing each message that has been on the event bus to the claude it's for.
- **Active**, for a session whose reader may read what's on the event bus for it, and **concurrency manager**, for what sets which are.
- **Metadata**, for the details that only an event's type has, rather than data or payload.
- **Provider**, for what gives the code the real thing or its mock, and **feeder**, for what has the answers that a test wants a mock to give.
- **Agents**, in the agents pill and the agent map, for what are subagents everywhere else.

### What keeps its name

A term changes in words and in the code's own names. It doesn't change what something else reads, where another name would break it or lose what's saved:

- Fields the app has saved, such as those in `sessions/tabs.json`, and its `localStorage` and `sessionStorage` keys.
- The host server's protocol, as an older host server and a newer app talk to each other.
- Command-line flags, environment variables, and the names of Docker images, containers and volumes.
- What other programs print, such as ssh or claude, and what the app looks for in it.
- Quotes, license texts, and commits already made.

If one of these has to change, say so to the user first, with what it would take to carry over what's already there.

### Changing a term

1. Settle the term and put it in the glossary.
2. Find every form of the old word, not only the label: plurals and possessives, `aria-label`s, messages, comments, the README, `site/`, each `CLAUDE.md`, the finders in `e2e/`, and the names of files, classes, props, fields and colours. `git grep -niE` over the whole repository finds them.
3. Read each in its sentence before you change it, as the same word may be right there: a keyboard key is a key. Reread the sentence after, as "a" may have to become "an", and a sentence built around the old word may need writing again.
4. Change it everywhere in one commit, with its tests and notes, and rename files with `git mv`. A term changed in some places is worse than one that's wrong in all of them, as there are now two.
5. Where the app shows it, take the end-to-end screenshots again on all three systems, as `e2e/CLAUDE.md` says.
