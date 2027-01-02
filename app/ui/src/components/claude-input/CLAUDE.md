# ClaudeInput

A chat with Claude: the conversation, and the text box under it, which sits in the middle of the panel until the first message.

- As the user asked, what you send, a message or your answer to what Claude asks, goes to Claude by way of the app's event bus, noted in "The app's event bus" in `src/lib/CLAUDE.md`.
- What comes of Claude's work reaches the chat as run events (`RunEvents` in `lib/run-events/`), and one can come before the chat has rendered with the one before it: right after a click or a key, Chromium puts off what the page has to do, React's renders among it, until it has drawn a frame, for up to 50 ms, but not what the main process tells the page. So where one needs to know what another has changed, it takes that from a ref that the other sets as it comes, such as `permissionsNow` in `ClaudeInput.tsx`, rather than from the last render. A commit that a subagent reported as you allowed one change once took the place of the next in the side panel.
- When Claude is done and waits for you, it says so, for the notifications noted in `src/components/sidebar/CLAUDE.md`.
- In a session on a task, the chat asks Claude to pick the task up while it's at To do, as a message of yours that goes after those queued, whether you've opened the chat or not (see `src/components/tasks-page/CLAUDE.md`).
- As the user asked, a click on any image in a chat opens it large: one attached to the message you're writing, one sent with a message, and one in what Claude or a subagent writes (see "ImageDialog" in `src/components/common/dialog/CLAUDE.md`). Only an image on a subagent's card in the agent map doesn't open, as the card is a dialog over another already.
- Forking the conversation at a reply, or where you stopped Claude, and rolling it back to before one, are noted in `components/message-list/components/turn/components/reply-actions/CLAUDE.md`.
- Every session has the skills that come with the app, noted in `plugin/CLAUDE.md` in the app's folder, and one in a project what's on there of the skills, MCP servers and plugins you've added, from your next message on once that changes (see "What Claude has in a project" in `src/lib/customizations/floqix-folders/CLAUDE.md`).

## One claude for the whole chat

As the user asked, a chat keeps one claude from one message to the next, rather than starting one for each message. So what claude holds for the session lasts between messages: what you've allowed for it, the tools and MCP servers it has loaded, and the commands and subagents it left running in the background. When one of those ends while Claude waits for you, Claude answers it by itself, and the chat shows it at work as for a message you sent. When one ends while Claude is still answering, too late for that answer, as when the request Claude waited on fails with an API error, Claude goes straight on to it once it has answered, and the chat shows Claude at work throughout, with the answer it gave on the way, rather than done and then at work again. The chat's claude closes after half an hour with nothing to do and nothing running in the background, to free its memory, and the next message starts another on the same conversation.

## When a session is cut off

As the user asked, whenever a session's work is cut off for a reason you didn't mean, the chat says so, as an error under its last message, and its row gets the red alert, never the done check, and the notification says it ran into a problem, so you see it and can pick the session up again with your next message. So does a turn that ends in an error of its own, as when a request to the model fails, and at once, even while a command or subagent works on in the background: as the user asked, a session that has stopped on an error never shows as working (see `src/components/sidebar/components/session-list/components/sidebar-tab/CLAUDE.md`). The queue doesn't go on by itself after such an error, so the alert stays until you've picked the session up: the messages waiting in it wait until you've sent your next message, which goes first, and go on once Claude has answered it (see `components/text-box/components/queued-messages/CLAUDE.md`). Any new way a session can be cut off must do the same. What you mean to do, such as stopping Claude, denying what it asks, deleting the session or rolling it back, marks nothing. Each way a session can be cut off today:

- The chat's claude ends during a turn, as when it crashes, is killed, can't start, or its container or the host server that runs it stops: the turn ends in the error it gave, such as "claude exited with code 1 without replying."
- It ends by itself between turns while a command or subagent works on in the background, which ends with it: an answer of its own says why claude ended, and that the work in the background stopped with it.
- Messages waiting for a claude that exits say "Claude Code exited before it could start on this message."
- The app closes, restarts, updates or crashes while a session on the local machine is at work, on a turn you sent, a turn Claude started by itself, or work in the background: the chat reopens saying "The app was closed before Claude answered." or "The app was closed before Claude had finished." Its queued messages come back with it, waiting as above, and the note says when they go. A session on a host works on instead (see "Sessions on a host"), and is cut off only if its claude ends meanwhile, which the chat says as above.
- While the session's container is offline, the container's row in the sidebar warns of it and a banner in the chat says so (see below), and Claude goes on there: the chat catches up once it connects, or says claude ended, as above, if it did meanwhile.
- A page that reloads while Claude works takes up what Claude does, and the app's own close of a claude idle for half an hour waits until nothing runs in the background, so it cuts nothing off: neither marks anything.

