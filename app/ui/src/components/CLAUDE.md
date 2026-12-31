# components

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `centre-panel-chat.png`: CentrePanel with a chat, its text box at the foot.
- `centre-panel-early-development-banner.png`: CentrePanel with the banner that says Floqix is in early development.
- `centre-panel-new-chat.png`: CentrePanel with a new session's chat, its text box in the middle.
- `centre-panel-performance.png`: CentrePanel with the Performance page in the chat's place, in a wider window (its tabs masked).
- `centre-panel-project.png`: CentrePanel with a project's page in the chat's place, as it opens once you've created the project.
- `centre-panel-projects.png`: CentrePanel with the Projects page in the chat's place, in a wider window.
- `centre-panel-settings.png`: CentrePanel with the Settings page in the chat's place.
- `centre-panel-skills.png`: CentrePanel with the Skills page in the chat's place.
- `centre-panel-tasks.png`: CentrePanel with the Tasks page in the chat's place.
- `centre-panel-update-banner.png`: CentrePanel with the banner that offers the latest version at its top.
- `centre-panel-usage-limit-banner.png`: CentrePanel with the banner that says a usage limit is reached, and when it resets.
- `command-box-container.png`: CommandBox for a container: Linux and macOS or Windows, Copy, the command (masked), what it installs.
- `command-box-ssh-host.png`: CommandBox for an SSH host: Linux alone, Copy, the command (masked), who to run it as.
- `copy-state-icon-each-state.png`: CopyStateIcon down a table's Status column: out of sync (orange triangle), couldn't sync (red circle), synced (green check), folder not found and offline (grey).
- `copy-status-changed-in-project.png`: CopyStatus for a copy that was changed in its project, saying so.
- `copy-status-not-copied.png`: CopyStatus for what Floqix can't copy, with why.
- `copy-status-offline.png`: CopyStatus while the project's host is offline.
- `copy-status-out-of-sync.png`: CopyStatus once yours has changed, with when it was last synced.
- `copy-status-synced.png`: CopyStatus for a copy that's the same as yours.
- `deleted-session-note-cell.png`: DeletedSessionNote in a task's Session cell: Deleted.
- `deleted-session-note-page.png`: DeletedSessionNote on a task's own page: Session deleted.
- `host-name-offline.png`: HostName: a container's icon and name, with a red dot and Offline after it.
- `host-name-status-under.png`: HostName in a narrow column: no icon, the name truncated, Offline under it.
- `new-task-page-empty.png`: New task as it opens: an empty name with the cursor, No project, Cancel, Create and start and Create task.
- `new-task-page-image-pasted.png`: New task with an image pasted over its description.
- `new-task-page-name-missing.png`: New task asking for a name after Create task.
- `new-task-page-project-customizations.png`: New task for a project, with the skills, MCP servers and plugin it gives Claude.
- `new-task-page-written.png`: New task written out, for Garden, as it is when you come back to it.
- `remove-host-dialog.png`: RemoveHostDialog for a host without projects.
- `remove-host-dialog-with-projects.png`: RemoveHostDialog for a container with projects, which go with it.
- `resync-button.png`: ResyncButton on a project that's out of sync: Resync.
- `resync-button-try-again.png`: ResyncButton on one that couldn't be synced: Try again.
- `saved-note.png`: SavedNote: the check and Saved.
- `slash-command-row-picked.png`: SlashCommandRow picked: /compact, what it takes in grey, truncated, and Built-in.
- `slash-command-row-plugin.png`: SlashCommandRow of a plugin's skill: /task <what to do>, its description and Plugin.
- `step-line-done-with-detail.png`: StepLine done, with its detail.
- `step-line-failed.png`: StepLine failed, in red, with Try again.
- `step-line-found-with-command.png`: StepLine found, with its detail, time (masked) and command.
- `step-line-needs.png`: StepLine waiting on you, with its hand and what to do.
- `step-line-pending-with-detail.png`: StepLine not started yet, with its detail.
- `step-line-running-progress.png`: StepLine under way, with its spinner, detail and progress bar.
- `step-status-icon-found-failed-pending.png`: StepStatusIcon found (green check), failed (red alert) and pending (grey circle), down a list of steps.
- `step-status-icon-needs.png`: StepStatusIcon waiting on you: the amber hand.
- `step-status-icon-running.png`: StepStatusIcon under way: the spinner.
- `try-again.png`: TryAgain without a fix: the button alone.
- `try-again-with-fix.png`: TryAgain with what to do, over the button.
- `update-button-link.png`: UpdateButton as a link that opens the release on GitHub, in the update banner.
- `update-button-restart.png`: UpdateButton once the version has downloaded: Restart to update.
- `update-button-restart-asks.png`: Restart to update asking first while Claude works in a session.
- `update-button-try-again.png`: UpdateButton after a failed download: Try again, in the Updates tab.

