import type { Host, Project } from '../../../../../lib/bridge.ts';
import type { CopyState } from '../../../../../lib/copy-state/copyState.ts';

// A project's copy of something you've added to Claude, as the Skills page and a project's
// page show it: the project, with the host it's on, unless that's the local machine (host);
// how the copy is (state); when it was last synced, a Date.now() time, where Floqix knows
// (syncedAt); and why Floqix couldn't sync it, in a sentence, where it couldn't (problem).
export interface ProjectCopy {
  project: Project;
  host?: Host;
  state: CopyState;
  syncedAt?: number;
  problem?: string;
}
