# ProjectFolderField

A project's Folder field, the folder its sessions start in, the same in New project and Project settings, as the user asked that a project's folder be picked as it's made and changed later. On the local machine it's typed in or picked with Browse…; in a container or on an SSH host, it's the folder's absolute path there, typed in, as the app can't list a host's folders yet. Either dialog checks that the folder is there before it goes on, on the local machine itself and on a host through its host server, and says what's wrong under the field.

- As the user asked, in a container the field starts as `/home/claude`, the home folder of claude's user there, which a volume of the container keeps. On the local machine and on an SSH host it starts empty.
- Project settings checks the folder only once it has changed, so a project's name or limit can still change while its host is offline.
- As the user asked, a new folder is for the sessions made from then on: those the project has keep working in the folder they had, as their conversations are there, and so do their forks.
