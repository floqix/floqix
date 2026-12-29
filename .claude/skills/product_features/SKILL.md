---
name: product_features
description: Which of Floqix's features matter most to someone choosing an app for Claude Code, and how each compares with the apps they'd otherwise use, such as Claude Code's own desktop app, Orca, T3 Code, Paseo and Conductor. Says what can lead (the headline, the subheadline, the first picture), what earns a section with a picture, what's worth only a line, and what every such app has, so that nothing leads with running several sessions at once or a slash menu. Use it whenever you decide what to say about Floqix or in what order, in the README, on the website, in the repository's description, a launch post, a version's summary, or an entry in a list or directory; when you pick which screenshots to take; when you compare Floqix with another app, or the user asks what makes it different or what it's missing; and when a feature ships, changes or is removed. How to word it is in user_facing_language, and what people search for is in seo.
---

# Product features

What Floqix gives someone who runs Claude Code, how much each part of it counts, and who else has it, so that the first thing people see is something they can't get everywhere.

As the user asked, this rests on a search of the apps that do the same job: 588 repositories, then a study of the 42 apps that people are most likely to use instead, on 29 December 2026. It's for writing the README and the website, and for deciding the headline and what goes in the showcase. The user named two mistakes for it to prevent: a picture of a slash menu as the biggest thing on the page, when every other app has that menu, and calling Floqix an app that runs several Claude sessions at once, when every other app does that too.

- **[features.md](features.md)**: each feature, with what it's worth, how many of the 42 have it, its limits and how to show it. Read it before you write about a feature.
- **[comparison.md](comparison.md)**: the other apps, the headlines they use, what they have that Floqix hasn't, and Floqix beside each. Read it before you write a headline or a comparison.
- **[sources.md](sources.md)**: the evidence, with links, every app's answer on every feature, and how to do the research again.

This skill decides what to say, and what comes first. The `user_facing_language` skill says how to word it, the `seo` skill which words people search for, and `site/CLAUDE.md` has the website's own rules. The places below are a judgment made from the evidence, so the user's word goes before them: when they rank something otherwise, change it here, as "As the user asked, …".

## The short answer

Floqix is an open-source desktop app for Claude Code. **What it has that few others do is where Claude Code can run: on your local machine, in a container, or on an SSH host, each set up, checked and updated from the app.** Of the 42, 6 start a container for the agent themselves, and 7 set a host up and update it, most of them with some check on it. Happy comes closest to doing both, but with a container image that you supply, and by default it runs an agent of its own rather than Claude Code. None of the 42 makes this its headline, though Paseo and Orchestrator come near with "on any machine".

| Place | What goes there |
| --- | --- |
| **Lead**: the headline or subheadline, the first picture, the first feature | Claude Code on your local machine, in a container, or on an SSH host |
| **Show**: a section each, with a picture, in this order | 1. Tasks that Claude picks up and keeps up to date, with a limit on how many sessions run at once. 2. Claude asking first, with the whole change in front of you. 3. A fork of any reply in its own worktree, and rolling back. 4. The agent map. |
| **Mention**: a line each | Each session's CPU and memory, the list of background commands, the pages, commits and pull requests a session made, reading another project's sessions only once you allow it, dictation transcribed on your machine, going back to an earlier version |
| **Trust**: short facts, by the download and in the subheadline where they fit | Open source, for Claude Code alone, the Claude Code you've installed with your own sign-in and settings, no account, no telemetry, Windows, macOS and Linux, in early development |
| **Expected**: once, in passing, never the headline, the first feature or all that a picture shows | Sessions side by side with their states, notifications, steps and diffs, queue and steer, question cards, the slash menu, the Skills page, the context meter, usage limits, the model picker, files and images in a message |

## How a feature earns its place

Ask these in order. The first two decide, and the last two can only move it down.

1. **Would it change which app someone picks?** The reader has Claude Code in a terminal already, and Anthropic's own desktop app for nothing. What counts is a problem they'd still have with those: work that stops when the laptop closes, Claude loose among their own files, ten sessions using up one plan at the same time, losing track of what they asked of which session.
2. **Who else has it?** What most apps have can't set Floqix apart, however well Floqix does it. Rare isn't enough either: only 2 of the 42 let you go back to an earlier version from inside the app, and nobody picks an app for that.
3. **Is it true wherever it's said?** Where the reader would run into a limit, such as rolling back leaving the files as they are in a container, say it there, or pick another feature.
4. **Can a picture show it, and would it look like nobody else's?** A sidebar of sessions beside a chat and a diff is the first picture of nearly every one of the 42.

What everyone has still belongs in the text, once: a reader who doesn't find it takes it for missing. It only can't be the reason to choose Floqix.

## What can't lead

| The claim | Why not |
| --- | --- |
| Runs many Claude Code sessions side by side, or in parallel | 41 of the 42 do. So does Claude Code by itself: `claude agents` is "one screen for all your background sessions". It's the most used headline there is |
| Shows every step, asks before it edits | Claude Code does both in the terminal, and most apps in a chat |
| Keeps working while your laptop is closed, with no word on where | 15 do over SSH, and 19 have a cloud of their own. It takes "on your own host" to be Floqix's |
| Forks and rolls back conversations | 18 fork from a message, and 14 roll back the files too, Claude's desktop app among them |
| Any agent, from anywhere, from your phone, an IDE, a team or fleet of agents | Not true of Floqix, and each is some other app's line |
| Open source, no account, no telemetry | True and worth saying, but 30 of the 42 are open source, and Paseo and codeg say all three |

