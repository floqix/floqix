# NewProjectDialog

The popup that the Projects heading's + opens: the machine the project is on, then a name and a folder, typed in or picked with Browse…. Create project adds the project with one empty session in it, and opens that session, with the cursor in its text box.

- The popup is the user's design.
- As the user asked, a new project starts with that empty session.

## The machine a project is on

From a design review, the user picked how sessions run on another computer, a host. The Machine row picks This computer or a host, and on a host the popup is titled "New project on" the host and takes the folder's full path there. The list ends with Add a host…, which opens the Add a host popup (see `components/add-host-dialog/CLAUDE.md`). As the user asked, once that popup has reached the host and added it, both popups close, with focus on the host's row in the sidebar, which opens this popup on the host.

- As the user asked, adding hosts is a feature in development (see `src/components/settings-page/components/in-development-tab/CLAUDE.md`): until Hosts is turned on in Settings' In development tab, Add a host… is greyed out, with "In development" under it. Hosts already added stay in the list, to pick, either way.
- A host the app can't reach can still be picked. The folder on a host is taken as written, with no Browse… for it, as the app can't look at a host's folders yet: the host server checks it as the session's first message starts claude there. Add a host… is in the Machine list, as the app has no settings.
- Claude signs in on the host with a sign-in of its own, which a chat there says how to make until it has (see "Sessions on a host" in `src/components/claude-input/CLAUDE.md`). The app lets itself in to a host with a key of its own, which the host's snippet sets up, with a one-time pairing code the app checks the host with the first time it connects (see `components/add-host-dialog/CLAUDE.md`).