## While a session waits its turn

As the user asked, a project can have a limit on its concurrent sessions (see `src/components/project-advanced-section/CLAUDE.md`). While as many of its sessions run as that allows, a session you send a message in waits its turn, and starts by itself once there's room, whether you've opened it or not. As the user asked, only a session that runs counts: one that's done, ran into a problem, or waits on you to allow something or to answer its questions, makes room. One whose command or subagent works on in the background still runs, unless Claude ran into a problem there. Until a session's turn comes, what you sent it stays on the app's event bus, as they asked too (see "Which sessions are active" in `src/lib/CLAUDE.md`).

- What you sent shows in the conversation as if Claude had it, over a row that says where the session is in line (see "WaitingRow" in `components/message-list/CLAUDE.md`). What you send after it is queued.
- The line is first come, first served, but a session you've answered goes ahead of those with a message, as Claude is in the middle of its turn there. So your answer, such as Allow once, may wait too, and shows as given meanwhile. A denial goes at once, as it stops Claude.
- A session that runs goes straight on from one queued message to the next. Lowering the limit stops none that run, but while more of them run than it allows, each waits its turn between two messages as well.
- Stop, Escape and Ctrl+C take back what waits: your message goes back in the text box, with those queued after it. While it's your answer that waits, they stop Claude, as while it works.
- A session that waits as the app closes waits on once it reopens, and runs when there's room. One that waited with your answer was cut off in the middle of its turn, and says so (see "When a session is cut off"), but on a host, where Claude still waits on you, it asks you again.

## What Claude made: artifacts

As the user asked, Claude is to say when it has made something, an artifact, for the side panel to show: each commit it makes, each pull request it opens, and each preview, a page it writes as an HTML file for you to look at, such as a mockup. It says so through a tool the app gives every chat's claude, `report_artifact`, which the app answers itself (see `src/lib/app-mcp-server/`), so it works the same for a session on a host. The chat keeps what it's told of with its conversation, and the side panel lists it (see `components/chat-side-panel/components/artifact-list/CLAUDE.md`), opening by itself for each new one, even after you've closed it (see `components/chat-side-panel/CLAUDE.md`).

- Claude uses the tool without asking you, as it changes nothing in the repository, on GitHub or in the file.
- As the user asked, Claude shows you a page by reporting it as a preview, which you open from the side panel, rather than opening a window or a browser itself, which with several sessions at once left you to tell whose window was whose. The tool's own description tells Claude so, as the standard way, which gives way to one you prefer, such as your browser.
- As the user asked, the app's own `harness` skill tells Claude to report each commit and pull request right after it makes them, and each page it wants you to see (see `plugin/CLAUDE.md` in the app's folder).
- As the user asked, artifacts are for you to review Claude's work when all else is done, so each has to open then too: once the code has changed, another branch is checked out, or the worktree Claude worked in is gone, as a design review went with its worktree before the user could look at it again. Git keeps a commit, and GitHub a pull request, but a preview is only a file. So the standard way, which gives way to one you prefer, is for Claude to keep its pages in `.artifacts/` at the root of the project, each named for what it shows, so you can tell them apart there too. As the user asked, the folder's name starts with a dot, so it's clear that it's not part of the project, where an `artifacts/` is often a build's own output. The folder is out of git, through a `.gitignore` of its own, which is there on every branch, as one at the root may not be. In a worktree, Claude copies the page to the main checkout's with a shell command, which Claude may ask you to allow, as Claude Code keeps the file tools of a session in a worktree out of the main checkout, and it gives the main checkout as a commit's folder.

## Commands in the background

A command Claude leaves running in the background, such as a dev server or a test run, shows apart from the subagents but as they do, as the user picked from a design review: a line under its step in the conversation saying how it's doing (see `BackgroundCommandStep` in `components/message-list/components/turn-steps/CLAUDE.md`), a pill after the agents pill (see `components/text-box/CLAUDE.md`), and the dialog it opens, which lists them, with each command's card (see `components/commands-dialog/CLAUDE.md`).

