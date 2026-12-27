# ProjectsPage

The Projects page, which the sidebar's All projects row opens in the chat's place, as the Tasks row opens the Tasks page: every project in a table, a line to each, with its name, the host it's on, its folder, and how long ago you last sent a message in it. The projects you were last in come first, until you click a column header to sort them by it. Each row ends in the + and ⋮ of the project's row in the sidebar (see `src/components/project-actions/CLAUDE.md`), and New project opens the same dialog as the + there.

- As the user asked, the page is in development: the sidebar shows its row only once Projects page is turned on in Settings' In development tab (see `src/components/settings-page/components/in-development-tab/CLAUDE.md`). The sidebar goes on listing the projects with their sessions beside it, as before.
- From a first design review, the user went on with a table that a page for each project opens from, over one with a panel beside it for a project, as the Hosts page had then, the projects grouped by what needs you first, and a list where you pin those the sidebar shows. The review is in the commit that added it, `fea51ea2`.
- As they then asked, the host has a column of its own, and there's no line at the top about what needs your attention. From a second review, of what the table shows, they picked this one, which says only which project it is, where it is and when you were last in it, over the first review's table with a Host column, which also counts each project's sessions by what Claude is doing in them, and its open tasks; one that names each project's latest session; and one grouped by host. That review is in `bc3187d0`.
- A click on a project does nothing yet, as the user asked to leave that for later. In the first review, it opened a page of the project's own, with tabs for its sessions, tasks and settings.
- The table has the Host column only while a project is in a container or on an SSH host, as it would say Local machine in every row.
- While Claude can't work in a container or on an SSH host, the column says so after its name, Unhealthy, or Offline while the app can't reach it, as the Hosts page does: both take it from `HostAvailability`, in `src/lib/host-availability/`. What's wrong, and Reconnect, are only on the Hosts page.
- In a narrow window, the table leaves out Folder.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `empty.png`: no projects yet: what a project is, and New project, without the search.
- `host-name-offline.png`: HostName: a container's icon and name, with a red dot and Offline after it.
- `host-name-status-under.png`: HostName in a narrow column: no icon, the name truncated, Offline under it.
- `last-active-never.png`: LastActive for a project with no message yet: a grey dash.
- `local-only.png`: projects all on the local machine: no Host column, sorted by Last active.
- `narrowest.png`: the narrowest window: no Folder column, long names on two lines, a host's status under its name.
- `no-match.png`: a search that finds nothing: "No projects match." and Clear search.
- `project-table-row-narrow.png`: ProjectTableRow in the narrowest window: its long name on two lines, its host's name truncated with Offline under it.
- `project-table-row-on-host.png`: ProjectTableRow: a project in a container that is Offline, with its folder, when you were last in it, and its + and ⋮.
- `project-table-row-renaming.png`: ProjectTableRow while it's renamed: the name a field, no + or ⋮.
- `renaming.png`: Rename: the name a field with the name selected, the row's + and ⋮ gone.
- `row-menu-open.png`: a row's ⋮ menu open under it.
- `searched.png`: the search open with "build", finding the project on build-box.
- `sorted-by-name.png`: sorted by Name, A to Z, its arrow up.
- `with-hosts.png`: every project, the one you were last in first, with the Host column, two hosts Offline, and a project never used ("–").
