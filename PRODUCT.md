# Product

<!-- impeccable:product-schema 1 -->

What Floqix is, who it's for, and the words every page says it in. As the user asked, it was written anew on 1 January 2027, from the code and the running app rather than from earlier descriptions. *(user)* marks what the user said or decided. The rest was worked out from the code, and the user hasn't confirmed it.

Floqix is an open-source desktop app that runs Claude Code on your local machine, in a container, or on an SSH host. Anything that says what it is, here or elsewhere, takes its words from [The message](#the-message). How much each feature counts is in the `product_features` skill (`.claude/skills/product_features/SKILL.md`), what each does and where it stops in that skill's `features.md`, and how to word it in the `user_facing_language` skill.

## Platform

web

## Stack

The website is plain HTML, CSS and a little JavaScript in `site/`, with no build step, published with GitHub Pages. The documentation is Markdown, in `app/doc/`, which a small program there makes plain HTML of, published with the website. The app is Electron, React and TypeScript, in `app/ui/`. The host server, in `app/host/`, is the program that runs Claude Code wherever a session runs.

## Users

A developer who already runs Claude Code, in a terminal or an editor, on a laptop, and whose work has outgrown that laptop. A long task stops when the lid closes. They'd rather give Claude a container than all of their own files. Or the code belongs on a server, with its GPU, its data or its tools. They know ssh, Docker and Git, and could do it by hand: a Dockerfile or an install on each machine, a sign-in there, keys, tmux, and a terminal for each session.

They judge a tool by what it does when they try it, and stop trusting a page at the first claim that doesn't hold. So don't explain what an agent, a container or SSH is, and don't sell.

## Product Purpose

To let a developer run Claude Code where the work belongs, and follow all of it from one window. Floqix sets a container or an SSH host up, checks that a session would work there, and updates it. Every session, wherever it runs, is in one sidebar, with the same chat. Around that it has what several sessions at once call for: tasks that Claude works through, with a limit on how many sessions run at the same time; the diff in front of you when Claude asks before an edit; a fork of a reply, in a worktree of its own; and a map of Claude's subagents.

It succeeds when someone moves a piece of work off their laptop in a few minutes, and sees at a glance what needs them.

## Positioning

**What sets it apart is where Claude Code can run, with each place set up, checked and updated from the app.** That it runs several sessions, shows each step, or asks before an edit doesn't, as anyone expects that of an app for Claude Code, and Claude Code does it in a terminal too.

## The message

The one sheet that every page, list and card is written from, so that they all say the same thing. To change what we say, change it here first, then in every place at the end of it, in one go.

**What they'd use otherwise**, by kind:

- Claude Code in a terminal, with SSH, tmux and a Dockerfile of their own. That does everything a host here does, for the work of setting each one up, and of finding out why one stopped answering.
- Another app that runs coding agents. Most run many sessions at a time. Few set up the place that they run in.
- Nothing: one session, on the laptop, while it's open.

**What it is:** a desktop app for Claude Code, an open-source one where there's room. It's the same name everywhere: never an IDE, a client, a platform, a wrapper or an orchestrator. "GUI" goes in once, in brackets, where people search for it.

**The lead:** Claude Code runs on your local machine, in a container, or on an SSH host, each set up, checked and updated from the app.

**The supports:**

1. Hand over a list of tasks, and choose how many sessions run at the same time.
2. Read an edit as a diff before you allow it.
3. Fork a reply into its own worktree.

The agent map gets a picture after them, as it shows well, but nobody picks an app for it.

**By the download button:** Windows, macOS, and Linux; free, under Apache-2.0; in early development.

**What would stop someone, and the answer:**

| They wonder | The answer |
| --- | --- |
| Does Claude go on when I close my laptop? | On a remote host, yes, in a container there or over SSH. On the laptop itself, no. |
| What can Claude reach? | In a container, none of your laptop's folders unless you mount one, and the whole network. On an SSH host, all that your user there can. On both, the copies that Floqix makes in each project, of your plugins, your MCP servers with their tokens, and the skills you've added. |
| Is it another Claude, with another bill? | No. It runs Claude Code itself, with your own plan or API key. |
| Who sees my code? | Anthropic, or the provider you've set up, as with Claude Code in a terminal. Floqix has no account and no telemetry of its own. |
| How finished is it? | It's in early development, and the page says what it can't do yet. |
| Does Anthropic make it? | No. |

**Expected, so in passing only:** many sessions in one sidebar with their states, steps and diffs in the chat, notifications, queueing and steering, the slash menu, the context meter, the model and effort pickers, files and images in a message.

**The lines**, each written for the room it has. The headline and the line under it are Claude's recommendation, which the user hasn't picked yet.

| For | Characters | Line |
| --- | --- | --- |
| The headline | 34 | Claude Code, in Docker or over SSH |
| The line under it | 158 | Floqix is an open-source desktop app that runs Claude Code on your local machine, in a container, or on an SSH host that keeps going while your laptop sleeps. |
| A store's subtitle | 27 | Desktop app for Claude Code |
| A page's title | 60 | Floqix: desktop app to run Claude Code in Docker or over SSH |
| A list or a directory | 76 | Desktop app that runs Claude Code locally, in a container, or on an SSH host |
| The repository's description | 120 | Desktop app (GUI) that runs Claude Code on your local machine, in a Docker container, or over SSH. In early development. |
| A search result | 154 | Floqix is an open-source desktop app (GUI) that runs Claude Code on your local machine, in a Docker container, or over SSH. For Windows, macOS, and Linux. |

Two other headlines read as clearly to someone who had never heard of Floqix: "Claude Code, locally, in Docker, or over SSH", which takes a fourth line in the website's hero and pushes the button off a small laptop's screen, and "Give Claude Code its own container or server". "Keep Claude Code working while your laptop sleeps" didn't: readers took it to hold on the laptop too. So did two of three with a line that ended "or on an SSH host, where it keeps working while your laptop sleeps", which is why it says "that" of the host.

**Never say:**

| Not this | Because |
| --- | --- |
| Keeps working while your laptop sleeps, with no word on where | It's so on a remote host alone. A container on the laptop sleeps with it |
| Sandboxed, isolated, safe or secure, of the container | It has the whole network and sudo, and all the projects on a machine share one |
| Claude can't see anything of your laptop's, of the container | Say "folders". Floqix copies your plugins, your MCP servers with their tokens, and the skills you've added into each project there |
| Asks before every command, or before it runs a command, with no exception | In Manual mode, Claude Code runs a command that only reads without asking |
| A container for each project or session | There's one on each machine |
| A worktree for each session or task | Only a fork gets one, and only in a Git repository |
| Any Linux host | It needs systemd, OpenSSH's server, and x86-64 or ARM64 |
| Installs Claude Code for you, with no word on where | In a container and on an SSH host. On the local machine, you do |
| No telemetry, or nothing leaves your machine | Floqix has none of its own. Claude Code has, and sends your chats to Anthropic |
| Undo anything Claude did | What a command changed stays, and on a host so do the files. Elsewhere a file goes back whole, and the reader's own changes to it since are lost |
| An IDE, a terminal, from your phone, scheduled, plan mode, every permission mode, review and ship | Floqix has none of these |
| The only, the first, nobody else | It can't be proved, and one release elsewhere ends it |

**Places that carry it:**

- On GitHub: the repository's description, topics and social preview, and the top of `README.md`, with its banner in `docs/images/readme/`.
- On the website: `site/index.html` (its title, description, `og:` tags and structured data, the hero, and the first questions), `site/releases/index.html`, the feed's subtitle in `site/scripts/releaseNotes.mjs`, and the card, `docs/logo/floqix-social.png`, which `site/social.png` is a copy of.
- In the documentation: the first lines of its home page, `app/doc/pages/index.md`, which are also its description in search results.
- In the app: `description` in `app/ui/package.json`, which the installers show.
- In the notes: the first lines of the repository's `CLAUDE.md` and of this file, `site/DESIGN.md` and `site/.impeccable/`, and the lines that the `product_features`, `seo` and `user_facing_language` skills give as examples.

**Not sure of:** no developer outside the project has been asked what they'd want it for. Who the reader is, and what they'd use otherwise, comes from what people ask for in public, and what the alternatives' own pages say.

**Look again** by 1 April 2027, before a launch, once Floqix is no longer in early development, and as soon as setting up a container or an SSH host becomes what any app for Claude Code does.

## Operating Context

It runs on the developer's laptop, beside their editor and terminal, and uses the Claude Code installed there, with its sign-in and settings. In a container or on an SSH host, it installs Claude Code itself, and each host has a sign-in of its own. What it needs on each is in the documentation, in `app/doc/pages/`.

## Capabilities and Constraints

- **Installers** for Windows on x64, macOS on Apple silicon and Intel, and Linux on x86-64, on each version's release. It's built, and tried by hand, on Windows. On macOS and Linux, only its automated tests check it so far.
- **Hosts** run Linux. A container needs Docker, and an SSH host systemd and OpenSSH's server.
- **On a host**, rolling back leaves the files as they are, a message takes images but no other files, and a session's CPU and memory aren't measured.
- **The app has to be open** for a queued message, a task or a session waiting its turn to start.
- **It has no** terminal, editor, file tree, phone app, schedules, plan mode or dark theme, and it doesn't commit, push or merge: Claude does, and the app lists what it made.

`features.md` has the limits of each feature, and the documentation what they mean for someone who uses it. `docs/guide.md` says what Floqix stores and sends, and what isn't built yet.

## Brand Commitments

- Floqix is an independent open-source project, under Apache-2.0. Anthropic neither makes nor endorses it: name Claude Code, which it runs, but never show an Anthropic or Claude logo, mark or look.
- The voice is plain, specific and calm, in the words a developer would use, with no hype. The `user_facing_language` skill's `writing.md` has its rules.
- It's in early development, said in the same words everywhere, and never as a warning to expect bugs. *(user)*
- The logo is three swifts flying up and to the right in a V, the one in front gold, as gold on the site marks the visitor. The user chose it on 20 December 2026. Its files, and how to use them, are in `docs/logo/`. *(user)*
- The site is modern and good looking, at the level of well-made open-source project sites. *(user)*

## Evidence on Hand

- Screenshots of the app itself, in `docs/images/`, which the README's pictures and the site's are made from. `docs/CLAUDE.md` says how to take more. *(user: the site shows real screenshots)*
- The code, in the open, and the tests that start the whole app on each pull request, with containers and SSH hosts set up for real.
- No testimonials, users, stars, benchmarks or press to speak of. Never invent any.

## Product Principles

1. Show the app working. A real screenshot carries the case, and an adjective doesn't. *(user)*
2. Say what's true today, and the limit beside the claim it limits.
3. Speak to someone who already runs Claude Code.
4. The way to try it is always one step away: the download for their system, or the source.
