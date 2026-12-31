---
name: product_features
description: Which of Floqix's features matter most to someone choosing an app for Claude Code, and in what order to show them. Says what can lead (the headline, the subheadline, the first picture), what earns a section with a picture, what's worth only a line, and what goes without saying, so that nothing leads with running several sessions at once or a slash menu. Use it whenever you decide what to say about Floqix or in what order, in the README, on the website, in the repository's description, a launch post, a version's summary, or an entry in a list or directory; when you pick which screenshots to take; when the user asks what sets Floqix apart or what it's missing; and when a feature ships, changes or is removed. How to word it is in user_facing_language, and what people search for is in seo.
---

# Product features

What Floqix gives someone who runs Claude Code, and how much each part of it counts, so that the first thing people see is the best reason to choose it.

As the user asked, it's for writing the README and the website, and for deciding the headline and what goes in the showcase. The user named two mistakes for it to prevent: a picture of a slash menu as the biggest thing on the page, and calling Floqix an app that runs several Claude sessions at once. Anyone looking for an app for Claude Code expects both, so neither is a reason to choose this one.

**[features.md](features.md)** has each feature, with what it's worth, its limits and how to show it. Read it before you write about a feature.

This skill decides what to say, and what comes first. The `user_facing_language` skill says how to word it, the `seo` skill which words people search for, and `site/CLAUDE.md` has the website's own rules. The places below are a judgment, so the user's word goes before them: when they rank something otherwise, change it here, as "As the user asked, …".

## The short answer

Floqix is an open-source desktop app for Claude Code. **What sets it apart is where Claude Code can run: on your local machine, in a container, or on an SSH host, each set up, checked and updated from the app.**

| Place | What goes there |
| --- | --- |
| **Lead**: the headline or subheadline, the first picture, the first feature | Claude Code on your local machine, in a container, or on an SSH host |
| **Show**: a section each, with a picture, in this order | 1. Tasks that Claude picks up and keeps up to date, with a limit on how many sessions run at once. 2. Claude asking first, with the whole change in front of you. 3. A fork of any reply in its own worktree, and rolling back. 4. The agent map. |
| **Mention**: a line each | Each session's CPU and memory, your skills, MCP servers and plugins in a container or on an SSH host too, the list of background commands, the pages, commits and pull requests a session made, reading another project's sessions only once you allow it, dictation transcribed on your machine, going back to an earlier version |
| **Trust**: short facts, by the download and in the subheadline where they fit | Open source, for Claude Code alone, the Claude Code you've installed with your own sign-in and settings, no account, no telemetry, Windows, macOS and Linux, in early development |
| **Expected**: once, in passing, never the headline, the first feature or all that a picture shows | Sessions side by side with their states, notifications, steps and diffs, queue and steer, question cards, the slash menu, the Skills page, the context meter, usage limits, the model picker, files and images in a message |

## How a feature earns its place

Ask these in order. The first two decide, and the last two can only move it down.

1. **Would it change which app someone picks?** The reader has Claude Code in a terminal already. What counts is a problem they'd still have there: work that stops when the laptop closes, Claude loose among their own files, ten sessions using up one plan at the same time, losing track of what they asked of which session.
2. **Would they expect it anyway?** What any app for Claude Code has to do can't set Floqix apart, however well Floqix does it. Being unusual isn't enough either: few people pick an app because they can go back to an earlier version of it.
3. **Is it true wherever it's said?** Where the reader would run into a limit, such as rolling back leaving the files as they are in a container, say it there, or pick another feature.
4. **Can a picture show it?** A sidebar of sessions beside a chat says only what kind of app this is. The picture has to hold the feature itself.

What's expected still belongs in the text, once: a reader who doesn't find it takes it for missing. It only can't be the reason to choose Floqix.

## What can't lead

| The claim | Why not |
| --- | --- |
| Runs many Claude Code sessions side by side, or in parallel | It's what an app for Claude Code is expected to do, and Claude Code does it by itself: `claude agents` lists every background session, and which need you |
| Shows every step, asks before it edits | Claude Code does both in the terminal |
| Keeps working while your laptop is closed, with no word on where | It's true on a remote host alone. "On your own host" makes it so, and says how |
| Forks and rolls back conversations | Claude Code does both. What Floqix adds is the fork's own worktree, made by itself |
| Any agent, from anywhere, from your phone, an IDE, a team or fleet of agents | Not true of Floqix |
| Open source, no account, no telemetry | True and worth saying, but it's why someone trusts an app, not why they want one |

## Page by page

### The headline

- **It names Claude Code, and says where it runs or what problem that ends.** Floqix is for Claude Code alone, so the name tells a reader at once whether it's for them.
- Lines to start from, each true today:
  - "Claude Code, locally, in Docker, or over SSH": the difference itself, in words a developer knows at once.
  - "Keep Claude Code working while your laptop sleeps": the problem it ends. That's true on a remote host alone, so the subheadline has to say where.
  - "Give Claude Code its own container or server": what the reader does with it.
