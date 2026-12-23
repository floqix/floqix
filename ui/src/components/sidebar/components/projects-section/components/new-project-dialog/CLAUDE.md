# NewProjectDialog

The popup that the Projects heading's + opens, in steps: where the project's sessions run, then a name and, on this computer, a folder, typed in or picked with Browse…. Create project adds the project with one empty session in it, and opens that session, with the cursor in its text box.

- The popup is the user's design, with its steps from a design review (see below).
- As the user asked, a new project starts with that empty session.

## Where a project runs

From a design review, the user picked how sessions run in the app's container, on this computer or another, and from a later one, how New project asks where: first, as rows to click, This computer, each container, and Add a container, which goes on to adding one in the same popup (see `components/add-host-step/CLAUDE.md`), and once that has reached the container and added it, straight on to the project in it. The user picked this over going back to New project from Add a container opened over it, turning New project itself into Add a container and back, and setting the container up in New project's own form. That review is in the commit that added it, `371da25b`.

- Each step after the first has a back arrow before its title, as a popup over another has, which goes back to where the project runs, keeping the name; Escape and a click outside do the same, and Cancel and the ✕ close the popup. In a container, the popup is titled "New project on" the container.
- While there's nowhere to run a project but this computer, as no container has been added and Containers is off, it opens straight on the name and folder, rather than ask every project a question with one answer.
- As the user asked, a project in a container takes no folder: the popup asks only for its name, and its sessions start in `/workspace`, which a volume of the container keeps, with all the projects there sharing it (see "Building and starting it" in `host/CLAUDE.md`, at the repository's root).
- As the user asked, adding containers is a feature in development (see `src/components/settings-page/components/in-development-tab/CLAUDE.md`): until Containers is turned on in Settings' In development tab, Add a container is greyed out, with "In development" under it. Containers already added stay in the list, to pick, either way.
- A container the app can't reach says Offline on its row, and can still be picked. Add a container is in New project, as the app has no settings.
- A container Add a container reaches is added at once, so it stays added however New project goes on. Should New project then close without a project, the container's row in the sidebar lights up, with focus on it (see `ProjectsSection`), and that row, while the container has no projects, opens New project on the name in it.
- Claude signs in in the container with a sign-in of its own, which a chat there says how to make until it has (see "Sessions on a host" in `src/components/claude-input/CLAUDE.md`). The app lets itself in to a container with a key of its own, which the container's snippet sets up, with a one-time pairing code the app checks the container with the first time it connects (see `components/add-host-step/CLAUDE.md`).