## What goes in a component's CLAUDE.md

A component's `CLAUDE.md`, or a folder's, says what the user sees and does with it, at a high level and in a few lines. `TextBox`'s says that it's the box you type a message into, which grows with your text up to ten lines and then scrolls. The lower the component, the shorter its notes.

- Leave out how the code works, such as which files, functions or state do what: an agent reads the code for that.
- Don't repeat what other notes say. A component's notes don't explain what the components in it add: `ClaudeInput`'s don't explain the model picker or the permission mode picker, as an agent sees in the code that they're there and reads their own notes for what they do.
- Its "Screenshots" heading lists the crops in its `screenshots/` folder, one for each way it can look (see "A component's screenshots" in the repository's `app/ui/CLAUDE.md`).
- "What goes in CLAUDE.md" in the repository's `app/ui/CLAUDE.md` says what else the notes hold.

## A component that only one other component uses goes in that component's folder

When a component is used by only one other component, give the parent a folder named after it, in lower case (see "Naming files and folders" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root, which also says how components import each other), with the parent's file inside, and put the child in a `components` folder inside that. All of a parent's children go in its `components` folder, as its helpers go in its `lib` folder and its services in its `services` folder (see "Where files go" in the repository's `app/ui/CLAUDE.md`):

```
components/
  sidebar/
    Sidebar.tsx
    services/
      sessions/
        sessions.ts
        notifications.ts
    components/
      session-list/
        SessionList.tsx
        lib/
          selectedRowInView.ts
        components/
          sidebar-tab/
            SidebarTab.tsx
            SidebarTab.css
            components/
              DeleteButton.tsx
```

- A child that has children, a style file (see `src/CLAUDE.md`), a main-process file (`.main.ts`, see the top of `main.ts`), helpers or services of its own gets a folder named after it inside its parent's `components` folder, laid out the same way, as `session-list/` and `sidebar-tab/` above.
- A component that two or more components use goes in the `components` folder of the closest component whose folder holds all of them, laid out the same way, like `session-list/` above: both of the sidebar's sections use it, so it sits in `sidebar/components/`, beside `sessions-section/` and `projects-section/`. When no component's folder holds them all, it goes at the top of `components/`.
- Pages in `src/pages` don't count as parents. A component that a page uses stays at the top of `components/`: as a single file, or as a folder named after it when it has children, a style file, a `.main.ts` file, helpers or services. A design review's demos are the exception: they stay in the review's own folder in `src/pages` (see `pages/CLAUDE.md`).
- When a second component starts using a child, move the child up to the `components` folder of the closest component whose folder holds both, or to the top of `components/` when none does.
- `common/` holds general-purpose pieces that aren't about any one part of the app, such as buttons that any part of the app could use (`common/CLAUDE.md` lists them). Put such a piece there even while only one component uses it, laid out by the same rules as above. A button that only makes sense in one place, such as a queued message's Steer, stays with its component.
- `common/dialog/` holds the dialogs that any part of the app could use, including `Dialog`, which every dialog is built on. A new general-purpose dialog goes there too, laid out by the same rules as above. A dialog that only makes sense in one place, such as the New project dialog (`NewProjectDialog`), stays with its component and is built on `Dialog`.
- `ui/` belongs to the shadcn/ui CLI (see `ui/CLAUDE.md`), so its components stay where the CLI puts them, with the names it gives them.
- Keep every file's path, from the repository's root, to 168 characters, as long as the longest one is now. git on Windows refuses a path over 260 characters, and a worktree's own folder can take 90 of them. Where another folder would go past that, leave a small component that only one other uses in that one's file, as `CommandBox` does with its chips and its Copy button.

## CentrePanel: the centre panel beside the sidebar

With its top bar. It shows the chat of the session you're in, and while the Skills page, the Performance page, the Settings page, the Projects page, a project's page, the Tasks page, a task's page, the page New task opens or the Hosts page is open, that page in the chat's place (see `src/components/skills-page/CLAUDE.md`, `src/components/performance-monitor/CLAUDE.md`, `src/components/settings-page/CLAUDE.md`, `src/components/projects-page/CLAUDE.md`, `src/components/project-page/CLAUDE.md`, `src/components/tasks-page/CLAUDE.md`, `src/components/task-page/CLAUDE.md`, `src/components/hosts-page/CLAUDE.md` and NewTaskPage below). Opening a session goes back to its chat. While the latest version of the app isn't the one running, a banner at its top offers it (see `src/components/update-banner/CLAUDE.md`). Above that, an installed copy says Floqix is in early development, until you close that banner (see `src/components/early-development-banner/CLAUDE.md`). Under them, once one of your plan's usage limits is reached, a banner says when it resets (see `src/components/usage-limit-banner/CLAUDE.md`).

- As the user asked, what the panel shows stays put in the window whatever the panels beside it do, the sidebar or a side panel opening, closing or changing width, rather than staying centred in the panel. It sits in `centre-column` (`src/styles/centreColumn.css`), centred on `CENTRE_HOME`, the panel's middle with the sidebar at its default width and no side panel open, and a panel that reaches into it narrows it from that side rather than moving it. Content added to the panel goes in `centre-column` too, not `mx-auto`, inside an element with `ref={ColumnArea.ref}` (`src/lib/columnArea.ts`).
- As the user asked, a chat and every page in the panel are the same width, so going from one to another never makes what you see narrower or wider. The page's title, its text and its cards or table start at the left edge of `centre-column`, and what reaches furthest right ends at its right edge, as a chat's text box does. So put no side padding (`px-*`) on `centre-column` or around everything in it, and give no page a `max-w-*` of its own. The room at the sides in a narrow window goes on the element around it, the one with `ColumnArea.ref`: `pl-4 pr-8.5 [scrollbar-gutter:stable]` on a page that scrolls, which leaves what a chat does with its `pl-4 pr-11`. Text inside a card keeps the card's padding, and a row's hover fill may reach past the column (`-mx-2`), so that its text lines up with the title.

## NewTaskPage: the page you write a new task on

New task, on the Tasks page, opens it in that page's place: laid out as a task's own page (see `src/components/task-editor/CLAUDE.md`), with the cursor in the name, and ending in Cancel, Create and start, and Create task. There's no task until you press one of the last two, or Ctrl+Enter (Cmd+Enter on a Mac) anywhere on the page, which does what Create task does. Each takes you back to the Tasks page.

- As the user picked from a design review, a new task has a button that creates it. New task used to create the task before you'd written any of it and keep it as you typed, with nothing to press once you were done, which they found confusing. They picked this page, with its room for a long description, over a dialog like New project's, a form in the table, and a box at the Tasks page's foot like a chat's. The review is in the commit that added it, `97d03fbd`.
- Leave it any other way, such as for a session, and what you wrote is there when New task opens it again, even once the app has restarted. Only Cancel discards it.
- As the user asked, a new task starts with the project you last picked on this page, whether you created that task, with either button, or cancelled it, even once the app has restarted. No project counts as a pick too, and it's what the page starts with until you've picked one, or once that project is deleted. A project picked on a task's own page doesn't change it, and a task added by name in the table's last row is still in no project.
- Create and start also has Claude start on the task at once, as Start does on the Tasks page, as the user picked from the design review that added Start (see `src/components/tasks-page/CLAUDE.md`).
- Neither of the two is ever disabled: without a name, each asks for one, under the name, and puts the cursor there.

## ClaudeSignInPanel: signing Claude in on a host

Signs Claude in on a host without a terminal, as the user asked, as the last step of Add a container, Add a host and the Hosts page's Reconnect, and in the card a chat shows when it finds Claude signed out there. Sign in with your browser opens Claude's own page, and once you've signed in there, the panel goes on by itself, and says which account Claude is signed in as. Use a code instead is for a browser that can't come back to the app by itself: Claude's page then shows a code, which you paste here. What the app may do with a sign-in, by Anthropic's terms, is in "Signing Claude in" in `app/host/CLAUDE.md`, at the repository's root.

- The page opens only when you press the button, so no browser window comes up over what you're doing.
- It says that Claude is signed in only once Anthropic has accepted the sign-in there, where that can be told, as claude goes on saying that it's signed in after Anthropic has rejected its sign-in (see "Signing Claude in" in `app/host/CLAUDE.md`).
- As the user asked, it installs Claude Code first where there's none, with Anthropic's own installer, as a container comes without it, and an SSH host may (see "Installing Claude Code" in `app/host/CLAUDE.md`, at the repository's root). Add a container, Add a host and Reconnect start that by themselves; in a chat, it waits for you to press Install Claude Code. When the install fails, it says why, with Try again.
- Wherever a host's sign-in shows, it's the same one, so signing in, or installing Claude Code, at one place goes on at the others.
- As the user picked in a design review, installing shows as steps, folded as each part of setting a host up is (see below): looking for claude, downloading Anthropic's installer, downloading Claude Code and verifying its checksum, and `claude install`. A failure shows at the step it reached, and at the look for claude when claude there couldn't answer. Add a container, Add a host and Reconnect show it as a numbered step of their own, Install Claude Code, before Sign Claude in.

## UpdateButton: the button that takes the app to another version

Update, or Go back, wherever the app offers another version: the update banner and its What's new, and Settings' Updates tab, its recent versions and their dialogs. As the user asked, it installs the version in place of the one running, where the app can: a copy installed on Windows or macOS, or on Linux from the AppImage or the `.deb`, whose version's release carries the update files that takes (see "Operating systems" in `app/ui/CLAUDE.md`).

- It downloads the version once you click it, saying how much has come, as the user chose, and then turns into Restart to update, which quits Floqix, installs the version and opens Floqix again. If you quit Floqix instead, the version installs as it quits. When the download fails, it turns into Try again.
- While Claude works in a session on the local machine, or a command or subagent it started works on in the background there, even in a session that stopped on an error, Restart to update asks first, as restarting stops it. In one on a host, Claude works on.
- When installing a version that was ready fails, such as when a Mac refuses a version not signed with the same Developer ID, it turns into Try again too, and Settings links to the version's release.
- In a copy run from source, it opens the version's release on GitHub, to download the installer there. Such a copy started with `--mock-updater` installs through a mock that downloads nothing, to try it (see the `run-floqix` skill).

## What setting a host up and updating it share

New project's Add a container and Add a host, and the Hosts page's Reconnect (see `src/components/host-setup-steps/CLAUDE.md`), and a host's Update on the Hosts page (see `src/components/hosts-page/CLAUDE.md`) draw the same parts, so they're here: `CommandBox`, the command to run on a host, with Copy; `StepLine` and its `StepStatusIcon`, a line for each thing the app does by itself, the icon of which each check on a host's page has too; `TryAgain`, under one that failed; `SetupStepSummary`, in `setup-step-summary/`, the steps of one part, folded; and `LocalSetupSteps`, in `local-setup-steps/`, getting the container on the local machine running.

- As the user picked in a design review, each part's steps fold to one line, the step under way or that waits on you, over "2 of 4 steps done", which opens every step with its command and how long it took, and a step that fails opens them by itself. The user asked for every step and command to show with a green check after finding no sign that Claude Code was being installed in a container on a remote host. They picked this over a row for each step always open under the numbered steps, every step a numbered step of its own, and a log of every command in place of the numbered steps. That review is in the commit that added it, `f6efe1a0`.
- As the user asked, every step has a test in which it fails, with mocks, to see the red ! it then gets, or the amber hand of one that waits on you, with why and what to do about it (`e2e/host-failures.test.ts`, at the repository's root). So a step you add comes with its own.

## What the pages that say how a project's copies are share

A skill's, a plugin's or an MCP server's page has a table of its copies, one in each project (see `src/components/skills-page/components/customization-page/components/projects-tab/CLAUDE.md`), and a project's page lists the copies in that project (see `src/components/project-page/components/project-skills-tab/CLAUDE.md`). Both say how a copy is in the same words, with the same icon and the same button: `CopyStatus`, its state and what more there is to say of it, such as when it was last synced; `CopyStateIcon`, the icon before it; and `ResyncButton`, Resync, or Try again where that failed.

## SavedNote: that a page has kept a change

Saved, with a check, once a page has kept what you've changed, where nothing else on it says so: at the top right of a task's page, which keeps what you type by itself, and beside Save on the Settings tab of a project's page.

## SlashCommandRow: a row of a menu of commands or skills

A row of the text box's slash menu and of a task's skill menu, so the two read alike: /name, what it takes after its name in grey, its description, and what it is at its end (see `SlashMenu` in `claude-input/components/text-box/CLAUDE.md` and `task-editor/CLAUDE.md`).
