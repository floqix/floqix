import type { Host } from '@/lib/bridge';

// The folder a project works in, as its Folder field takes it, in New project and Project
// settings: where the field starts on each kind of host, and whether what's typed in names a
// folder that's there, as Claude can't start in one that isn't.
export class ProjectFolders {
  // The home folder of the user claude runs as in the app's container, which a volume of the
  // container keeps, so its files stay when the container is recreated (see the container's
  // Dockerfile, app/host/packaging/container/Dockerfile, at the repository's root).
  static readonly CONTAINER_HOME = '/home/claude';

  // What the field starts with for a new project on host, or on the local machine when that's
  // undefined: the home folder of claude's user in a container, as the user asked, and
  // nothing elsewhere.
  static initialFor(host: Pick<Host, 'linux'> | undefined) {
    return host && !host.linux ? ProjectFolders.CONTAINER_HOME : '';
  }

  // text as a folder on host, or on the local machine when that's undefined: { path }, its
  // absolute path, or { error }, what to say under the field (see FolderCheck).
  static check(text: string, host: Pick<Host, 'id' | 'name'> | undefined) {
    return host ? window.projects.checkHostFolder(text, host.id, host.name) : window.projects.checkFolder(text);
  }
}
