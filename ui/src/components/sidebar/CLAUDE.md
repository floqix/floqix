# Sidebar

The left sidebar, with its three sections, Sessions, Projects and Tasks, and the Skills, Performance and Settings rows at its foot. A heading's chevron folds its list away, and a + ends it.

## TasksSection

The Tasks section, under Projects: tasks you write down for Claude, as you'd write a ticket for a teammate. Its + makes a task and opens the task's page in the chat's place, with the cursor in its name (see `src/components/task-page/CLAUDE.md`), and a click on a task's row opens its page again. A task shows under Tasks by its name, with an empty ring where a session has its mark, and pointing at its row shows a trash, as a session's does, which asks before it deletes the task.

- As the user asked, a task has a name, a description and the project it's for, picked from a dropdown, or none, which leaves it for a session under Sessions. Claude doesn't work on tasks yet: a task is only written down.
- As the user asked, tasks are a feature in development (see `src/components/settings-page/components/in-development-tab/CLAUDE.md`): the sidebar shows the section only while Tasks is turned on in Settings' In development tab, and otherwise ends with Projects.
- From a design review, the user picked a page in the chat's place, kept as you type, over a popup like New project's, a popup to make a task with a page to open it, and a card beside the row in the sidebar. The review is in the commit that added it, `6e44ccf0`.
- A task left with neither a name nor a description goes when you leave its page, as Apple Notes drops a note left empty. Deleting a project leaves its tasks in no project.
- An earlier design review, of how a task and the sessions Claude works on it in could fit together, came before, with no pick made. It's in the commit that added it, `d8a3ca45`.

## PerformanceRow

The Performance row, pinned at the sidebar's foot under the sections, which opens the Performance page (see `src/components/performance-monitor/CLAUDE.md`). While the page is open, the row is selected and no session's row is.

- As the user asked, it looks like the Sessions and Projects headings without the chevron, as nothing folds under it.

## SkillsRow

The Skills row, over the Performance row at the sidebar's foot, which opens the Skills page (see `src/components/skills-page/CLAUDE.md`). It looks and behaves as the Performance row does. Only one page opens in the chat's place at a time.

- The user asked for a row "like Sessions or Projects"; the design review placed it at the foot with the other row that opens a page, rather than under Projects, where a long list of projects would push it out of sight.

## SettingsRow

The Settings row, the last at the sidebar's foot, under the Performance row, which opens the Settings page (see `src/components/settings-page/CLAUDE.md`). It looks and behaves as the Performance row does.

## Forks

A fork of a session opens in a tab right under the session's, and works in a git worktree of its own, which `lib/forks/worktrees.main.ts` makes and removes. Its notes are in `src/components/claude-input/components/message-list/components/reply-actions/CLAUDE.md`.

## Notifications when an agent is done

When a tab's agent is done and waits for you while the app's window isn't focused, the system's own notification says so, such as "Tab 3 needs your input" over "Your agent is waiting on you to continue." Clicking it brings the window forward and opens the tab, as a click on its row does. Until you come back, the window asks for your attention: its taskbar button flashes on Windows and Linux, and its Dock icon bounces on macOS. It comes when Claude has answered as well as when it ran into a problem, as the user asked, but not while a queued message goes next, or while Claude goes straight on to a command or subagent of its own that ended in the background as it answered, such as after an API error (see `src/components/claude-input/CLAUDE.md`), as Claude isn't waiting on you then. Nor does it come while a command or subagent Claude started works on in the background after its answer, such as a build it left running: as the user asked, the session is done only once all of those have ended too, and Claude has answered what came of them. Stopping Claude leaves them running, so the session stays at work until then. As the user asked, such a run marks its tab unread and tells you once, when Claude is done, rather than at each answer on the way.

It also comes when Claude waits on you to allow or deny something before it goes on (see `PermissionPrompt`), such as "Tab 3 needs your permission" over "Do you want to make this edit to CLAUDE.md?", as Claude Code tells you when it needs your permission; and when it waits on your answer to the questions it asks you (see `QuestionStep`), "Tab 3 has a question for you" over the first of them.

- Our files: `notifications.main.ts` in this folder; `services/sessions/notifications.ts`, and in `sessions.ts` beside it, `notifyTabDone` and `notifyTabPermission`, which each chat's `onDone` and `onPermission` call, and the listener that opens a tab; and `onDone` and `onPermission` in `src/components/claude-input/ClaudeInput.tsx`.
- The app's `harness` skill tells Claude that no notification comes while what it started works on in the background, so it ends that before it needs you (see `plugin/CLAUDE.md` in the app's folder). Change the two together.
- On Windows, which shows notifications only from an app with a Start Menu shortcut, Electron makes one for the app, `floqix`, the first time it shows a notification. It starts electron.exe on its own, so opened from the Start Menu it shows Electron's welcome window rather than the app.