## Page by page

### The headline

- **It names Claude Code, and says where it runs or what problem that ends.** 28 of the 42 run other agents too, so "for Claude Code" is part of what sets Floqix apart.
- Lines to start from, each true today and none of them another app's:
  - "Claude Code, locally, in Docker, or over SSH": the difference itself, in words a developer knows at once.
  - "Keep Claude Code working while your laptop sleeps": the problem it ends. That's true on a remote host alone, so the subheadline has to say where.
  - "Give Claude Code its own container or server": what the reader does with it.
- **The subheadline then says what Floqix is, and is the place for the words people search for:** "Floqix is an open-source desktop app that runs as many Claude Code sessions as you like, on your local machine, in containers, or on SSH hosts." There, "as many sessions as you like" tells them what kind of app it is, which they need, without claiming that it's what sets it apart. The same goes for the page's title and description, where the `seo` skill has the words.
- The headline is the user's to pick. Offer a few, each with what speaks for it and against it.

### The pictures

- **The first picture holds something others' don't.** As the user asked, the website's hero is one moment, a session waiting for you (see "The hero" in `site/CLAUDE.md`). Keep the moment, and let the window around it show the rest: a project with a container's name in its badge, one with an SSH host's, and a session waiting its turn.
- **Never first, and never large:** the slash menu, the Skills page, a settings page, an empty chat, or the model picker.
- **No picture shows the lead yet.** `docs/images/` has the main window, the permission prompt, rolling back, the agent map and the Skills page, and the site's images are cut from those. Still to be taken: the Hosts page with a container and an SSH host, both Healthy; adding one, with its steps ticking off; the Tasks page with tasks at several statuses; and a session waiting its turn. Each feature in [features.md](features.md) says what its picture should hold.

### The README and the website

- **README:** the first sentence says what Floqix is and where it runs Claude Code. Then the lead's section, then those of Show in their order, each with its picture. Mention and Expected go under "And more". It's also the manual, so it keeps everything, and only the order and the pictures say what counts.
- **Website:** "How it works" is for Lead and Show, "And more" for Mention, and the facts about how Floqix runs for Trust. What's expected shows in passing, as in the hero's status line.
- **The repository's description, lists and directories:** one line that starts with the category, then the lead, such as "An open-source desktop app for Claude Code that runs as many sessions as you like, on your local machine, in containers, or on SSH hosts. In early development." The `seo` skill has the rules for these, and each needs the user's OK.
- **A version's summary** starts with whichever of its changes is highest in the table above, not the one that took the most work.

## Comparing Floqix with others

- **The counts are for deciding, never for publishing.** They're one reading of other people's pages, on one day. "Partly" and "not found" leave room for mistakes, and not found isn't no.
- **Never "the only", "the first" or "nobody else".** Among 588 there's always one, and a small app has had each of these before. Say what Floqix does, which needs no rank, or at most "few".
- **Name another app on a public page only when the user asks for a comparison.** Then read that app's own page on the day, link to it for each claim, date it, and say what it does better. There's always something: all of the 42 have been around longer, nearly all have a terminal, and most have a phone app.
- **Beside Claude's own desktop app**, which is what most readers will have in mind, "Floqix beside each" in [comparison.md](comparison.md) has the honest case for each.

## What people will look for and not find

Most of the 42 have these, and Floqix doesn't: a terminal (40), a session that starts and steers others (37), a phone app or web access (34), schedules (32), several accounts or providers (29), agents other than Claude Code (28), a worktree for each new session (28), a file tree with an editor (26), plan mode (26), a browser or a preview of a dev server (25), comments on a diff's lines (24), and commits, pull requests and CI from the app (24). "What they have that Floqix hasn't" in [comparison.md](comparison.md) says how much each matters.

So never hint at one: not "an IDE", "review and ship", "from anywhere", "every permission mode", "each session in its own worktree" or "each session in its own container". What's planned is in the README's "Not built yet". When the user asks what to build next, start from that table.

## Where the pages stood

On 29 December 2026, as this skill was written. Take each line out once it no longer holds.

- **README:** its first paragraph has side by side, every step, asking first, and fork and rollback, and says nothing of where sessions run. Containers and SSH hosts come last of the nine sections, after "And more". The Skills page has a picture, and neither the hosts nor Tasks do.
- **Website:** the headline is "Claude Code, side by side.", and the six features of "How it works" are what most apps show, but for the fork's own worktree and the agent map. Containers and SSH hosts are only in an answer under Questions. Tasks, the limit on concurrent sessions, and each session's CPU and memory aren't there at all.
- **The repository's description, and the one line that the `seo` skill has everywhere use:** many sessions side by side, and asking first.

## Keeping it true

- **A feature that ships, changes or goes** changes its entry in [features.md](features.md) in the same change, as the README does, and its place in the table above if that's now another. One that others have too goes under Expected, however long it took to build.
- **Before a headline, a launch or a comparison**, check again the rows it rests on when they're more than two months old. This field changes every month: 10 of the 42 were sold, renamed, merged or wound down in 2026. [sources.md](sources.md) says how.
- **What the user decides about a place or a claim** goes here, with its reason, so that the next page keeps to it.
