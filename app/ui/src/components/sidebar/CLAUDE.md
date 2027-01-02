# Sidebar

The left sidebar, with its two sections, Sessions and Projects, the All projects, Tasks and Hosts rows under them, and the Skills, Performance and Settings rows at its foot. A heading's chevron folds its list away, and a + ends it. In a narrow window, the sidebar narrows, down to 200px, before the panel beside it does.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `all-projects-row.png`: AllProjectsRow.
- `all-projects-row-selected.png`: AllProjectsRow while the Projects page is open.
- `container-added.png`: a container just added, offering New project, with the Hosts row.
- `container-offline.png`: a project in a container that's offline, its container's row saying so, with Retry.
- `hosts-row.png`: HostsRow.
- `hosts-row-selected.png`: HostsRow while the Hosts page is open.
- `performance-row.png`: PerformanceRow.
- `performance-row-selected.png`: PerformanceRow while the Performance page is open.
- `project-open.png`: a project open, with a session and its fork under it.
- `projects-and-hosts.png`: many projects, on the local machine, in a container and on an SSH host, two hosts offline or not set up, with All projects open.
- `section-heading.png`: SectionHeading: Sessions, open, with its +.
- `section-heading-folded.png`: SectionHeading folded, its chevron pointing right.
- `section-heading-unread.png`: SectionHeading with an unread session under it, semibold, counting it.
- `session-menu-open.png`: a session's right-click menu open.
- `sessions.png`: two sessions, the second open, and no projects.
- `sessions-folded.png`: the Sessions section folded away.
- `sessions-waiting-their-turn.png`: a project's sessions: one at work, one waiting its turn.
- `settings-row.png`: SettingsRow.
- `settings-row-selected.png`: SettingsRow while the Settings page is open.
- `skills-row.png`: SkillsRow.
- `skills-row-selected.png`: SkillsRow while the Skills page is open.
- `tasks-open.png`: with the Tasks page open.
- `tasks-row.png`: TasksRow.
- `tasks-row-selected.png`: TasksRow while the Tasks page is open.
- `unread.png`: a session Claude answered in while you were in another, unread, its heading counting it.
- `unread-count.png`: UnreadCount: one unread.

## AllProjectsRow

The All projects row, between Projects and Tasks, which opens the Projects page in the chat's place, a table of every project (see `src/components/projects-page/CLAUDE.md`), and is selected while it's open. It looks like the Tasks row, stays in view as that one does, and shows only while Projects page is turned on in Settings' In development tab. The first design review of the page, in `fea51ea2`, tried other ways in too: a click on the Projects heading, a row first in the section's list, and a button on the heading. This row was in the second, which the user picked the page from.

## TasksRow

The Tasks row, under Projects: the word alone, which opens the Tasks page in the chat's place, a table of every task you've written down for Claude (see `src/components/tasks-page/CLAUDE.md`). It's selected while that page is open, or one opened from it: a task's page, or the one New task opens.

- As the user asked, the tasks don't show under it, as sessions and projects show under theirs: Tasks opens the page that lists them all. The session Claude picks a task up in shows with its project's, or under Sessions, named after the task.
- As the user picked from a design review, a task's session lights up here as Claude starts on the task, together with the task's row on the Tasks page, and comes into view if the list is scrolled past it. While its project or section is folded, the project's row or the section's heading lights up in its place.
- It looks like the Performance row. The rows under Projects start 8px under it, as a heading does.
- As the user asked, it never scrolls out of sight: when there are more sessions than fit, they scroll above it, and it stays just over the Skills row.
- Before the Tasks page, a Tasks section here listed each task by its name, under a heading whose + made one, as the user picked from a design review, in the commit that added it, `6e44ccf0`. An earlier review, of how a task and the sessions Claude works on it in could fit together, came before that, with no pick made, in `d8a3ca45`.

## HostsRow