- As the user asked, a command's indicator is a square the size of a subagent's dot (`CommandIndicator`), in the same colours: green while it runs, red once it failed, grey once it's done. The colour says the state, and the shape says it's a command.
- The app reads the end of each running command's output every two seconds, through the chat's claude, which costs no tokens, for the line under its step. A chat that opens on a command that was running when the app closed shows it stopped, as it ended with the app, unless it runs on a host, and says the app was closed before Claude had finished (see "When a session is cut off").
- A command a subagent in the background starts doesn't show, as claude doesn't say what such a subagent runs.

## Stopping Claude while it works

While Claude works and the text box is empty, the send button is Stop, and Escape or Ctrl+C anywhere in the chat stops Claude too, and so does either with the focus outside the chat, as after a click on the session in the sidebar or on a queued message (see `src/lib/keysPressedOutside.ts`), unless you're typing in another field, or something takes Escape first, such as a menu, the edit of a queued message, a queued message's drag, the side panel while it covers the chat or the microphone while you dictate a prompt. Ctrl+C stops Claude only while no text is selected: with some selected, it copies it, as in a terminal. claude ends its turn and any command it's running, as it does for Esc in Claude Code, and the turn ends with "You stopped Claude", with "stopped" on a call it was in the middle of. The session is kept, so your next message carries on the conversation. Deleting a session ends its run the same way, and also drops the messages claude hasn't started on, so it doesn't go on to them for no one.

- As the user asked, after Stop, a message steered in that claude hasn't read yet is answered next. Stop has no tooltip, as the send button has none, and nothing offers to continue a stopped turn.
- As the user asked, Escape releases the queue: once Claude has stopped, the messages waiting in it all go at once, as one message, their texts one after another with a blank line between, and all their files, rather than one at a time, each after Claude's answer to the one before. Stop, Ctrl+C and denying what Claude asks for do the same, as they stop Claude as Escape does. A slash command still goes on its own, and a message queued in another permission mode, or one you're editing, waits for the ones before it to be answered, then goes together with the released ones after it. Messages you queue once Claude has stopped go as usual.
- As the user asked, Ctrl+C stops Claude as Escape does. It's the Ctrl key on a Mac too, as in its terminal, where Cmd+C only copies.

## The mock claude

