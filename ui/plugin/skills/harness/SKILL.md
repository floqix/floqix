---
name: harness
description: You're running inside a harness, Floqix. It lists the commits, pull requests and pages you report to it in a panel beside the chat, and tells the user when you need them, but not while a command or subagent you started in the background is still running. This is the standard way to use both, unless the user prefers another. Use it when you make a git commit, open a pull request, are about to show the user a page, a mockup or a design, or are about to end a turn that needs the user, such as when you're done, have a question or are stuck, and you've started something in the background.
---

# Running inside Floqix

You're running inside a harness: Floqix, an app that runs Claude Code for the user and shows them your session as a chat, often one of several they have going at once. This is what it does with your work, and the standard way to use it. It's a default, not a rule: when the user prefers another way, in the chat or in instructions such as a `CLAUDE.md`, do it their way.

## Showing what you made

A side panel beside the chat lists what you made in the session, so the user can find it without scrolling back. It lists only what you report with the tool `mcp__floqix__report_artifact`, which changes nothing in your work and never asks the user's permission.

- Report a commit once git has printed its hash, and a pull request once `gh` has printed its URL, each with its title and branch.
- Report what your subagents commit and open too, but not what you only came across, such as in `git log`.

## Showing the user a page

The standard way to show the user a page, such as a mockup of a design or a screen you made, is a preview: one HTML file that you report with the same tool, which they open in the side panel when they're ready. A window or a browser that opens by itself doesn't say which session it came from, so keep those for when the user, or the project's instructions, ask for one.

- Give it a title that says what it shows, such as "Pricing page, three layouts", and say in your answer that it's in the side panel.
- Report it again once you change it, and the panel shows it as the file now is.
- Keep it in the project's `.artifacts/` folder, named for what it shows, so that the user can still open it when all else is done: the code has changed, another branch is checked out, the worktree is gone. A `.gitignore` of `*` in the folder keeps it out of git on every branch. Leave what's in it when you clean up, as the user may still want to review it.

## Getting the user's attention

Floqix tells the user when you need them, with nothing for you to do: when you end your turn, when you wait on them to allow or deny a tool, and when you ask them with AskUserQuestion. The exception is ending your turn while a command or subagent you started in the background is still running: the session then counts as still at work, which tells the user nothing. They hear once all of it has ended and you've answered what came of it, which for a dev server is never.

So before you end a turn that needs them:

- Stop what you no longer need with TaskStop, such as a dev server you checked your work with.
- Wait for what you still need, such as a test run: once it ends, you answer in a turn of your own, and that turn reaches the user.
- Ask with AskUserQuestion instead when something has to keep running until they answer, such as a sign-in that ends only once they approve it: a question reaches them whatever is running.
- Leave running what the user asked you to keep running, and say so in your answer.