The Hosts row, under Tasks, which opens the Hosts page in the chat's place (see `src/components/hosts-page/CLAUDE.md`), and is selected while it's open. As the user picked from a design review, an arrow and a count at its end say how many containers and SSH hosts have an update (see `src/components/hosts-page/CLAUDE.md`). It looks like the Tasks row, and stays in view as that one does.

## PerformanceRow

The Performance row, pinned at the sidebar's foot under the sections, which opens the Performance page (see `src/components/performance-monitor/CLAUDE.md`). While the page is open, the row is selected and no session's row is.

- As the user asked, it looks like the Sessions and Projects headings without the chevron, as nothing folds under it.

## SkillsRow

The Skills row, over the Performance row at the sidebar's foot, which opens the Skills page (see `src/components/skills-page/CLAUDE.md`). It looks and behaves as the Performance row does. Only one page opens in the chat's place at a time.

- The user asked for a row "like Sessions or Projects"; the design review placed it at the foot with the other row that opens a page, rather than under Projects, where a long list of projects would push it out of sight.

## SettingsRow

The Settings row, the last at the sidebar's foot, under the Performance row, which opens the Settings page (see `src/components/settings-page/CLAUDE.md`). It looks and behaves as the Performance row does.

## Forks

A fork of a session opens as a session right under it, and in a git repository, works in a git worktree of its own, made and removed on the machine the session runs on, by the host server on a host and by the app on the local machine, with the same code (`app/host/src/worktrees/`, at the repository's root). Its notes are in `src/components/claude-input/components/message-list/components/turn/components/reply-actions/CLAUDE.md`.

## Notifications when Claude is done

When Claude is done in a session and waits for you while the app's window isn't focused, the system's own notification says so, such as "Session 3 needs your input" over "Claude is waiting on you to continue." Clicking it brings the window forward and opens the session, as a click on its row does. Until you come back, the window asks for your attention: its taskbar button flashes on Windows and Linux, and its Dock icon bounces on macOS. It comes when Claude has answered as well as when it ran into a problem, as the user asked, but not while a queued message goes next, or waits for the session's turn to run, or while Claude goes straight on to a command or subagent of its own that ended in the background as it answered, such as after an API error (see `src/components/claude-input/CLAUDE.md`), as Claude isn't waiting on you then. Nor does it come while a command or subagent Claude started works on in the background after its answer, such as a build it left running: as the user asked, the session is done only once all of those have ended too, and Claude has answered what came of them. Stopping Claude leaves them running, so the session stays at work until then. As the user asked, such a run marks its session unread and tells you once, when Claude is done, rather than at each answer on the way. When Claude runs into a problem, though, it comes at once, whatever works on in the background, as the user asked, and again once Claude has gone on by itself and is done.

It also comes when Claude waits on you to allow or deny something before it goes on (see `PermissionPrompt`), such as "Session 3 needs your permission" over "Do you want to make this edit to CLAUDE.md?"; and when it waits on your answer to the questions it asks you (see `QuestionStep`), "Session 3 has a question for you" over the first of them.

- Our files: in `services/sessions/notifications/`, `notifications.ts`, which the page asks for them through, `notifications.main.ts`, which answers it, and `system-notifications/`, with the system's own, and the mock of them that a hidden app has; in `services/sessions/sessions.ts`, `notifyTabDone` and `notifyTabPermission`, which each chat's `onDone` and `onPermission` call, and the listener that opens a session; and `onDone` and `onPermission` in `src/components/claude-input/ClaudeInput.tsx`.
- The app tells Claude that no notification comes while what it started works on in the background, so it ends that before it needs you, or when that has to go on, such as a sign-in that ends only once you approve it, asks you with a question, whose notification comes all the same. The instructions of the app's MCP server say so in every session (`src/lib/app-mcp-server/`), and its `harness` skill says more, once Claude reads it (see `plugin/CLAUDE.md` in the app's folder). Change the three together.
- On Windows, which shows notifications only from an app with a Start Menu shortcut, Electron makes one for the app, `floqix`, the first time it shows a notification. It starts electron.exe on its own, so opened from the Start Menu it shows Electron's welcome window rather than the app.
