# Product

<!-- impeccable:product-schema 1 -->

Written on 9 December 2026 without an interview: the user asked for the product to be worked out from the repository rather than asked about. Facts marked *(inferred)* come from the repository and haven't been confirmed by the user. Facts marked *(user)* are the user's own words.

## Platform

web

## Stack

delegated: plain HTML, CSS and a little JavaScript in `site/`, with no build step, published with GitHub Pages. The repository's rule is to build the smallest thing that does the job, and a product site needs no framework. *(inferred: the user left the choice to Claude)*

## Users

Developers who already use Claude Code, in a terminal or an editor, and have started running several sessions at once: one fixing a bug, another reviewing, a third trying an idea. They lose track of which terminal is waiting on them, and want to see what each session is doing and decide what runs. They find the project through GitHub and word of mouth, and judge it the way developers judge a tool: by what it does when they try it. *(inferred)*

## Product Purpose

A desktop app for working with Claude Code. It runs Claude Code in chats, as many as you like, side by side; shows every step Claude takes as it works; asks before Claude edits a file or runs a command; and lets you fork a conversation into its own Git worktree or roll it back to before a message. Success is a developer keeping several sessions going at once without losing track of what each is doing or control over what runs. *(inferred, from the README)*

## Positioning

Other apps also run several Claude Code sessions side by side in Git worktrees, Anthropic's own desktop app among them, so that alone isn't what sets this one apart. What it can claim: it's open source (Apache-2.0) and runs the Claude Code you already have, with your own sign-in and settings; each chat keeps one Claude Code process alive from one message to the next, so what you've allowed, the tools it loaded and the commands it left running are still there; every step stays in view, down to each subagent's own timeline and an agent map of them all; the permission question takes the text box's place, with the diff or the command; and any reply can be forked into its own worktree or rolled back, files included, from Claude Code's own checkpoints. *(inferred)*

## Operating Context

It runs on the developer's local machine, beside their editor and terminal, and runs the `claude` that Claude Code's installer puts in `~/.local/bin`, or the one on their `PATH`. It needs Claude Code installed and signed in, and Git to fork a session in a Git repository. Install it from a release, or run it from source (Node.js 22.18 or later, then `npm install` and `npm start` in `app/ui/`). *(inferred)*

## Capabilities and Constraints

- Releases carry installers: Windows (`.exe`), macOS (`.dmg`, one for Apple silicon and one for Intel) and Linux (`.deb` and AppImage). The newest is v1.1.0, from 10 December 2026, at `https://github.com/floqix/floqix/releases`. *(inferred)*
- The installers aren't signed. Windows warns before running the installer (choose More info, then Run anyway), and won't run it at all where Smart App Control is on. macOS opens the app once it's allowed under System Settings → Privacy & Security. *(inferred, from `app/ui/CLAUDE.md`)*
- It's in early development. It's built on Windows, and the end-to-end tests run on Windows, macOS and Linux. *(inferred)*
- Features: sessions side by side, with which are working, which have answered and which are waiting for you, and a system notification when one needs you; every step in view, folding under "Worked for 12m" once Claude answers, with each changed file's diff and each subagent's timeline; Manual mode's question (deny, allow once, allow for the session, allow from now on) and the other permission modes (Accept Edits, Auto, Bypass Permissions, Don't Ask); fork and roll back; the agent map; the Skills page, with Claude given the skills installed in a chat's session; files pasted or dropped into a message; the context meter, model and effort level, a usage-limit warning, and Settings' Usage tab with how much of your plan is used; a Performance page; and Tasks, a page of the tasks you write down for Claude, which picks up each one you set to To do in a session of its own and keeps its status up to date. *(inferred, from the README)*
- In development, so off until it's turned on in Settings: running a project's sessions away from the app, in a container, on the local machine or a remote host, or directly on a Linux machine the app reaches over SSH, an SSH host. *(inferred, from the README)*
- Not built yet: tabs beside each chat for terminals and files; a board of sessions by status. *(inferred)*
- Name: the app, the repository and the GitHub organization are all Floqix now. The latest release, v1.1.0, came out before the rename, so its installers are still named `agentic-ide-1.1.0-…` and the app they install still says Agentic IDE until the next release. *(inferred, from the README and the release)*

## Brand Commitments

- An independent open-source project, licensed Apache-2.0. It isn't made or endorsed by Anthropic: the site may name Claude Code, which it runs, but carries no Anthropic or Claude logo, mark or look. *(inferred)*
- The voice is the README's: plain, specific and calm, saying what the app does in the words a developer would use, with no hype. *(inferred)*
- The logo, which the user chose on 20 December 2026: three swifts flying up and to the right in a V, the one in front gold, as gold on the site marks the visitor. Its files and the rules for using them are in `docs/logo/`. *(user)*
- The site should be modern and good looking, at the level of well-made open-source project sites. *(user)*

## Evidence on Hand

- Real screenshots of the app, 2400 by 1520 pixels: `docs/images/main-window.png`, `permission-prompt.png`, `roll-back.png`, `agent-map.png` and `skills.png`. `docs/CLAUDE.md` says how to take more. The site shows real screenshots of the app. *(user)*
- The app itself, which can be run to capture new screens.
- No testimonials, user numbers, star counts, benchmarks or press. None may be invented.

## Product Principles

1. Show the app working. Real screenshots, and the app shown in motion, carry the case; adjectives don't. *(user)*
2. Say what's true today: early, unsigned installers, containers and SSH hosts still in development. A developer who finds an overclaim stops trusting the rest.
3. Speak to someone who already runs Claude Code. Don't explain what an AI agent is.
4. The way to try it is always one step away: the download for your system, or the source.
