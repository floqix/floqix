# ProjectsTab

The Projects tab of the page that something you've added opens (see `../../CLAUDE.md`): a table of your projects, each with its host, how its copy is, when that was last synced, and Resync where that would put it right. Over the table, a bar shows how many projects are out of sync, synced and so on, and a click on one of those under it shows only its projects. A search finds a project by its name, and one button resyncs all that need it, such as Resync 3 projects.

- Resync puts yours in place of the project's copy, which Claude then has from your next message on in each of the project's sessions. What was changed there goes, without asking first, as the review told the user it would. The row says Changed in the project before you press it.
- Those that need a resync come first, then those that are synced, and last those that Floqix can't tell of, as when a project's folder isn't there, its host is offline, or the host server there is too old. None of them moves as it's synced, so the next Resync is where you saw it.
- A project that you've turned it off in has no copy (see `src/components/project-page/components/project-skills-tab/CLAUDE.md`), so its row says Off, in grey, with nothing to resync. The bar counts those projects apart, and what the thing's row on the Skills page and the mark on this tab say of its copies passes over them: only once it's off in all of your projects does the row say Off.
- Being offline isn't drawn as something wrong, only in grey, as nothing on this tab puts it right, and only what a resync would put right counts as out of sync.
- With a single project, there's only its row: no bar, no search and no button for all of them.
- In a narrow window, the host is an icon after the project's name, and the status says when it was last synced.
- With no projects, it says that each one you add gets a copy. For something that can't be copied to any, such as a skill of more than 20 MB, it says why in place of the table.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `all-synced.png`: the tab with every project synced, one in a container and one on an SSH host, and no button for all of them.
- `copy-row-changed-in-project.png`: CopyRow out of sync, Changed in the project, with Resync.
- `copy-row-failed.png`: CopyRow of one that couldn't be synced, with why, and Try again.
- `copy-row-folder-not-found.png`: CopyRow of a project whose folder isn't there.
- `copy-row-narrow.png`: CopyRow in the narrowest window, its status saying when it was last synced.
- `copy-row-off.png`: CopyRow of a project that it's turned off in, with nothing to press.
- `copy-row-offline.png`: CopyRow of a project in a container that's offline.
- `copy-row-out-of-sync.png`: CopyRow out of sync, as you've changed yours, with Resync.
- `copy-row-outdated-host.png`: CopyRow of a project on a host whose host server is too old, saying to update it.
- `copy-row-synced.png`: CopyRow synced, with nothing to press.
- `every-state.png`: the tab with a project in each state, those that need a resync first.
- `narrowest.png`: the tab in the narrowest window, without the Host and Last synced columns.
- `no-projects.png`: the tab with no projects yet, saying what each one you add gets.
- `not-copied.png`: the tab for a skill that Floqix can't copy, saying why.
- `off-in-a-project.png`: the tab with two projects out of sync and one that it's turned off in, which comes last.
- `one-group-shown.png`: the tab showing only the three projects that are out of sync.
- `one-project.png`: the tab with a single project: its row alone.
- `project-host-icon.png`: ProjectHostIcon after a project's name, in the narrowest window, for a container.
- `resync-all-button.png`: ResyncAllButton: Resync 3 projects.
- `resynced.png`: the tab after Resync 3 projects: two synced, in the same rows, and one that couldn't be.
- `search-no-match.png`: a search that finds no project, saying so, with Clear search.
- `sync-meter.png`: SyncMeter: the bar, with how many projects are in each group under it.
- `sync-meter-group-picked.png`: SyncMeter with a group picked, the one that the table shows.
