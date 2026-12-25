import type { Host } from './Host.ts';

// Somewhere skills can be synced to (see SyncTargets): a project's folder on an SSH host
// (project is its name), or a container's one folder, which all its projects work in.
export interface SyncTarget {
  host: Host;
  project?: string;
  folder: string;
}
