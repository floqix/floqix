# ProjectsSection

Projects in the sidebar: a project's row, with its chevron, + and ⋯ menu (Rename, Delete project), and its sessions under it. Deleting a project asks first, and says when its forks' worktrees go too.

- As the user asked, a project always shows its chevron, with no icon, and its menu has only those two rows.
- From a design review, the user picked how unread sessions show: while sessions in a project are unread, its name is semibold and near-black with their number after it, folded or not, as the Sessions and Projects headings are for the sessions under them. A session whose agent waits on you to allow something counts too, as the user asked.

## Projects on another computer

From a design review, the user picked how projects whose sessions run on another computer, a host, show. They come after this computer's projects, with the host's name in a small badge on their row, and while the app can't reach the host, a row over them says so, with Retry. Hosts are added from New project (see `components/new-project-dialog/CLAUDE.md`).

- The ⋯ on the host's row has Remove host, as the app has no settings to remove a host in.
- The app keeps no connection to hosts yet, so a host shows as offline unless Add a host has reached it since the app started (see `HostStatuses`, in `src/lib/hostStatuses.ts`).
- As the user asked, a host just added takes focus, and its row lights up as a renamed session's does. While the app has reached a host that has no projects, its row says New project, which opens New project on it.