- **The subheadline then says what Floqix is, and is the place for the words people search for:** "Floqix is an open-source desktop app that runs as many Claude Code sessions as you like, on your local machine, in containers, or on SSH hosts." There, "as many sessions as you like" tells them what kind of app it is, which they need, without claiming that it's what sets it apart. The same goes for the page's title and description, where the `seo` skill has the words.
- The headline is the user's to pick. Offer a few, each with what speaks for it and against it.

### The pictures

- **The first picture shows the lead.** As the user asked, the website's hero is one moment, a session waiting for you (see "The hero" in `site/CLAUDE.md`). Keep the moment, and let the window around it show the rest: a project with a container's name in its badge, one with an SSH host's, and a session waiting its turn.
- **Never first, and never large:** the slash menu, the Skills page, a settings page, an empty chat, or the model picker.
- **No picture shows the lead yet.** `docs/images/` has the main window, the permission prompt, rolling back, the agent map and the Skills page, and the site's images are cut from those. Still to be taken: the Hosts page with a container and an SSH host, both Healthy; adding one, with its steps ticking off; the Tasks page with tasks at several statuses; and a session waiting its turn. Each feature in [features.md](features.md) says what its picture should hold.

### The README and the website

- **README:** the first sentence says what Floqix is and where it runs Claude Code. Then the lead's section, then those of Show in their order, each with its picture. Mention and Expected go under "And more". It's also the manual, so it keeps everything, and only the order and the pictures say what counts.
- **Website:** "How it works" is for Lead and Show, "And more" for Mention, and the facts about how Floqix runs for Trust. What's expected shows in passing, as in the hero's status line.
- **The repository's description, lists and directories:** one line that starts with the category, then the lead, such as "An open-source desktop app for Claude Code that runs as many sessions as you like, on your local machine, in containers, or on SSH hosts. In early development." The `seo` skill has the rules for these, and each needs the user's OK.
- **A version's summary** starts with whichever of its changes is highest in the table above, not the one that took the most work.

## What to claim

- **Say what Floqix does, which needs no rank.** Never "the only", "the first" or "nobody else": such a claim is hard to prove, and one release elsewhere ends it.
- **Say how it differs from Claude Code in a terminal**, which is what the reader has. Floqix adds a chat where every changed file's diff stays in view, a fork from any reply, a limit on concurrent sessions, tasks, and containers and SSH hosts that it sets up for you. The terminal has plan mode, cloud sessions and schedules, which Floqix hasn't, and saying so is what makes the rest believed.
- **Name another app on a public page only when the user asks for a comparison.** Then read that app's own pages on the day, link to one for each claim, date it, and say what the app does better. The `licensing` skill says how its name may be used, and what may be quoted.

## What people will look for and not find

Floqix doesn't have a terminal, a session that starts and steers others, a phone app or web access, schedules, several accounts or providers, agents other than Claude Code, a worktree for each new session, a file tree with an editor, plan mode, a browser or a preview of a dev server, comments on a diff's lines, or commits, pull requests and CI from the app.

So never hint at one: not "an IDE", "review and ship", "from anywhere", "every permission mode", "each session in its own worktree" or "each session in its own container". What's planned is in the README's "Not built yet". When the user asks what to build next, start there, and from what people ask for in the repository's issues.

## Where the pages stood

On 29 December 2026, as this skill was written. Take each line out once it no longer holds.

- **README:** its first paragraph has side by side, every step, asking first, and fork and rollback, and says nothing of where sessions run. Containers and SSH hosts come last of the nine sections, after "And more". The Skills page has a picture, and neither the hosts nor Tasks do.
- **Website:** the headline is "Claude Code, side by side.", and the six features of "How it works" are mostly what's expected, but for the fork's own worktree and the agent map. Containers and SSH hosts are only in an answer under Questions. Tasks, the limit on concurrent sessions, and each session's CPU and memory aren't there at all.
- **The repository's description, and the one line that the `seo` skill has everywhere use:** many sessions side by side, and asking first.

## Keeping it true

- **A feature that ships, changes or goes** changes its entry in [features.md](features.md) in the same change, as the README does, and its place in the table above if that's now another. One that a reader would expect anyway goes under Expected, however long it took to build.
- **Before a headline or a launch**, go through "How a feature earns its place" again for the lead and for Show, as what readers expect changes from month to month.
- **To learn what they expect**, read what people ask for, in public issues and forums, and what apps for Claude Code offer that day. Note the facts in your own words, as the `licensing` skill says, and bring here only what follows for Floqix: a feature's place, and what to say of it.
- **What the user decides about a place or a claim** goes here, with its reason, so that the next page keeps to it.
