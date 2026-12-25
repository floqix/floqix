# HostsPage

The Hosts page, which the sidebar's Hosts row opens in the chat's place, as the Tasks row opens the Tasks page: your local machine and every container and SSH host the app has, in a table, a row to each, with its name, whether Claude can work there, and its sessions, counted by what Claude is doing in them. A click on a name opens a panel beside the table with the host's sessions, which open with a click, and its projects. Add opens New project's Add a container or host, and a row's ⋮ starts a project there or removes the container or host, which asks first.

- From a design review, the user picked this table with a panel over a card for each host, every session listed under its host, and a drawing of each host's memory. The review is in the commit that added it, `d3dd2d61`.
- The review also showed each host's CPU and memory. The page doesn't have them yet, as the host server doesn't report them.
- What puts a problem right is beside the status that says what's wrong: Retry on one that's offline, Install where Claude Code isn't installed, as in a container whose install failed, and Sign in where Claude is signed out. Install and Sign in start at once, and open the panel, which goes on with them (see ClaudeSignInPanel in `src/components/CLAUDE.md`).
- A host's sessions aren't counted while the app can't reach it, as it can't tell then what Claude is doing. The panel still lists them, and says they're as the app last had them.
- As the table narrows, such as beside the panel in a small window, Sessions goes first, then Status, which each name then has under it.
- The sidebar shows its row only while Containers and hosts is turned on in Settings' In development tab (see `src/components/settings-page/components/in-development-tab/CLAUDE.md`).