Started with `--mock-claude`, every chat works with a mock claude that calls no model, for trying the chat and checking it at no cost (`MockClaudeCli`, which `ClaudeCliProvider`, in `src/lib/claude-cli/`, gives in place of the claude that's installed). It answers every message as claude answered one in December 2026: it reads `notes.txt`, a garden committee's notes, and sums them up, each part coming when claude's did, and the reply after about six seconds. Stop works on it as on claude.

- As the user asked, it prints what claude prints as claude does, each message whole and at its time. Its messages are fixed for now: making them depend on what you send comes later.
- Started with `--mock-claude=<file>`, it answers with the turns the file holds instead, one for each message and the last again for every message after, as the e2e tests script them (see `e2e/lib/turn.ts`, and `MockClaudeCliFeeder`, which reads the file). A request for your permission in a turn holds the rest of it until the app answers, as claude's does, or several at once do, until it has answered them all, and a denial that stops Claude ends it. A line with `after`, one request's ID, comes once the app has answered that one, whatever the others wait for, as what a subagent does once you've allowed what it asked. A line of its own, `{ "type": "exit", "code": 1 }`, has it exit there with that code, as claude does when it fails. The file also holds what each command in the background printed, for the app to read as it runs.
- It runs in the app's own main process, so the side panel's Performance tab shows the app's own CPU and memory usage as the session's.
- It has the skills, MCP servers and settings in the files of the project it works in, as claude does, and one plugin, `garden@community`, for a project whose settings enable it, so a task's page shows what its project gives Claude (see "What the project gives Claude" in `src/components/task-editor/CLAUDE.md`).
- It works with the model and effort level it was started with, or else those that the settings of the project it works in give, or else Opus 5.5 at Max, and says them as claude does when the app asks, so the pickers show them. It switches as claude does when the app picks others, and when a turn of its file prints what /model or /effort printed (see `command` in `e2e/lib/turn.ts`). While those settings set `CLAUDE_CODE_EFFORT_LEVEL`, it stays at that level until the app empties the variable, and one that they give as `lockedEffortLevel`, which claude takes only from an organization's managed settings, stays whatever the app does, and is then the only one its models have. A turn can also have it fall back to another model for the rest of its answer, which the model picker then shows (see `fallBack` there).
- Only the chat's claude is mocked, with the MCP servers and plugins the Skills page lists, which are the mock's (see `src/components/skills-page/CLAUDE.md`): rollbacks still ask the claude on the local machine, and the models the text box offers to pick from ask the one that's installed where the chat's would run. In a container or on an SSH host with `--mock-hosts`, which runs no claude but the mock, the pickers show only what the chat's mock claude says it works with. A file that lists the models to offer (`models` in `MockScript`) has the mock answer for them too, everywhere.

## Sessions on the local machine

As the user asked, the claude of a chat on the local machine is run by the same code as one in a container or on an SSH host: the host server, which the app starts there as a child process the first time a chat needs it (see "On the local machine" in `app/host/CLAUDE.md`, at the repository's root). It ends with the app, and Claude with it (see "When a session is cut off").

- The requests the app makes of claude outside a chat's conversation, such as for its models and its MCP servers, and rollbacks, don't go through it: the app runs claude itself for those.

## Sessions on a host

A chat in a project in the app's container, on a host, works with a claude there, in the project's folder in the container, which the host server runs through the connection the app keeps to the container (see `src/lib/host-clients/host-client/host-claude-cli/hostClaudeCli.main.ts`). As the user asked, what the chat shows calls it the container, never a host (see "Projects in a container" in `src/components/sidebar/components/projects-section/CLAUDE.md`). It works as a chat on the local machine does, and the host server keeps claude going while the connection drops, as when the local machine sleeps, so when the app reconnects, the chat catches up on what Claude did meanwhile, and what you sent goes once. As the user asked, a session at work there isn't cut off when the app closes either: Claude works on, and when the app opens again, the chat takes it up by itself, still at work, waiting on you, or with the answer it gave meanwhile. While the app is closed, nothing answers Claude, so what it asks you waits until then, and a call of one of the app's own tools times out, after which Claude goes on (see `src/lib/app-mcp-server/CLAUDE.md`). A claude there with nothing to do ends as the app quits.

A chat in a project on an SSH host, where Claude runs directly rather than in a container, works the same way, in the project's folder there. Claude there runs as the user, with their own settings, skills and MCP servers on that host, and what the chat shows calls it a host. Where that's root, a message in Bypass Permissions fails, saying so, as Claude Code doesn't allow it as root, and every other permission mode works.

As the user asked, Claude there knows that its session is remote and that you may have no terminal on the host. So it runs a command itself rather than ask you to, and where only you can do something, such as sign in, it gives you the URL to open in your browser. The app's own MCP server tells it so as claude starts (`HOST_INSTRUCTIONS` in `src/lib/app-mcp-server/appMcpServer.main.ts`), rather than the app's `harness` skill, which is the same in every session, and which Claude has to read first.

Claude there can't reach the local machine's files, so for now:

- Only images go with a message, inside it: another file is rejected, saying so.
- A skill from the local machine can't be installed in the session alone, so the + menu's Skills opens the project's page, which turns one on for all of the project's sessions. Claude has the copies of what's on there (see "What Claude has in a project" in `src/lib/customizations/floqix-folders/CLAUDE.md`), the project's own skills, those on the host, and those that come with the app, which the app sends as it starts claude there (see `plugin/CLAUDE.md` in the app's folder).
- It isn't asked to link the files it names, which the chat couldn't open.
- A rollback leaves the files as they are, saying so in its dialog.
- The questions Claude asks you come without previews of their options, as the host server doesn't start claude with the setting that asks for them, as the app does on the local machine (see `ClaudeCommand.environment` in `claudeCommand.main.ts`).

When something goes wrong in a chat, its host checks itself at once, on the local machine too, so that the app knows whether a session would still work there (see "How each host is" in `src/lib/CLAUDE.md`). The chat shows nothing of it.

The pages Claude previews there show in the side panel, and open in your browser, as on the local machine: the host server reads each one for the app (see `components/chat-side-panel/components/artifact-list/CLAUDE.md`). So it does each file that Claude asks to change there, to show you what would change in it. They're the only kinds of file the app reads there.

Claude signs in in a container with a sign-in of its own, as Anthropic's terms keep the app from copying the local machine's there (see "Signing Claude in" in `app/host/CLAUDE.md`, at the repository's root). Add a container installs Claude Code there, which the container comes without, and signs it in, and until it has, or once that sign-in no longer works, a chat there ends in a card that does (see "SignInCard" in `components/message-list/components/turn/CLAUDE.md`), where claude itself would say to run /login, which needs a terminal. On an SSH host, where Claude uses the user's own Claude Code and sign-in, Add a host and the same card install the one and make the other when there's none.

## While the session's container is offline

A chat in a container has a banner across its top while the app can't reach the container, "build-box is offline", with Retry. You can read the chat, and the text box keeps what you write, but won't send it until the container connects.

- The banner names the container, as the chat has no top bar to name it.
- A chat on an SSH host has it too. On one that was never set up, as New project could add a host before the app could set one up, it says so, with no Retry, which would do nothing, but that adding the host again, at the same address, sets it up, which keeps its projects.

## Asking you before Claude acts

What Claude waits on you to allow or deny is noted with the card that asks you, in `components/text-box/components/permission-prompt/CLAUDE.md`, all of a change that it asks to make with the side panel's tab that shows it, in `components/chat-side-panel/components/change-view/CLAUDE.md`, and the questions Claude asks you with choices with the card that asks them in the conversation, in `components/message-list/components/question-step/CLAUDE.md`.

## Diff: a change, line by line

The diff under each file Claude changes and under each edit a subagent makes, drawn as WriteStep's notes in `components/message-list/components/turn-steps/CLAUDE.md` say.

## LineCounts: how many lines a change adds and deletes

After the permission prompt's question, and beside the file's path in the side panel's Changes tab. A change that couldn't be compared with its file has none.

- `line-counts.png`: three added and three deleted (`e2e/screenshots/changes-prompt-win32.png`).

## RollbackDialog: "Roll back to this point?"

The dialog a Roll back button opens before the chat rolls back (see `components/message-list/components/turn/components/reply-actions/CLAUDE.md`): that Claude will forget the turn and everything after it, then the files it will restore, listed once the app has checked, or why none can be restored and that they're left as they are. Roll back waits until the check is done, and while the rollback is under way the dialog stays, its buttons disabled; when it can't happen, the dialog says why and nothing is rolled back.

- It's drawn in the app's `ConfirmDialog`.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `agent-dot-failed.png`: AgentDot: red, once it has failed.
- `agent-dot-finished.png`: AgentDot: grey, once it has finished.
- `agent-dot-working.png`: AgentDot: green, while a subagent works.
- `asking-questions.png`: Claude asking its questions in the conversation, the text box under them for an answer in your own words.
- `change-beside.png`: a change that Claude waits for your answer on, opened in the side panel beside the conversation (`e2e/screenshots/changes-beside-win32.png`).
- `change-over-the-chat.png`: a change in the narrowest window, where it takes the chat's place (`e2e/screenshots/changes-narrow-win32.png`).
- `command-indicator-done.png`: CommandIndicator: grey, once it's done.
- `command-indicator-failed.png`: CommandIndicator: red, once the command has failed.
- `command-indicator-running.png`: CommandIndicator: green, while the command runs.
- `conversation.png`: a chat with a message answered: the message, how long Claude worked, the reply and its buttons, and the text box under them.
- `diff-edit.png`: Diff: an edit's lines, deleted in red and added in green, under its hunk's header.
- `diff-long.png`: Diff: a long change, which scrolls both ways in its box.
- `host-offline-banner.png`: HostOfflineBanner: build-box is offline, with Retry.
- `host-offline-banner-not-set-up.png`: HostOfflineBanner for a host never set up: to add it again, without Retry.
- `line-counts.png`: LineCounts: three added and three deleted.
- `narrowest.png`: the narrowest window, with a subagent and a command at work in the background and the row of tools wrapped.
- `new-chat.png`: a new chat: the text box in the middle of the panel, with its placeholder.
- `rollback-dialog-files-unrestorable.png`: RollbackDialog: why no file can be restored, so only the conversation rolls back.
- `working-with-a-queue.png`: Claude at work, with two messages queued over the text box and Stop.
