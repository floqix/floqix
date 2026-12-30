import type { CopyState } from '../copy-state/copyState';

// The copy that a project has of a skill, an MCP server or a plugin: how it is, and when it was
// last synced, if it ever was.
export interface ProjectCopy {
  state: CopyState;
  syncedAt?: number;
}
