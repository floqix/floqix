import type { Host, Project } from '../../../lib/bridge.ts';

// A row of the Projects page's table: a project (project), with the host it's on (host), which
// one on the local machine doesn't have; whether any of its sessions is a fork with a worktree
// of its own (hasWorktrees), which goes when the project is deleted; and when you last sent a
// message in one of them (lastActiveAt, a Date.now() time), if you ever have.
export interface ProjectListing {
  project: Project;
  host?: Host;
  hasWorktrees: boolean;
  lastActiveAt?: number;
}
