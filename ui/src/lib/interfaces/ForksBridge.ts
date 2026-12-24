import type { MadeWorktree } from '../bridge.ts';

// The git worktrees that forked sessions work in, so a fork and the session it came from
// never change each other's files (see forks.main.ts).
export interface ForksBridge {
  // Makes a worktree for a fork of the session that works in folder, or where the app
  // started when it's null, with that folder's files as they are now, or none when the
  // folder isn't in a git repository (see MadeWorktree).
  makeWorktree(folder: string | null): Promise<MadeWorktree>;
  // Removes the worktree of the fork that works in folder, with any changes in it, once
  // its session is deleted. Any other folder is left alone.
  removeWorktree(folder: string): Promise<void>;
}
