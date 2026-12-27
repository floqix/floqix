// The git worktree made for a fork (see Worktrees in app/host/src/worktrees/worktrees.ts):
// the folder the fork works in, and its copy of the folder it was forked from (from); none
// of them, when that folder isn't in a git repository, and the fork works in it too; or
// what kept the worktree from being made (error), and then neither folder.
export interface MadeWorktree {
  folder?: string;
  from?: string;
  error?: string;
}
