# ProjectFolderField

A project's Folder field, the folder its sessions start in, the same in New project and on the Settings tab of the project's page, as the user asked that a project's folder be picked as it's made and changed later. On the local machine it's typed in or picked with Browse…; in a container or on an SSH host, it's the folder's absolute path there, typed in, as the app can't list a host's folders yet. Either checks that the folder is there before it goes on, on the local machine itself and on a host through its host server, and says what's wrong under the field.

- As the user asked, in a container the field starts as `/home/claude`, the home folder of claude's user there, which a volume of the container keeps. On the local machine and on an SSH host it starts empty.
- Once a container has a folder of its host's mounted, the hint says where that is in it, `/home/claude/mount`, as only its path on the host was given (see "The folder to mount in a container" in `src/components/host-setup-steps/CLAUDE.md`).
- The Settings tab checks the folder only once it has changed, so a project's name or limit can still change while its host is offline.
- As the user picked, a new folder is for the sessions made from then on, and those the project has keep working in the folder they had, for their conversations to go on, and so do their forks. A session you haven't used yet has no conversation to go on with, so it works in the new folder too. So do they all once the folder they had isn't there any more, as when you've moved it: a conversation can go on in another folder, as Claude Code 2.1.352 resumes one from any, and tells Claude which folder it's in now.
- Closing New project or going back a step in it, or leaving the project's page, while it checks the folder saves nothing.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `folder-container.png`: the field in a container, starting as `/home/claude`, with its hint.
- `folder-container-with-mount.png`: the same in a container that has a folder of its host's mounted, with where that is in its hint.
- `folder-empty.png`: the field empty in New project, showing its example path, with Browse… and its hint.
- `folder-local.png`: the field on the local machine, with Browse… and its hint, the path masked.
- `folder-not-there.png`: the field on a project's page once Save has found no folder at the path typed in.
- `folder-not-there-on-host.png`: no folder at the path on the SSH host: the field outlined in red, "There's no folder at that path on build-box.".
- `folder-path-not-found.png`: a path typed in that isn't there: the field outlined in red, the path selected, "There's no folder at that path.".
- `folder-ssh-host.png`: the field on an SSH host, empty with its example path, and its hint naming the host.
