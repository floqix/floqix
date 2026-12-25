import type { Host } from './Host.ts';

// Somewhere skills can be synced to (see SyncTargets): a project's folder on a host
// (project is its name), or the one folder that a container's projects work in.
export interface SyncTarget {
  host: Host;
  project?: string;
  folder: string;
}
