# NewProjectDialog

The popup that the Projects heading's + opens: the machine the project is on, then a name and, on this computer, a folder, typed in or picked with Browse…. Create project adds the project with one empty session in it, and opens that session, with the cursor in its text box.

- The popup is the user's design.
- As the user asked, a new project starts with that empty session.

## The machine a project is on

From a design review, the user picked how sessions run in the app's container, on this computer or another. The Machine row picks This computer or a container, and in a container the popup is titled "New project on" the container. The list ends with Add a container…, which opens the Add a container popup (see `components/add-host-dialog/CLAUDE.md`). As the user asked, once that popup has reached the container and added it, both popups close, with focus on the container's row in the sidebar, which opens this popup in the container.

- As the user asked, a project in a container takes no folder: the popup asks only for its name, and its sessions start in `/workspace`, which a volume of the container keeps, with all the projects there sharing it (see "Building and starting it" in `host/CLAUDE.md`, at the repository's root).
- As the user asked, adding containers is a feature in development (see `src/components/settings-page/components/in-development-tab/CLAUDE.md`): until Containers is turned on in Settings' In development tab, Add a container… is greyed out, with "In development" under it. Containers already added stay in the list, to pick, either way.
- A container the app can't reach can still be picked. Add a container… is in the Machine list, as the app has no settings.
- Claude signs in in the container with a sign-in of its own, which a chat there says how to make until it has (see "Sessions on a host" in `src/components/claude-input/CLAUDE.md`). The app lets itself in to a container with a key of its own, which the container's snippet sets up, with a one-time pairing code the app checks the container with the first time it connects (see `components/add-host-dialog/CLAUDE.md`).
