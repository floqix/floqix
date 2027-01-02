# NewProjectDialog

The dialog that the Projects heading's + opens, in steps: where the project's sessions run, then a name and a folder: on the local machine typed in or picked with Browse…, and in a container or on an SSH host, its absolute path there, typed in (see `src/components/project-folder-field/CLAUDE.md`). Create project adds the project with one empty session in it, and opens the project's page, where you turn its skills, MCP servers and plugins on and off, and whose New session opens that session (see `src/components/project-page/CLAUDE.md`).

- The dialog is the user's design, with its steps from design reviews (see below).
- As the user asked, a new project starts with that empty session.
- As the user asked, under the name and folder comes Advanced, collapsed, with the limit on the project's concurrent sessions, the same as on the Settings tab of the project's page (see `src/components/project-advanced-section/CLAUDE.md`), so a project can be made with every setting it can later be changed to.
- It asks nothing about skills, as the user picked to turn those on and off on the project's page, once there is one.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `add-host-step-container.png`: AddHostStep for a container: its address and port, and the command to run on the host (masked).
- `add-host-step-ssh-host.png`: AddHostStep for an SSH host: its address and port, the command to run there (masked), and installing Claude Code.
- `advanced-expanded.png`: Advanced expanded, with the limit on the project's concurrent sessions, Unlimited at first.
- `container-or-ssh-host.png`: Add a container or host: a container or an SSH host.
- `folder-missing.png`: a folder that isn't there, saying so.
- `local-machine.png`: a project on the local machine, empty: its name, its folder with Browse… and Advanced, folded.
- `machine-list.png`: MachineList: the local machine, and Add a container or host.
- `machine-list-container-with-folder.png`: MachineList with a container that has a folder of its host's mounted, which its row says.
- `machine-list-host-offline.png`: MachineList with an SSH host that's offline.
- `name-missing.png`: Create project with neither a name nor a folder, each field red and asking for it.
- `where.png`: the first step, where its sessions run: the local machine, or a container or host to add.
- `where-host-offline.png`: the same step with an SSH host that's offline.

## Where a project runs

From a design review, the user picked how sessions run in the app's container, on the local machine or a remote host, and from a later one, how New project asks where: first, as rows to click, Local machine, each container, and an Add row, which goes on to adding one in the same dialog (see `src/components/host-setup-steps/CLAUDE.md`), and once that has connected to the container and added it, on to the project in it. The user picked this over going back to New project from Add a container opened over it, turning New project itself into Add a container and back, and setting the container up in New project's own form. That review is in the commit that added it, `371da25b`.

Beside the container comes a host: an SSH host, where Claude runs directly, as you, with nothing between it and the host. From a third design review, the user picked how New project shows the three ways a project runs, in Floqix on the local machine, in a container, or on an SSH host: the first step asks only where, and which way a container or host runs is picked once, as it's added. Its rows say, under each name, how the app runs Claude there and what Claude can reach: Local machine, "In Floqix · Claude can use your local machine"; a container, "Container · Claude sees only the container", with "and the folder mounted in it" once it has one (see "The folder to mount in a container" in `src/components/host-setup-steps/CLAUDE.md`); a host, "SSH host · Claude can use the whole host". It ends in Add a container or host, which asks which to add, as two tiles that each say what it is and what it means: Container, which goes on to Add a container, and SSH host, which goes on to Add a host, the same step for the other kind. The user picked this over grouping the rows under a heading for each way, asking the way first and then which one, and tagging each row with what its way means. That review is in the commit that added it, `ef97a460`.

- As the user asked, adding a container and adding a host follow one model, and share their steps and code wherever that's possible (see "One model for containers and SSH hosts" in `app/host/CLAUDE.md`, at the repository's root). Both are `AddHostStep`, which takes the kind, over the steps in `HostSetupSteps`.
- As the user asked, Container goes straight on to the page where you enter the host's address, which can be the local machine's or a remote host's. It used to ask first which of the two it was, two tiles that came from a fourth design review, `90d8213f`.
- As the user asked, Create project checks with the host server that the folder is there, as Claude can't start in one that isn't, and otherwise says so under the field, as it does for one on the local machine. While the host is offline, it says the app can't reach the host to see, and creates nothing. A host server from before it could say takes the folder as typed, as the app did then.
- As the user asked, Add a container given an SSH host's address, or Add a host given a container's, says which it reached and what to do instead (see "Which kind of host it is" in `app/host/CLAUDE.md`). It can tell only where the app's key is authorized already, as the SSH server refuses it otherwise.
- As the user asked, it says "container or host" rather than a word of its own for both, such as computer, machine or environment: SSH host is the established term for the second kind, and a container's own name shows wherever one has been added.
- The words promise only what's true: a container or a host keeps its sessions going while you're offline, which is what they say, and while the app is closed too, which they don't say (see "Sessions on a host" in `src/components/claude-input/CLAUDE.md`).
- Each step after the first has a back arrow before its title, as a dialog over another has, which goes back to the step you came from, as you left it (see "Going back" in `app/ui/CLAUDE.md`): from Add a container or Add a host to Add a container or host, and from the project to where it runs, or to Add a container or Add a host when that has just added one. Opened from a container's or a host's row, it goes back to where the project runs. Escape and a click outside do the same, and Cancel and the ✕ close the dialog. Once Add a container or Add a host has added one, that step has nothing to go back to, so its arrow goes. On a container or a host, the dialog is titled "New project on" it.
- As the user asked, a project in a container takes a folder, as one on an SSH host does, and the field starts as `/home/claude`, the home folder of claude's user there, which a volume of the container keeps (see "Building and starting it" in `app/host/CLAUDE.md`, at the repository's root). It used to take no folder, and work in `/workspace`, which projects made then still do.
- A container or host the app can't reach says Offline on its row, and can still be picked. A host that was added before the app could set one up says Not set up, and to add it again, and can't be picked until then, as a project there couldn't run. Adding one is in New project, as the app has no settings.
- A container or a host is added as soon as the app has connected to it, so it stays added however New project goes on. Should New project then close without a project, its row in the sidebar lights up, with focus on it (see `ProjectsSection`), and that row, while it has no projects, opens New project on the name there.
- Claude signs in there as the last step of adding a container or a host, or later, from a chat there (see "Sessions on a host" in `src/components/claude-input/CLAUDE.md`): in a container with a sign-in of its own, and on a host with the user's.
