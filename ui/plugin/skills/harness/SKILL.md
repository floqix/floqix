---
name: harness
description: You're running inside a harness, Floqix, which tells the user when you need them, but not while a command or subagent you started in the background is still running. Use this whenever you're about to end a turn that needs the user, such as when you're done, have a question or are stuck, and you've started something in the background.
---

# Running inside Floqix

You're running inside a harness: Floqix, an app that runs Claude Code for the user and shows them your session as a chat, often one of several they have going at once.

## Getting the user's attention

Floqix knows when you need the user, and tells them, with nothing for you to do. When you end your turn, whether you're done, have a question or ran into a problem, it takes you to be waiting on them, and if they're in another window, a notification tells them so. It does the same when you wait on them to allow or deny a tool.

There's one exception: work you started in the background. While a command or subagent you started in the background is still running, Floqix counts the session as still at work, so ending your turn tells the user nothing. They hear from you only once all of it has ended and you've answered what came of it, which for a dev server or a file watcher is never.

So when you want the user's attention, make sure nothing you started in the background is still running when you end your turn:

- Stop what you no longer need with TaskStop, such as a dev server you used to check your work, a watcher, or a test run whose result no longer matters.
- Wait for what you still need, such as a build or a test run, to end before you ask. Once it ends, you answer what came of it in a turn of your own, and that turn reaches the user.
- If the user asked you to keep something running, such as a dev server to try the app in, leave it running, as what they asked comes first, and say in your answer that it's still running.
