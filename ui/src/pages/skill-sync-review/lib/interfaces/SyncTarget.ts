// A project's folder that skills are synced to: in a container, or on an SSH host (kind).
// project is the project's name where the host has several, as each has a folder of its
// own; folder is where it is there; offline is set while the app can't reach the host.
export interface SyncTarget {
  id: string;
  host: string;
  kind: 'container' | 'host';
  project?: string;
  folder: string;
  offline?: boolean;
}
