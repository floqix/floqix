# NewProjectDialog

The popup that the Projects heading's + opens: the machine the project is on, then a name and a folder, typed in or picked with Browse…. Create project adds the project with one empty session in it, and opens that session, with the cursor in its text box.

- The popup is the user's design.
- As the user asked, a new project starts with that empty session.

## The machine a project is on

From a design review, the user picked how sessions run on another computer, a host. The Machine row picks This computer or a host, and on a host the popup is titled "New project on" the host and takes the folder's full path there. The list ends with Add a host…, which opens the Add a host popup (see `components/add-host-dialog/CLAUDE.md`), and then picks the host it added.

- The app can't reach hosts yet, so a host it can't reach can still be picked, its folder is taken as written, with no Browse… for it, and Add a host… is in the Machine list, as the app has no settings.
- A pairing code for the host, and signing Claude in on it, come with the connection to hosts. Their design is in the `RemoteHostReview` design review (see `src/pages/CLAUDE.md`).
