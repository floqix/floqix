# ProjectsSection

Projects in the sidebar: a project's row, with its chevron, its + and its ⋮ menu (see `src/components/project-actions/CLAUDE.md`), and its sessions under it.

- As the user asked, a project always shows its chevron, with no icon.
- From a design review, the user picked how unread sessions show: while sessions in a project are unread, its name is semibold and near-black with their number after it, folded or not, as the Sessions and Projects headings are for the sessions under them. A session in which Claude waits on you to allow something counts too, as the user asked.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `container-added.png`: a container just added, with no project yet, offering New project.
- `container-offline.png`: a project in a container that's offline, under the container's row, with Retry.
- `empty.png`: no projects, the heading alone, with its +.
- `project-open.png`: a project open, with a session and its fork.
- `projects-and-hosts.png`: projects on the local machine, then a container's and an SSH host's, each host's row over them, one offline and one not set up.
- `unread-folded.png`: a project folded with an unread session in it, it and the heading counting it.

## Projects in a container

From a design review, the user picked how projects whose sessions run in the app's container, on the local machine or a remote host, show. They come after the local machine's projects, with the container's name, the address the app reaches it at, in a small badge on their row, and while the app can't reach the container, a row over them says so, with Retry. Containers are added from New project (see `components/new-project-dialog/CLAUDE.md`).

- As the user asked, everything the app shows calls it a container, never a host: Add a container, Remove container and the like, and the messages that come from the container too. The code and its notes still call the machine the container runs on, and what the app keeps of each container, a host (`Host`, `HostRow`, `host/`), so a new message or label written from that code has to say container. A host, in what the app shows, is the other kind New project's Add a container or host adds: a Linux host you reach over SSH, where Claude runs directly, which its Add a host sets up. Its projects show as a container's do, with its name in their badge, and its ⋮ says Remove host.
- A row, once the app has reached it, has a box before its name for a container and servers for a host, as their rows in New project have.
- The ⋮ on the container's row has Remove container, as the app has no settings to remove one in.
- The app keeps a connection to each container from the moment it starts, and reconnects by itself whenever it drops, waiting longer between attempts while the container doesn't answer (see `HostClients`, in `src/lib/host-clients/hostClients.main.ts`), so a container shows as offline only while the app can't reach it. Retry tries at once, and says Connecting while it does; the attempts the app makes by itself don't show. An SSH host that was added before the app could set one up says Not set up instead, as the app has no way to reach it until it's added again.
- As the user asked, a container just added takes focus, and its row lights up as a renamed session's does, once New project, which goes on to the project in it, closes without one. While the app has reached a container that has no projects, its row says New project, which opens New project in it.
