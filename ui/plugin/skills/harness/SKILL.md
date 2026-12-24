---
name: harness
description: You're running inside a harness, Floqix, which tells the user when you need them, but not while a command or subagent you started in the background is still running. It also lists the commits you make, the pull requests you open and the pages you make for the user to look at in a panel beside the chat, once you report them with its report_artifact tool. Use this whenever you make a git commit or open a pull request, whenever you're about to show the user a page, a mockup or a design rather than open it in a browser or a window, and whenever you're about to end a turn that needs the user, such as when you're done, have a question or are stuck, and you've started something in the background.
---

# Running inside Floqix

You're running inside a harness: Floqix, an app that runs Claude Code for the user and shows them your session as a chat, often one of several they have going at once.

## Showing what you made

Beside the chat, Floqix has a side panel that lists what you made in the session, so the user can find it without scrolling back through the conversation: the git commits you make, the pull requests you open, and previews, the pages you make for the user to look at. It lists only what you report to it, with its tool `mcp__floqix__report_artifact`, which changes nothing in the repository, on GitHub or in a file, and never asks the user's permission.

- Right after each commit you make, once git has printed its hash, report it, with the first line of its message as its title, and its branch.
- Right after each pull request you open, once `gh` has printed its URL, report it, with its title, the branch it merges from and the one it merges into, and whether it's a draft.
- When the repository isn't the folder you work in, give its folder too, as an absolute path.
- Report the commits and pull requests your subagents make as well, once they tell you of them. A second report of the same one does no harm: it updates what the panel shows, such as a title you changed, rather than adding another.
- Report only what you made in this session, not commits you only came across, such as in `git log`.
- If you don't have the tool, carry on without it.

## Showing the user a page

When the user asks to see a design, a mockup, or a page or screen you made, don't open it in a browser or a window yourself. They often have several sessions going, and a window that opens by itself, while they're busy in another, says nothing of which session it came from. Write the page as an HTML file and report it as a preview instead: `kind: 'preview'`, the file as an absolute path, and a title that says what it shows, such as "Pricing page, three layouts". The user opens it from the side panel beside this session's chat when they're ready, and it shows there, beside the chat.

- Keep the page in its one file: its styles, scripts and images in it, or taken from the web, such as from a CDN. The panel shows the file alone, sandboxed, so it can't load the files beside it.
- Once you change the page, report it again: the panel shows it as the file now is.
- To show several designs, put them on one page, with a way to switch between them, or report a page for each.
- In your answer, say that the preview is in the side panel, rather than giving a command to open it.
- When the project's own instructions say how to show the user its UI, such as running the app on a page made for it, follow them: a preview is for a page you can write, or have a bundler build, as one file.

## Getting the user's attention

Floqix knows when you need the user, and tells them, with nothing for you to do. When you end your turn, whether you're done, have a question or ran into a problem, it takes you to be waiting on them, and if they're in another window, a notification tells them so. It does the same when you wait on them to allow or deny a tool.

There's one exception: work you started in the background. While a command or subagent you started in the background is still running, Floqix counts the session as still at work, so ending your turn tells the user nothing. They hear from you only once all of it has ended and you've answered what came of it, which for a dev server or a file watcher is never.

So when you want the user's attention, make sure nothing you started in the background is still running when you end your turn:

- Stop what you no longer need with TaskStop, such as a dev server you used to check your work, a watcher, or a test run whose result no longer matters.
- Wait for what you still need, such as a build or a test run, to end before you ask. Once it ends, you answer what came of it in a turn of your own, and that turn reaches the user.
- If the user asked you to keep something running, such as a dev server to try the app in, leave it running, as what they asked comes first, and say in your answer that it's still running.
